/* javarun.js - Trình thông dịch Java rút gọn, chạy trong trình duyệt để chấm bài Java.
   Hỗ trợ: phương thức static, biến/kiểu cơ bản, mảng (1-2 chiều), String, StringBuilder, Math, Integer/Long/Double/Character,
   Arrays, Collections, ArrayList, HashMap, HashSet (và LinkedHash/Tree), if/switch/for/while/do-while, try-catch-finally,
   ném và bắt ngoại lệ chuẩn. Chưa hỗ trợ: lớp tự định nghĩa có đối tượng, lambda, stream, Scanner. */
(function (root) {
'use strict';
var MAX_STEPS = 10000000, MAX_DEPTH = 700;

function JErr(kind, msg) { this.kind = kind; this.message = msg; }
function JThrow(exc) { this.exc = exc; }
function bad(m) { throw new JErr('compile', m); }
function unsup(m) { throw new JErr('unsupported', 'Chưa hỗ trợ: ' + m); }
function thr(cls, msg) { throw new JThrow({ t: 'Exc', cls: cls, msg: msg === undefined ? null : msg }); }

var EXC = { Throwable: null, Exception: 'Throwable', Error: 'Throwable', RuntimeException: 'Exception',
  ArithmeticException: 'RuntimeException', IllegalArgumentException: 'RuntimeException', IllegalStateException: 'RuntimeException',
  NumberFormatException: 'IllegalArgumentException', IndexOutOfBoundsException: 'RuntimeException',
  ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException', StringIndexOutOfBoundsException: 'IndexOutOfBoundsException',
  NullPointerException: 'RuntimeException', ClassCastException: 'RuntimeException', NegativeArraySizeException: 'RuntimeException',
  UnsupportedOperationException: 'RuntimeException', ConcurrentModificationException: 'RuntimeException',
  NoSuchElementException: 'RuntimeException', InputMismatchException: 'NoSuchElementException',
  IllegalFormatException: 'IllegalArgumentException', StackOverflowError: 'Error', OutOfMemoryError: 'Error',
  IOException: 'Exception', InterruptedException: 'Exception' };
function isSub(c, p) { while (c) { if (c === p) return true; c = EXC[c]; } return false; }

var KW = {}; ('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null').split(' ').forEach(function (k) { KW[k] = 1; });
var PRIM = { int: 1, long: 1, double: 1, float: 1, boolean: 1, char: 1, byte: 1, short: 1 };
var MODS = { public: 1, private: 1, protected: 1, static: 1, final: 1, abstract: 1, synchronized: 1, native: 1, transient: 1, volatile: 1, strictfp: 1 };
var BOX = { Integer: 'int', Long: 'long', Double: 'double', Character: 'char', Boolean: 'boolean', Byte: 'byte', Short: 'short', Float: 'float' };

/* ===================== LEXER ===================== */
var OPS4 = { '>>>=': 1 }, OPS3 = { '<<=': 1, '>>=': 1, '>>>': 1, '...': 1 };
var OPS2 = { '<=': 1, '>=': 1, '==': 1, '!=': 1, '&&': 1, '||': 1, '++': 1, '--': 1, '+=': 1, '-=': 1, '*=': 1, '/=': 1, '%=': 1, '&=': 1, '|=': 1, '^=': 1, '->': 1, '::': 1, '<<': 1, '>>': 1 };
function lexEsc(src, j, line) {
  var c = src[j + 1];
  switch (c) {
    case 'n': return ['\n', j + 2]; case 't': return ['\t', j + 2]; case 'r': return ['\r', j + 2];
    case 'b': return ['\b', j + 2]; case 'f': return ['\f', j + 2]; case '0': return ['\0', j + 2];
    case '\\': return ['\\', j + 2]; case '"': return ['"', j + 2]; case "'": return ["'", j + 2];
    case 'u': { var h = src.substr(j + 2, 4); if (!/^[0-9a-fA-F]{4}$/.test(h)) bad('Dòng ' + line + ': mã \\u không hợp lệ'); return [String.fromCharCode(parseInt(h, 16)), j + 6]; }
  }
  bad('Dòng ' + line + ': ký tự escape không hợp lệ \\' + c);
}
function lex(src) {
  var t = [], i = 0, n = src.length, line = 1, c, j;
  while (i < n) {
    c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c <= ' ') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') {
      j = src.indexOf('*/', i + 2); if (j < 0) bad('Dòng ' + line + ': chú thích /* không được đóng');
      for (var q = i; q < j; q++) if (src[q] === '\n') line++;
      i = j + 2; continue;
    }
    if (/[A-Za-z_$]/.test(c)) { j = i + 1; while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++; t.push({ k: 'id', v: src.slice(i, j), line: line }); i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      var m = /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|(?:[0-9][0-9_]*\.?[0-9_]*|\.[0-9_]+)(?:[eE][+-]?[0-9]+)?)([lLfFdD]?)/.exec(src.slice(i, i + 80));
      var txt = m[1].replace(/_/g, ''), suf = m[2].toLowerCase(), tk = { k: 'num', line: line };
      if (/^0[xXbB]/.test(txt)) {
        var big = BigInt(txt);
        if (suf === 'l') { tk.t = 'long'; tk.v = BigInt.asIntN(64, big); } else { tk.t = 'int'; tk.v = Number(BigInt.asIntN(32, big)); }
      } else if (/[.eE]/.test(txt) || suf === 'f' || suf === 'd') { tk.t = 'double'; tk.v = parseFloat(txt); }
      else if (suf === 'l') { tk.t = 'long'; tk.v = BigInt(txt); }
      else { tk.t = 'int'; tk.v = Number(txt); if (tk.v > 2147483648) bad('Dòng ' + line + ': số nguyên quá lớn (hãy thêm hậu tố L cho kiểu long)'); }
      t.push(tk); i += m[0].length; continue;
    }
    if (c === '"') {
      if (src.substr(i, 3) === '"""') unsup('text block """');
      j = i + 1; var s = '';
      while (j < n && src[j] !== '"') {
        if (src[j] === '\n') bad('Dòng ' + line + ': chuỗi không được đóng');
        if (src[j] === '\\') { var e = lexEsc(src, j, line); s += e[0]; j = e[1]; } else s += src[j++];
      }
      if (j >= n) bad('Dòng ' + line + ': chuỗi không được đóng');
      t.push({ k: 'str', v: s, line: line }); i = j + 1; continue;
    }
    if (c === "'") {
      j = i + 1; var ch;
      if (src[j] === '\\') { var e2 = lexEsc(src, j, line); ch = e2[0]; j = e2[1]; } else { ch = src[j]; j++; }
      if (src[j] !== "'" || ch === undefined) bad('Dòng ' + line + ': ký tự hằng không hợp lệ');
      t.push({ k: 'chr', v: ch.charCodeAt(0), line: line }); i = j + 1; continue;
    }
    var o4 = src.substr(i, 4), o3 = src.substr(i, 3), o2 = src.substr(i, 2), o;
    if (OPS4[o4]) o = o4; else if (OPS3[o3]) o = o3; else if (OPS2[o2]) o = o2;
    else if ('+-*/%=<>!~?:;,.(){}[]&|^@'.indexOf(c) >= 0) o = c;
    else bad('Dòng ' + line + ': ký tự không hợp lệ "' + c + '"');
    t.push({ k: 'op', v: o, line: line }); i += o.length;
  }
  return t;
}

/* ===================== PARSER ===================== */
function parse(toks) {
  var p = 0;
  function pk(o) { return toks[p + (o || 0)] || { k: 'eof', v: 'hết file', line: toks.length ? toks[toks.length - 1].line : 1 }; }
  function nx() { var t = pk(); p++; return t; }
  function fail(m) { var t = pk(); throw new JErr('compile', 'Lỗi cú pháp (dòng ' + t.line + '): ' + m + ' - gặp "' + t.v + '"'); }
  function isOp(v, o) { var t = pk(o); return t.k === 'op' && t.v === v; }
  function isKw(v, o) { var t = pk(o); return t.k === 'id' && t.v === v; }
  function eatOp(v) { if (isOp(v)) { p++; return true; } return false; }
  function eatKw(v) { if (isKw(v)) { p++; return true; } return false; }
  function expOp(v) { if (!eatOp(v)) fail("cần '" + v + "'"); }
  function ident() { var t = pk(); if (t.k !== 'id' || KW[t.v]) fail('cần tên định danh'); p++; return t.v; }
  function closeAngle() {
    var t = pk();
    if (t.k === 'op' && t.v === '>') { p++; return; }
    if (t.k === 'op' && (t.v === '>>' || t.v === '>>>')) { toks.splice(p, 1, { k: 'op', v: '>', line: t.line }, { k: 'op', v: t.v.slice(1), line: t.line }); p++; return; }
    fail("cần '>'");
  }
  function parseType(allowVoid) {
    var t = pk(); if (t.k !== 'id') fail('cần kiểu dữ liệu');
    var n = t.v; p++;
    if (!(PRIM[n] || n === 'var' || (allowVoid && n === 'void') || /^[A-Z]/.test(n))) { p--; fail('cần kiểu dữ liệu'); }
    while (isOp('.') && pk(1).k === 'id' && /^[A-Z]/.test(pk(1).v)) { p++; n += '.' + nx().v; }
    var g = [];
    if (isOp('<')) {
      p++;
      if (!isOp('>')) {
        do {
          if (isOp('?')) { p++; if (eatKw('extends') || eatKw('super')) g.push(parseType()); else g.push({ n: 'Object', d: 0, g: [] }); }
          else g.push(parseType());
        } while (eatOp(','));
      }
      closeAngle();
    }
    var d = 0; while (isOp('[') && isOp(']', 1)) { p += 2; d++; }
    return { n: n, d: d, g: g };
  }
  function isDeclStart() {
    var save = p;
    try {
      parseType(); var t = pk();
      var ok = t.k === 'id' && !KW[t.v] && (isOp('=', 1) || isOp(';', 1) || isOp(',', 1) || isOp(':', 1) || isOp('[', 1));
      p = save; return ok;
    } catch (e) { p = save; return false; }
  }
  function parseArrInit() {
    expOp('{'); var el = [];
    while (!isOp('}')) { el.push(isOp('{') ? parseArrInit() : parseExpr()); if (!eatOp(',')) break; }
    expOp('}'); return { k: 'arrinit', elems: el };
  }
  function parseDecl() {
    var tp = parseType(), vars = [];
    do {
      var name = ident(), extra = 0;
      while (isOp('[') && isOp(']', 1)) { p += 2; extra++; }
      var init = null;
      if (eatOp('=')) init = isOp('{') ? parseArrInit() : parseExpr();
      vars.push({ name: name, extra: extra, init: init });
    } while (eatOp(','));
    return { k: 'decl', tp: tp, vars: vars };
  }
  function parseBlock() {
    expOp('{'); var b = [];
    while (!isOp('}')) { if (pk().k === 'eof') fail("thiếu '}'"); b.push(parseStmt()); }
    p++; return { k: 'block', body: b };
  }
  function parseSwitchBody(sel, isExpr) {
    expOp('{'); var cases = [];
    while (!isOp('}')) {
      if (pk().k === 'eof') fail("thiếu '}'");
      var c = { labels: null, arrow: false, body: [], isDefault: false };
      if (eatKw('default')) c.isDefault = true;
      else { if (!eatKw('case')) fail("cần 'case' hoặc 'default'"); c.labels = []; do { c.labels.push(parseTernary()); } while (eatOp(',')); }
      if (eatOp('->')) {
        c.arrow = true;
        if (isOp('{')) c.body = [parseBlock()];
        else if (isKw('throw')) c.body = [parseStmt()];
        else { var e = parseExpr(); expOp(';'); c.body = [{ k: 'expr', e: e, yield: true }]; }
      } else {
        expOp(':');
        while (!isOp('}') && !isKw('case') && !isKw('default')) { if (pk().k === 'eof') fail("thiếu '}'"); c.body.push(parseStmt()); }
      }
      cases.push(c);
    }
    p++; return { k: 'switch', sel: sel, cases: cases, isExpr: isExpr };
  }
  function parseStmt() {
    var t = pk();
    if (t.k === 'op') {
      if (t.v === '{') return parseBlock();
      if (t.v === ';') { p++; return { k: 'empty' }; }
    }
    if (t.k === 'id') {
      switch (t.v) {
        case 'if': { p++; expOp('('); var c = parseExpr(); expOp(')'); var a = parseStmt(), b = null; if (eatKw('else')) b = parseStmt(); return { k: 'if', c: c, a: a, b: b }; }
        case 'while': { p++; expOp('('); var c2 = parseExpr(); expOp(')'); return { k: 'while', c: c2, body: parseStmt() }; }
        case 'do': { p++; var body = parseStmt(); if (!eatKw('while')) fail("cần 'while'"); expOp('('); var c3 = parseExpr(); expOp(')'); expOp(';'); return { k: 'dowhile', c: c3, body: body }; }
        case 'for': {
          p++; expOp('(');
          if (isDeclStart()) {
            var save = p; var tp = parseType(); var nm = ident();
            if (isOp(':')) { p++; var it = parseExpr(); expOp(')'); return { k: 'foreach', tp: tp, name: nm, iter: it, body: parseStmt() }; }
            p = save;
          }
          var init = [];
          if (!isOp(';')) {
            eatKw('final');
            if (isDeclStart()) init.push(parseDecl());
            else { do { init.push({ k: 'expr', e: parseExpr() }); } while (eatOp(',')); }
          }
          expOp(';');
          var cond = isOp(';') ? null : parseExpr(); expOp(';');
          var upd = []; if (!isOp(')')) { do { upd.push(parseExpr()); } while (eatOp(',')); }
          expOp(')');
          return { k: 'for', init: init, cond: cond, upd: upd, body: parseStmt() };
        }
        case 'return': { p++; var e = null; if (!isOp(';')) e = parseExpr(); expOp(';'); return { k: 'return', e: e }; }
        case 'break': { p++; var lb = null; if (pk().k === 'id' && !KW[pk().v]) lb = nx().v; expOp(';'); return { k: 'break', label: lb }; }
        case 'continue': { p++; var lc = null; if (pk().k === 'id' && !KW[pk().v]) lc = nx().v; expOp(';'); return { k: 'continue', label: lc }; }
        case 'throw': { p++; var te = parseExpr(); expOp(';'); return { k: 'throw', e: te }; }
        case 'switch': { p++; expOp('('); var sel = parseExpr(); expOp(')'); return parseSwitchBody(sel, false); }
        case 'try': {
          p++; if (isOp('(')) unsup('try-with-resources');
          var blk = parseBlock(), catches = [], fin = null;
          while (isKw('catch')) {
            p++; expOp('('); eatKw('final'); var types = [parseType().n]; while (eatOp('|')) types.push(parseType().n);
            var cn = ident(); expOp(')'); catches.push({ types: types, name: cn, body: parseBlock() });
          }
          if (eatKw('finally')) fin = parseBlock();
          if (!catches.length && !fin) fail("khối try cần có catch hoặc finally");
          return { k: 'try', blk: blk, catches: catches, fin: fin };
        }
        case 'class': case 'interface': case 'enum': unsup('khai báo lớp bên trong phương thức');
        case 'synchronized': case 'assert': unsup(t.v);
        case 'yield': if (!isOp('=', 1) && !isOp('(', 1) && !isOp('.', 1)) { p++; var ye = parseExpr(); expOp(';'); return { k: 'yield', e: ye }; } break;
        case 'final': p++; break;
      }
      if (!KW[t.v] && isOp(':', 1)) { var label = t.v; p += 2; var st = parseStmt(); st.label = label; return st; }
    }
    if (isDeclStart()) { var d = parseDecl(); expOp(';'); return d; }
    var ex = parseExpr(); expOp(';');
    return { k: 'expr', e: ex };
  }
  var ASSIGN = { '=': 1, '+=': 1, '-=': 1, '*=': 1, '/=': 1, '%=': 1, '&=': 1, '|=': 1, '^=': 1, '<<=': 1, '>>=': 1, '>>>=': 1 };
  var PREC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '>>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
  function parseExpr() { return parseAssign(); }
  function parseAssign() {
    if (pk().k === 'id' && !KW[pk().v] && isOp('->', 1)) unsup('biểu thức lambda (->)');
    var left = parseTernary(), t = pk();
    if (t.k === 'op' && ASSIGN[t.v]) {
      if (left.k !== 'name' && left.k !== 'index' && left.k !== 'member') fail('vế trái của phép gán không hợp lệ');
      p++; return { k: 'assign', op: t.v, left: left, right: parseAssign(), line: t.line };
    }
    return left;
  }
  function parseTernary() {
    var c = parseBin(1);
    if (isOp('?')) { p++; var a = parseExpr(); expOp(':'); var b = parseTernary(); return { k: 'cond', c: c, a: a, b: b }; }
    return c;
  }
  function parseBin(min) {
    var left = parseUnary();
    for (;;) {
      var t = pk();
      if (t.k === 'id' && t.v === 'instanceof') unsup('instanceof');
      var pr = t.k === 'op' ? PREC[t.v] : undefined;
      if (!pr || pr < min) return left;
      p++; var right = parseBin(pr + 1);
      left = { k: 'bin', op: t.v, l: left, r: right, line: t.line };
    }
  }
  function isCastAhead() {
    var t1 = pk(1);
    if (t1.k === 'id' && PRIM[t1.v]) { var q = 2; while (isOp('[', q) && isOp(']', q + 1)) q += 2; return isOp(')', q); }
    return false;
  }
  function parseUnary() {
    var t = pk();
    if (t.k === 'op') {
      if (t.v === '-' || t.v === '+' || t.v === '!' || t.v === '~') {
        p++; var e = parseUnary();
        if (t.v === '-' && e.k === 'lit' && (e.v.t === 'int' || e.v.t === 'long' || e.v.t === 'double')) return { k: 'lit', v: { t: e.v.t, v: -e.v.v } };
        return { k: 'un', op: t.v, e: e };
      }
      if (t.v === '++' || t.v === '--') {
        p++; var e2 = parseUnary(); if (e2.k !== 'name' && e2.k !== 'index') fail('toán hạng của ++/-- không hợp lệ');
        return { k: 'incdec', op: t.v, prefix: true, e: e2 };
      }
      if (t.v === '(' && isCastAhead()) { p++; var tp = parseType(); expOp(')'); return { k: 'cast', tp: tp, e: parseUnary() }; }
    }
    return parsePostfix();
  }
  function parseArgs() { expOp('('); var a = []; if (!isOp(')')) { do { a.push(parseExpr()); } while (eatOp(',')); } expOp(')'); return a; }
  function parsePostfix() {
    var e = parsePrimary();
    for (;;) {
      if (isOp('.')) {
        p++; var nm = nx(); if (nm.k !== 'id') { p--; fail('cần tên thành viên sau dấu chấm'); }
        if (isOp('(')) e = { k: 'call', obj: e, name: nm.v, args: parseArgs(), line: nm.line };
        else e = { k: 'member', obj: e, name: nm.v, line: nm.line };
      } else if (isOp('[')) { p++; var ix = parseExpr(); expOp(']'); e = { k: 'index', arr: e, idx: ix, line: pk().line }; }
      else if (isOp('++') || isOp('--')) {
        if (e.k !== 'name' && e.k !== 'index') fail('toán hạng của ++/-- không hợp lệ');
        e = { k: 'incdec', op: nx().v, prefix: false, e: e };
      } else if (isOp('::')) unsup('tham chiếu phương thức (::)');
      else return e;
    }
  }
  function parseNew() {
    var t = nx(); if (t.k !== 'id') fail('cần kiểu sau new');
    var n = t.v; while (isOp('.') && pk(1).k === 'id') { p++; n += '.' + nx().v; }
    n = n.split('.').pop();
    var g = [];
    if (isOp('<')) { p++; if (!isOp('>')) { do { g.push(parseType()); } while (eatOp(',')); } closeAngle(); }
    if (isOp('[')) {
      var sizes = [], dims = 0;
      while (isOp('[')) {
        if (isOp(']', 1)) { p += 2; dims++; }
        else { if (dims > sizes.length) fail('kích thước mảng không hợp lệ'); p++; sizes.push(parseExpr()); expOp(']'); dims++; }
      }
      var init = null; if (isOp('{')) init = parseArrInit();
      if (!sizes.length && !init) fail('cần kích thước hoặc khởi tạo mảng');
      return { k: 'newarr', tp: { n: n, d: dims, g: g }, sizes: sizes, init: init };
    }
    if (isOp('(')) { var args = parseArgs(); if (isOp('{')) unsup('lớp ẩn danh'); return { k: 'new', cls: n, args: args, line: t.line }; }
    fail("cần '(' hoặc '[' sau new");
  }
  function parsePrimary() {
    var t = nx();
    if (t.k === 'num') return { k: 'lit', v: { t: t.t, v: t.v } };
    if (t.k === 'str') return { k: 'lit', v: { t: 'String', v: t.v } };
    if (t.k === 'chr') return { k: 'lit', v: { t: 'char', v: t.v } };
    if (t.k === 'op' && t.v === '(') {
      var q = -1, dep = 1; while (dep > 0 && pk(q + 1).k !== 'eof') { q++; if (isOp('(', q)) dep++; else if (isOp(')', q)) dep--; }
      if (isOp('->', q + 1)) unsup('biểu thức lambda (->)');
      var e = parseExpr(); expOp(')'); return e;
    }
    if (t.k === 'id') {
      switch (t.v) {
        case 'true': return { k: 'lit', v: { t: 'boolean', v: true } };
        case 'false': return { k: 'lit', v: { t: 'boolean', v: false } };
        case 'null': return { k: 'lit', v: { t: 'null', v: null } };
        case 'new': return parseNew();
        case 'this': case 'super': unsup('this/super (lập trình hướng đối tượng với đối tượng)');
        case 'switch': { expOp('('); var sel = parseExpr(); expOp(')'); return parseSwitchBody(sel, true); }
      }
      if (KW[t.v]) { p--; fail('từ khóa không hợp lệ ở vị trí này'); }
      if (isOp('(')) return { k: 'call', obj: null, name: t.v, args: parseArgs(), line: t.line };
      return { k: 'name', name: t.v, line: t.line };
    }
    p--; fail('biểu thức không hợp lệ');
  }
  function parseMember(prog) {
    var mods = {}; while (pk().k === 'id' && MODS[pk().v]) { mods[pk().v] = true; p++; }
    if (isKw('class') || isKw('interface') || isKw('enum') || isKw('record')) {
      if (!isKw('class')) unsup(pk().v + ' (chỉ hỗ trợ lớp chứa phương thức static)');
      p++; var cn = ident();
      if (isKw('extends') || isKw('implements')) unsup('kế thừa / interface');
      prog.classes[cn] = 1; expOp('{');
      while (!isOp('}')) { if (pk().k === 'eof') fail("thiếu '}'"); parseMember(prog); }
      p++; return;
    }
    if (pk().k === 'id' && isOp('(', 1) && /^[A-Z]/.test(pk().v)) unsup('constructor / đối tượng (phần thực hành chấm hàm static)');
    var tp = parseType(true), name = ident();
    if (isOp('(')) {
      p++; var params = [];
      if (!isOp(')')) {
        do {
          eatKw('final'); var pt = parseType();
          if (isOp('...')) unsup('tham số varargs');
          var pn = ident(); while (isOp('[') && isOp(']', 1)) { p += 2; pt.d++; }
          params.push({ tp: pt, name: pn });
        } while (eatOp(','));
      }
      expOp(')');
      if (eatKw('throws')) { do { parseType(); } while (eatOp(',')); }
      if (!isOp('{')) fail("cần '{' (phương thức phải có thân hàm)");
      var body = parseBlock();
      (prog.methods[name] = prog.methods[name] || []).push({ name: name, params: params, ret: tp, body: body });
    } else {
      p--; // quay lại trước tên biến để đọc danh sách khai báo
      do {
        var fname = ident(), extra = 0; while (isOp('[') && isOp(']', 1)) { p += 2; extra++; }
        var init = null; if (eatOp('=')) init = isOp('{') ? parseArrInit() : parseExpr();
        prog.fields.push({ tp: { n: tp.n, d: tp.d + extra, g: tp.g }, name: fname, init: init });
      } while (eatOp(','));
      expOp(';');
    }
  }
  var prog = { methods: {}, fields: [], classes: {} };
  while (pk().k !== 'eof') {
    if (isKw('import') || isKw('package')) { while (!isOp(';')) { if (pk().k === 'eof') fail("thiếu ';'"); p++; } p++; continue; }
    parseMember(prog);
  }
  return prog;
}

/* ===================== GIÁ TRỊ ===================== */
function I(v) { return { t: 'int', v: v | 0 }; }
function Lg(v) { return { t: 'long', v: BigInt.asIntN(64, v) }; }
function D(v) { return { t: 'double', v: v }; }
function B(v) { return { t: 'boolean', v: v }; }
function Ch(v) { return { t: 'char', v: v & 65535 }; }
function S(v) { return { t: 'String', v: v }; }
var NULL = { t: 'null', v: null }, TRUE = B(true), FALSE = B(false);
function isIL(t) { return t === 'int' || t === 'char'; }
function isNum(t) { return t === 'int' || t === 'char' || t === 'long' || t === 'double'; }
function tname(v) { return v.t === 'array' ? tpStr(v.et) + '[]' : v.t; }
function tpStr(tp) { var s = tp.n; for (var i = 0; i < tp.d; i++) s += '[]'; return s; }
function num(v) { if (isIL(v.t)) return v.v; if (v.t === 'long') return Number(v.v); if (v.t === 'double') return v.v; bad('incompatible types: ' + tname(v) + ' cannot be converted to double'); }
function idx(v) { if (!isIL(v.t)) bad('incompatible types: possible lossy conversion from ' + tname(v) + ' to int'); return v.v; }
function truthy(v) { if (v.t !== 'boolean') bad('incompatible types: ' + tname(v) + ' cannot be converted to boolean'); return v.v; }
function d2i(x) { return x !== x ? 0 : x >= 2147483647 ? 2147483647 : x <= -2147483648 ? -2147483648 : Math.trunc(x); }
function d2l(x) { if (x !== x) return 0n; if (x >= 9223372036854775807) return 9223372036854775807n; if (x <= -9223372036854775808) return -9223372036854775808n; return BigInt(Math.trunc(x)); }
function wrapN(n, x) { return n === 'short' ? I((x << 16) >> 16) : n === 'byte' ? I((x << 24) >> 24) : I(x); }

function fmtD(x) {
  if (x !== x) return 'NaN'; if (x === Infinity) return 'Infinity'; if (x === -Infinity) return '-Infinity';
  if (x === 0) return (1 / x < 0) ? '-0.0' : '0.0';
  var a = Math.abs(x);
  if (a >= 1e-3 && a < 1e7) { var s = String(x); return s.indexOf('.') < 0 ? s + '.0' : s; }
  var m = x.toExponential().split('e'), mant = m[0]; if (mant.indexOf('.') < 0) mant += '.0';
  return mant + 'E' + parseInt(m[1], 10);
}
function excStr(e) { var pre = (e.cls === 'IOException') ? 'java.io.' : (e.cls === 'NoSuchElementException' || e.cls === 'ConcurrentModificationException' || e.cls === 'InputMismatchException' || e.cls === 'IllegalFormatException') ? 'java.util.' : 'java.lang.'; return pre + e.cls + (e.msg !== null ? ': ' + e.msg : ''); }
function toStr(v) {
  switch (v.t) {
    case 'int': return String(v.v); case 'long': return v.v.toString(); case 'double': return fmtD(v.v);
    case 'boolean': return v.v ? 'true' : 'false'; case 'char': return String.fromCharCode(v.v);
    case 'String': return v.v; case 'null': return 'null'; case 'SB': return v.v.s;
    case 'List': return '[' + v.v.map(function (x) { return toStr(x); }).join(', ') + ']';
    case 'Set': return '[' + mentries(v).map(function (e) { return toStr(e.k); }).join(', ') + ']';
    case 'Map': return '{' + mentries(v).map(function (e) { return toStr(e.k) + '=' + toStr(e.v); }).join(', ') + '}';
    case 'Entry': return toStr(v.v.k) + '=' + toStr(v.v.v);
    case 'Exc': return excStr(v);
    case 'array': return (v.et.d === 0 && v.et.n === 'int' ? '[I' : v.et.d === 0 && v.et.n === 'char' ? '[C' : v.et.d === 0 && v.et.n === 'double' ? '[D' : '[Ljava.lang.Object;') + '@1b6d3586';
    default: return 'java.lang.Object@1b6d3586';
  }
}

/* --- so sánh, băm, Map/Set --- */
function cmpN(a, b) {
  var x, y;
  if (a.t === 'double' || b.t === 'double') { x = Number(a.v); y = Number(b.v); }
  else if (a.t === 'long' || b.t === 'long') { x = BigInt(a.v); y = BigInt(b.v); }
  else { x = a.v; y = b.v; }
  return x < y ? -1 : x > y ? 1 : x == y ? 0 : NaN; // eslint-disable-line eqeqeq
}
function jcmpStr(a, b) {
  var n = Math.min(a.length, b.length);
  for (var i = 0; i < n; i++) { var d = a.charCodeAt(i) - b.charCodeAt(i); if (d) return d; }
  return a.length - b.length;
}
function cmpVals(a, b) {
  if (isNum(a.t) && isNum(b.t)) return cmpN(a, b);
  if (a.t === 'String' && b.t === 'String') return jcmpStr(a.v, b.v);
  if (a.t === 'boolean' && b.t === 'boolean') return (a.v ? 1 : 0) - (b.v ? 1 : 0);
  thr('ClassCastException', tname(a) + ' cannot be cast to ' + tname(b));
}
function eq(a, b) {
  if (isNum(a.t) && isNum(b.t)) return cmpN(a, b) === 0;
  if (a.t === 'boolean' && b.t === 'boolean') return a.v === b.v;
  if (a.t === 'null' || b.t === 'null') return a.t === b.t;
  return a.v === b.v;
}
function valEq(a, b) {
  if (a.t !== b.t) return false;
  switch (a.t) {
    case 'null': return true;
    case 'List': return a.v.length === b.v.length && a.v.every(function (x, i) { return valEq(x, b.v[i]); });
    case 'Set': return mentries(a).length === mentries(b).length && mentries(a).every(function (e) { return b.v.m.has(hkey(e.k)); });
    case 'Map': return mentries(a).length === mentries(b).length && mentries(a).every(function (e) { var o = b.v.m.get(hkey(e.k)); return !!o && valEq(e.v, o.v); });
    default: return a.v === b.v;
  }
}
var dvw = new DataView(new ArrayBuffer(8));
function jhash(k) {
  switch (k.t) {
    case 'int': case 'char': return k.v | 0;
    case 'boolean': return k.v ? 1231 : 1237;
    case 'long': { var u = BigInt.asUintN(64, k.v); return Number(BigInt.asIntN(32, u ^ (u >> 32n))); }
    case 'double': dvw.setFloat64(0, k.v); return dvw.getInt32(0) ^ dvw.getInt32(4);
    case 'String': { var h = 0; for (var i = 0; i < k.v.length; i++) h = (Math.imul(31, h) + k.v.charCodeAt(i)) | 0; return h; }
    case 'List': { var h2 = 1; k.v.forEach(function (e) { h2 = (Math.imul(31, h2) + jhash(e)) | 0; }); return h2; }
    default: return 0;
  }
}
function hkey(k) { return k.t + ':' + toStr(k); }
function newMap(kind) { return { t: 'Map', kind: kind, v: { m: new Map(), cap: 16 } }; }
function newSet(kind) { return { t: 'Set', kind: kind, v: { m: new Map(), cap: 16 } }; }
function grow(M) { while (M.v.m.size > M.v.cap * 0.75) M.v.cap *= 2; }
function mentries(M) {
  var arr = []; M.v.m.forEach(function (e) { arr.push(e); });
  if (/^Tree/.test(M.kind)) arr.sort(function (a, b) { return cmpVals(a.k, b.k); });
  else if (/^Hash/.test(M.kind)) {
    var cap = M.v.cap;
    arr = arr.map(function (e, i) { var h = jhash(e.k); return { e: e, i: i, b: (h ^ (h >>> 16)) & (cap - 1) }; })
      .sort(function (x, y) { return x.b - y.b || x.i - y.i; }).map(function (x) { return x.e; });
  }
  return arr;
}
function mput(M, k, val) { var key = hkey(k), o = M.v.m.get(key); if (o) { var old = o.v; o.v = val; return old; } M.v.m.set(key, { k: k, v: val }); grow(M); return NULL; }
function sadd(Sx, k) { var key = hkey(k); if (Sx.v.m.has(key)) return false; Sx.v.m.set(key, { k: k, v: TRUE }); grow(Sx); return true; }
function items(v) {
  if (v.t === 'array') return v.v.slice(); if (v.t === 'List') return v.v.slice();
  if (v.t === 'Set') return mentries(v).map(function (e) { return e.k; });
  if (v.t === 'null') thr('NullPointerException', 'collection is null');
  bad('for-each not applicable to expression type ' + tname(v));
}
function mkList(arr) { return { t: 'List', v: arr }; }
function mkArr1(et, arr) { return { t: 'array', et: et, v: arr }; }
var TP_INT = { n: 'int', d: 0, g: [] }, TP_CHAR = { n: 'char', d: 0, g: [] }, TP_STR = { n: 'String', d: 0, g: [] };
function defaultVal(tp) {
  if (tp.d > 0 || BOX[tp.n]) return NULL;
  switch (tp.n) { case 'int': case 'short': case 'byte': return I(0); case 'long': return Lg(0n); case 'double': case 'float': return D(0); case 'boolean': return FALSE; case 'char': return Ch(0); default: return NULL; }
}

/* --- ép kiểu và gán --- */
function coerce(tp, v) {
  var n = tp.n;
  if (tp.d > 0) { if (v.t === 'null' || v.t === 'array') return v; bad('incompatible types: ' + tname(v) + ' cannot be converted to ' + tpStr(tp)); }
  var box = BOX[n];
  if (box) { if (v.t === 'null') return v; n = box; }
  switch (n) {
    case 'int': case 'short': case 'byte':
      if (isIL(v.t)) return wrapN(n, v.v);
      if (v.t === 'long' || v.t === 'double') bad('incompatible types: possible lossy conversion from ' + v.t + ' to ' + n);
      if (v.t === 'null') thr('NullPointerException', 'Cannot unbox null value');
      break;
    case 'long': if (isIL(v.t)) return Lg(BigInt(v.v)); if (v.t === 'long') return v; if (v.t === 'double') bad('incompatible types: possible lossy conversion from double to long'); if (v.t === 'null') thr('NullPointerException', 'Cannot unbox null value'); break;
    case 'double': case 'float': if (isIL(v.t)) return D(v.v); if (v.t === 'long') return D(Number(v.v)); if (v.t === 'double') return v; if (v.t === 'null') thr('NullPointerException', 'Cannot unbox null value'); break;
    case 'char': if (isIL(v.t)) return Ch(v.v); if (v.t === 'long' || v.t === 'double') bad('incompatible types: possible lossy conversion from ' + v.t + ' to char'); break;
    case 'boolean': if (v.t === 'boolean') return v; if (v.t === 'null') thr('NullPointerException', 'Cannot unbox null value'); break;
    case 'String': if (v.t === 'String' || v.t === 'null') return v; break;
    default: return v;
  }
  bad('incompatible types: ' + tname(v) + ' cannot be converted to ' + n);
}
function castTo(n, v) {
  n = BOX[n] || n;
  if (n === 'boolean') { if (v.t === 'boolean') return v; bad('incompatible types: ' + tname(v) + ' cannot be converted to boolean'); }
  if (!isNum(v.t)) bad('incompatible types: ' + tname(v) + ' cannot be converted to ' + n);
  switch (n) {
    case 'int': case 'short': case 'byte': { var x = isIL(v.t) ? v.v : v.t === 'long' ? Number(BigInt.asIntN(32, v.v)) : d2i(v.v); return wrapN(n, x); }
    case 'long': return Lg(isIL(v.t) ? BigInt(v.v) : v.t === 'long' ? v.v : d2l(v.v));
    case 'double': case 'float': return D(num(v));
    case 'char': return Ch(isIL(v.t) ? v.v : v.t === 'long' ? Number(BigInt.asIntN(32, v.v)) : d2i(v.v));
  }
  return v;
}
function castIfNum(tp, v) { var n = BOX[tp.n] || tp.n; if (tp.d === 0 && PRIM[n] && n !== 'boolean' && isNum(v.t)) return castTo(n, v); return v; }
function typeOf(v) { if (v.t === 'array') return { n: v.et.n, d: v.et.d + 1, g: v.et.g }; if (isNum(v.t) || v.t === 'boolean' || v.t === 'String') return { n: v.t, d: 0, g: [] }; return { n: 'Object', d: 0, g: [] }; }

/* --- phép toán --- */
function shift(op, a, b) {
  if (a.t === 'double' || b.t === 'double' || !isNum(a.t) || !isNum(b.t)) bad('bad operand types for binary operator ' + op);
  var s = Number(b.v);
  if (a.t === 'long') { var k = BigInt(s & 63); return op === '<<' ? Lg(a.v << k) : op === '>>' ? Lg(a.v >> k) : Lg(BigInt.asUintN(64, a.v) >> k); }
  var p = a.v, q = s & 31; return I(op === '<<' ? p << q : op === '>>' ? p >> q : p >>> q);
}
function binop(op, a, b) {
  var ta = a.t, tb = b.t;
  if (op === '+' && (ta === 'String' || tb === 'String')) return S(toStr(a) + toStr(b));
  if (op === '==') return B(eq(a, b));
  if (op === '!=') return B(!eq(a, b));
  if (ta === 'boolean' && tb === 'boolean') {
    if (op === '&') return B(a.v && b.v); if (op === '|') return B(a.v || b.v); if (op === '^') return B(a.v !== b.v);
    bad("bad operand types for binary operator '" + op + "'");
  }
  if (!isNum(ta) || !isNum(tb)) bad("bad operand types for binary operator '" + op + "' (" + tname(a) + ", " + tname(b) + ')');
  switch (op) {
    case '<': return B(cmpN(a, b) < 0); case '>': return B(cmpN(a, b) > 0);
    case '<=': return B(cmpN(a, b) <= 0); case '>=': return B(cmpN(a, b) >= 0);
    case '<<': case '>>': case '>>>': return shift(op, a, b);
  }
  if (ta === 'double' || tb === 'double') {
    var x = Number(a.v), y = Number(b.v);
    switch (op) { case '+': return D(x + y); case '-': return D(x - y); case '*': return D(x * y); case '/': return D(x / y); case '%': return D(x % y); }
    bad("bad operand types for binary operator '" + op + "'");
  }
  if (ta === 'long' || tb === 'long') {
    var X = BigInt(a.v), Y = BigInt(b.v);
    switch (op) {
      case '+': return Lg(X + Y); case '-': return Lg(X - Y); case '*': return Lg(X * Y);
      case '/': if (Y === 0n) thr('ArithmeticException', '/ by zero'); return Lg(X / Y);
      case '%': if (Y === 0n) thr('ArithmeticException', '/ by zero'); return Lg(X % Y);
      case '&': return Lg(X & Y); case '|': return Lg(X | Y); case '^': return Lg(X ^ Y);
    }
  }
  var p = a.v, q = b.v;
  switch (op) {
    case '+': return I(p + q); case '-': return I(p - q); case '*': return I(Math.imul(p, q));
    case '/': if (q === 0) thr('ArithmeticException', '/ by zero'); return I(Math.trunc(p / q));
    case '%': if (q === 0) thr('ArithmeticException', '/ by zero'); return I(p % q);
    case '&': return I(p & q); case '|': return I(p | q); case '^': return I(p ^ q);
  }
  bad("bad operand types for binary operator '" + op + "'");
}

/* ===================== THƯ VIỆN ===================== */
function jfmtFixed(x, pr) {
  if (!isFinite(x)) return x !== x ? 'NaN' : (x < 0 ? '-Infinity' : 'Infinity');
  var neg = x < 0 || (x === 0 && 1 / x < 0); var s = String(Math.abs(x));
  if (/e/i.test(s)) { s = Math.abs(x).toFixed(Math.min(pr, 100)); return (neg ? '-' : '') + s; }
  var parts = s.split('.'), ip = parts[0], fp = parts[1] || '';
  if (fp.length <= pr) { while (fp.length < pr) fp += '0'; }
  else {
    var up = fp.charCodeAt(pr) >= 53; fp = fp.slice(0, pr);
    var digits = BigInt(ip + fp) + (up ? 1n : 0n), ds = digits.toString();
    while (ds.length <= pr) ds = '0' + ds;
    ip = ds.slice(0, ds.length - pr); fp = ds.slice(ds.length - pr);
  }
  return (neg ? '-' : '') + ip + (pr > 0 ? '.' + fp : '');
}
function jfmt(fmt, args) {
  var ai = 0;
  return fmt.replace(/%([-#+ 0,(]*)(\d+)?(?:\.(\d+))?([a-zA-Z%])/g, function (m, fl, w, pr, cv) {
    if (cv === 'n') return '\n'; if (cv === '%') return '%';
    var a = args[ai++]; if (!a) thr('IllegalFormatException', "Format specifier '" + m + "'");
    var s, numeric = false;
    switch (cv) {
      case 'd': if (!(isIL(a.t) && a.t === 'int') && a.t !== 'long') thr('IllegalFormatException', 'd != ' + tname(a)); s = String(a.v); numeric = true;
        if (fl.indexOf(',') >= 0) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); if (fl.indexOf('+') >= 0 && a.v >= 0) s = '+' + s; break;
      case 'f': if (a.t !== 'double') thr('IllegalFormatException', 'f != ' + tname(a)); s = jfmtFixed(a.v, pr === undefined ? 6 : parseInt(pr, 10)); numeric = true;
        if (fl.indexOf(',') >= 0) { var q = s.split('.'); q[0] = q[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); s = q.join('.'); } if (fl.indexOf('+') >= 0 && a.v >= 0) s = '+' + s; break;
      case 's': case 'S': s = toStr(a); if (pr !== undefined) s = s.slice(0, parseInt(pr, 10)); if (cv === 'S') s = s.toUpperCase(); break;
      case 'c': s = a.t === 'char' || a.t === 'int' ? String.fromCharCode(a.v) : toStr(a); break;
      case 'b': s = a.t === 'null' ? 'false' : a.t === 'boolean' ? String(a.v) : 'true'; break;
      case 'x': case 'X': s = (a.t === 'long' ? BigInt.asUintN(64, a.v) : (a.v >>> 0)).toString(16); if (cv === 'X') s = s.toUpperCase(); numeric = true; break;
      default: thr('IllegalFormatException', "Unknown format conversion '" + cv + "'");
    }
    if (w) { var wd = parseInt(w, 10); if (s.length < wd) { if (fl.indexOf('-') >= 0) s = s + ' '.repeat(wd - s.length); else if (fl.indexOf('0') >= 0 && numeric) { var sg = /^[+-]/.test(s) ? s[0] : ''; s = sg + '0'.repeat(wd - s.length) + s.slice(sg.length); } else s = ' '.repeat(wd - s.length) + s; } }
    return s;
  });
}
function strArg(x) { return x.t === 'char' || (x.t === 'int') ? String.fromCharCode(x.v) : toStr(x); }
function charsOf(a) { return a.v.map(function (c) { return String.fromCharCode(c.v); }).join(''); }

var STRM = {
  length: function (s) { return I(s.v.length); },
  charAt: function (s, a) { var i = idx(a[0]); if (i < 0 || i >= s.v.length) thr('StringIndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + s.v.length); return Ch(s.v.charCodeAt(i)); },
  codePointAt: function (s, a) { var i = idx(a[0]); if (i < 0 || i >= s.v.length) thr('StringIndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + s.v.length); return I(s.v.charCodeAt(i)); },
  isEmpty: function (s) { return B(s.v.length === 0); },
  isBlank: function (s) { return B(s.v.trim() === ''); },
  substring: function (s, a) { var n = s.v.length, b = idx(a[0]), e = a.length > 1 ? idx(a[1]) : n; if (b < 0 || e > n || b > e) thr('StringIndexOutOfBoundsException', 'begin ' + b + ', end ' + e + ', length ' + n); return S(s.v.substring(b, e)); },
  indexOf: function (s, a) { return I(s.v.indexOf(strArg(a[0]), a.length > 1 ? idx(a[1]) : 0)); },
  lastIndexOf: function (s, a) { return I(a.length > 1 ? s.v.lastIndexOf(strArg(a[0]), idx(a[1])) : s.v.lastIndexOf(strArg(a[0]))); },
  contains: function (s, a) { return B(s.v.indexOf(toStr(a[0])) >= 0); },
  startsWith: function (s, a) { return B(s.v.startsWith(toStr(a[0]), a.length > 1 ? idx(a[1]) : 0)); },
  endsWith: function (s, a) { return B(s.v.endsWith(toStr(a[0]))); },
  equals: function (s, a) { return B(a[0].t === 'String' && a[0].v === s.v); },
  equalsIgnoreCase: function (s, a) { return B(a[0].t === 'String' && a[0].v.toLowerCase() === s.v.toLowerCase()); },
  compareTo: function (s, a) { if (a[0].t !== 'String') thr('NullPointerException', 'compareTo(null)'); return I(jcmpStr(s.v, a[0].v)); },
  compareToIgnoreCase: function (s, a) { return I(jcmpStr(s.v.toLowerCase(), a[0].v.toLowerCase())); },
  trim: function (s) { return S(s.v.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, '')); },
  strip: function (s) { return S(s.v.trim()); },
  toUpperCase: function (s) { return S(s.v.toUpperCase()); },
  toLowerCase: function (s) { return S(s.v.toLowerCase()); },
  replace: function (s, a) { return S(s.v.split(strArg(a[0])).join(strArg(a[1]))); },
  replaceAll: function (s, a) { return S(s.v.replace(new RegExp(a[0].v, 'g'), a[1].v)); },
  replaceFirst: function (s, a) { return S(s.v.replace(new RegExp(a[0].v), a[1].v)); },
  matches: function (s, a) { return B(new RegExp('^(?:' + a[0].v + ')$').test(s.v)); },
  split: function (s, a) {
    if (s.v === '') return mkArr1(TP_STR, [S('')]);
    var parts = s.v.split(new RegExp(a[0].v));
    if (a.length > 1 && idx(a[1]) > 0) { var lim = idx(a[1]); if (parts.length > lim) { var re = new RegExp(a[0].v, 'g'), out = [], last = 0, m, cnt = 1; while (cnt < lim && (m = re.exec(s.v))) { if (m[0] === '') { re.lastIndex++; continue; } out.push(s.v.slice(last, m.index)); last = m.index + m[0].length; cnt++; } out.push(s.v.slice(last)); parts = out; } }
    else { while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop(); if (parts.length === 1 && parts[0] === '' ) parts = []; }
    return mkArr1(TP_STR, parts.map(S));
  },
  toCharArray: function (s) { var r = []; for (var i = 0; i < s.v.length; i++) r.push(Ch(s.v.charCodeAt(i))); return mkArr1(TP_CHAR, r); },
  concat: function (s, a) { return S(s.v + a[0].v); },
  repeat: function (s, a) { var n = idx(a[0]); if (n < 0) thr('IllegalArgumentException', 'count is negative: ' + n); return S(s.v.repeat(n)); },
  hashCode: function (s) { return I(jhash(s)); },
  intern: function (s) { return s; }, toString: function (s) { return s; },
  charValue: function (s) { return s; }
};
var SBM = {
  append: function (o, a) { var x = a[0]; o.v.s += (x.t === 'array' && x.et.n === 'char' && x.et.d === 0) ? charsOf(x) : toStr(x); return o; },
  toString: function (o) { return S(o.v.s); },
  length: function (o) { return I(o.v.s.length); },
  isEmpty: function (o) { return B(o.v.s.length === 0); },
  charAt: function (o, a) { var i = idx(a[0]); if (i < 0 || i >= o.v.s.length) thr('StringIndexOutOfBoundsException', 'index ' + i + ',length ' + o.v.s.length); return Ch(o.v.s.charCodeAt(i)); },
  reverse: function (o) { o.v.s = Array.from(o.v.s).reverse().join(''); return o; },
  insert: function (o, a) { var i = idx(a[0]); if (i < 0 || i > o.v.s.length) thr('StringIndexOutOfBoundsException', 'offset ' + i + ', length ' + o.v.s.length); o.v.s = o.v.s.slice(0, i) + toStr(a[1]) + o.v.s.slice(i); return o; },
  deleteCharAt: function (o, a) { var i = idx(a[0]); if (i < 0 || i >= o.v.s.length) thr('StringIndexOutOfBoundsException', 'index ' + i + ',length ' + o.v.s.length); o.v.s = o.v.s.slice(0, i) + o.v.s.slice(i + 1); return o; },
  delete: function (o, a) { var b = idx(a[0]), e = Math.min(idx(a[1]), o.v.s.length); if (b < 0 || b > e) thr('StringIndexOutOfBoundsException', 'start ' + b + ', end ' + e + ', length ' + o.v.s.length); o.v.s = o.v.s.slice(0, b) + o.v.s.slice(e); return o; },
  setCharAt: function (o, a) { var i = idx(a[0]); if (i < 0 || i >= o.v.s.length) thr('StringIndexOutOfBoundsException', 'index ' + i + ',length ' + o.v.s.length); o.v.s = o.v.s.slice(0, i) + String.fromCharCode(a[1].v) + o.v.s.slice(i + 1); return NULL; },
  setLength: function (o, a) { var n = idx(a[0]); o.v.s = n <= o.v.s.length ? o.v.s.slice(0, n) : o.v.s + '\0'.repeat(n - o.v.s.length); return NULL; },
  indexOf: function (o, a) { return I(o.v.s.indexOf(a[0].v)); },
  replace: function (o, a) { var b = idx(a[0]), e = Math.min(idx(a[1]), o.v.s.length); o.v.s = o.v.s.slice(0, b) + a[2].v + o.v.s.slice(e); return o; },
  substring: function (o, a) { return STRM.substring(S(o.v.s), a); }
};
function listIdx(l, a, inc) { var i = idx(a); if (i < 0 || i >= l.v.length + (inc ? 1 : 0)) thr('IndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + l.v.length); return i; }
var LISTM = {
  add: function (l, a) { if (a.length === 2) { l.v.splice(listIdx(l, a[0], true), 0, a[1]); return NULL; } l.v.push(a[0]); return TRUE; },
  get: function (l, a) { return l.v[listIdx(l, a[0])]; },
  set: function (l, a) { var i = listIdx(l, a[0]), old = l.v[i]; l.v[i] = a[1]; return old; },
  size: function (l) { return I(l.v.length); },
  isEmpty: function (l) { return B(l.v.length === 0); },
  contains: function (l, a) { return B(l.v.some(function (x) { return valEq(x, a[0]); })); },
  indexOf: function (l, a) { for (var i = 0; i < l.v.length; i++) if (valEq(l.v[i], a[0])) return I(i); return I(-1); },
  lastIndexOf: function (l, a) { for (var i = l.v.length - 1; i >= 0; i--) if (valEq(l.v[i], a[0])) return I(i); return I(-1); },
  remove: function (l, a) {
    var x = a[0];
    if (x.t === 'int' && !x.boxed) { var i = listIdx(l, x); return l.v.splice(i, 1)[0]; }
    for (var j = 0; j < l.v.length; j++) if (valEq(l.v[j], x)) { l.v.splice(j, 1); return TRUE; }
    return FALSE;
  },
  clear: function (l) { l.v.length = 0; return NULL; },
  addAll: function (l, a) { items(a[a.length - 1]).forEach(function (x) { l.v.push(x); }); return TRUE; },
  subList: function (l, a) { var b = idx(a[0]), e = idx(a[1]); if (b < 0 || e > l.v.length || b > e) thr('IndexOutOfBoundsException', 'fromIndex: ' + b + ', toIndex: ' + e + ', size: ' + l.v.length); return mkList(l.v.slice(b, e)); },
  sort: function (l, a) { if (a.length && a[0].t !== 'null') unsup('List.sort(Comparator)'); l.v.sort(cmpVals); return NULL; },
  equals: function (l, a) { return B(valEq(l, a[0])); },
  toString: function (l) { return S(toStr(l)); },
  getFirst: function (l) { if (!l.v.length) thr('NoSuchElementException'); return l.v[0]; },
  getLast: function (l) { if (!l.v.length) thr('NoSuchElementException'); return l.v[l.v.length - 1]; }
};
var MAPM = {
  put: function (M, a) { return mput(M, a[0], a[1]); },
  get: function (M, a) { var o = M.v.m.get(hkey(a[0])); return o ? o.v : NULL; },
  getOrDefault: function (M, a) { var o = M.v.m.get(hkey(a[0])); return o ? o.v : a[1]; },
  containsKey: function (M, a) { return B(M.v.m.has(hkey(a[0]))); },
  containsValue: function (M, a) { return B(mentries(M).some(function (e) { return valEq(e.v, a[0]); })); },
  remove: function (M, a) { var key = hkey(a[0]), o = M.v.m.get(key); if (!o) return NULL; M.v.m.delete(key); return o.v; },
  putIfAbsent: function (M, a) { var o = M.v.m.get(hkey(a[0])); if (o && o.v.t !== 'null') return o.v; mput(M, a[0], a[1]); return NULL; },
  size: function (M) { return I(M.v.m.size); }, isEmpty: function (M) { return B(M.v.m.size === 0); },
  clear: function (M) { M.v.m.clear(); return NULL; },
  keySet: function (M) { var s = newSet('LinkedHashSet'); mentries(M).forEach(function (e) { sadd(s, e.k); }); return s; },
  values: function (M) { return mkList(mentries(M).map(function (e) { return e.v; })); },
  entrySet: function (M) { return mkList(mentries(M).map(function (e) { return { t: 'Entry', v: e }; })); },
  putAll: function (M, a) { mentries(a[0]).forEach(function (e) { mput(M, e.k, e.v); }); return NULL; },
  equals: function (M, a) { return B(valEq(M, a[0])); }, toString: function (M) { return S(toStr(M)); }
};
var SETM = {
  add: function (X, a) { return B(sadd(X, a[0])); },
  contains: function (X, a) { return B(X.v.m.has(hkey(a[0]))); },
  remove: function (X, a) { return B(X.v.m.delete(hkey(a[0]))); },
  size: function (X) { return I(X.v.m.size); }, isEmpty: function (X) { return B(X.v.m.size === 0); },
  clear: function (X) { X.v.m.clear(); return NULL; },
  addAll: function (X, a) { var ch = false; items(a[0]).forEach(function (x) { if (sadd(X, x)) ch = true; }); return B(ch); },
  removeAll: function (X, a) { var ch = false; items(a[0]).forEach(function (x) { if (X.v.m.delete(hkey(x))) ch = true; }); return B(ch); },
  retainAll: function (X, a) { var keep = {}; items(a[0]).forEach(function (x) { keep[hkey(x)] = 1; }); var ch = false; Array.from(X.v.m.keys()).forEach(function (k) { if (!keep[k]) { X.v.m.delete(k); ch = true; } }); return B(ch); },
  containsAll: function (X, a) { return B(items(a[0]).every(function (x) { return X.v.m.has(hkey(x)); })); },
  equals: function (X, a) { return B(valEq(X, a[0])); }, toString: function (X) { return S(toStr(X)); }
};
var ENTRYM = {
  getKey: function (e) { return e.v.k; }, getValue: function (e) { return e.v.v; },
  setValue: function (e, a) { var o = e.v.v; e.v.v = a[0]; return o; }, toString: function (e) { return S(toStr(e)); }
};
var EXCM = {
  getMessage: function (e) { return e.msg === null ? NULL : S(e.msg); }, getLocalizedMessage: function (e) { return e.msg === null ? NULL : S(e.msg); },
  toString: function (e) { return S(excStr(e)); }, printStackTrace: function () { return NULL; }, getCause: function () { return NULL; }
};
var NUMM = {
  equals: function (v, a) { return B(valEq(v, a[0])); },
  compareTo: function (v, a) { return I(cmpVals(v, a[0])); }, compare: function (v, a) { return I(cmpVals(v, a[0])); },
  intValue: function (v) { return castTo('int', v); }, longValue: function (v) { return castTo('long', v); },
  doubleValue: function (v) { return castTo('double', v); }, charValue: function (v) { return v; }, booleanValue: function (v) { return v; },
  toString: function (v) { return S(toStr(v)); }, hashCode: function (v) { return I(jhash(v)); },
  isNaN: function (v) { return B(v.v !== v.v); }
};
function invoke(ov, name, args) {
  var tbl;
  switch (ov.t) {
    case 'String': tbl = STRM; break; case 'SB': tbl = SBM; break; case 'List': tbl = LISTM; break;
    case 'Map': tbl = MAPM; break; case 'Set': tbl = SETM; break; case 'Entry': tbl = ENTRYM; break; case 'Exc': tbl = EXCM; break;
    case 'int': case 'long': case 'double': case 'char': case 'boolean': tbl = NUMM; break;
    case 'array': if (name === 'clone') return mkArr1(ov.et, ov.v.slice()); if (name === 'equals') return B(ov.v === args[0].v); tbl = {}; break;
    case 'null': thr('NullPointerException', 'Cannot invoke "' + name + '()" because value is null'); break;
    default: tbl = {};
  }
  var f = tbl[name];
  if (!f) { if (name === 'equals') return B(ov.v === args[0].v); if (name === 'toString') return S(toStr(ov)); if (name === 'hashCode') return I(jhash(ov)); unsup('phương thức ' + name + '() của ' + tname(ov)); }
  return f(ov, args);
}

var SF = {
  'Integer.MAX_VALUE': I(2147483647), 'Integer.MIN_VALUE': I(-2147483648), 'Long.MAX_VALUE': Lg(9223372036854775807n), 'Long.MIN_VALUE': Lg(-9223372036854775808n),
  'Double.MAX_VALUE': D(Number.MAX_VALUE), 'Double.MIN_VALUE': D(5e-324), 'Double.POSITIVE_INFINITY': D(Infinity), 'Double.NEGATIVE_INFINITY': D(-Infinity), 'Double.NaN': D(NaN),
  'Math.PI': D(Math.PI), 'Math.E': D(Math.E), 'Boolean.TRUE': TRUE, 'Boolean.FALSE': FALSE, 'Character.MAX_VALUE': Ch(65535), 'Character.MIN_VALUE': Ch(0),
  'Short.MAX_VALUE': I(32767), 'Short.MIN_VALUE': I(-32768), 'Byte.MAX_VALUE': I(127), 'Byte.MIN_VALUE': I(-128)
};
function promoteT(a, b) { if (!isNum(a.t) || !isNum(b.t)) bad('incompatible types: ' + tname(a) + ', ' + tname(b)); return (a.t === 'double' || b.t === 'double') ? 'double' : (a.t === 'long' || b.t === 'long') ? 'long' : 'int'; }
function mm(a, b, isMax) {
  var t = promoteT(a, b);
  if (t === 'double') { var x = Number(a.v), y = Number(b.v); return D(isMax ? Math.max(x, y) : Math.min(x, y)); }
  if (t === 'long') { var X = BigInt(a.v), Y = BigInt(b.v); return Lg(isMax ? (X > Y ? X : Y) : (X < Y ? X : Y)); }
  return I(isMax ? Math.max(a.v, b.v) : Math.min(a.v, b.v));
}
function exact(op, a, b) {
  var t = promoteT(a, b);
  if (t === 'long') { var X = BigInt(a.v), Y = BigInt(b.v), R = op === '+' ? X + Y : op === '-' ? X - Y : X * Y; if (R !== BigInt.asIntN(64, R)) thr('ArithmeticException', 'long overflow'); return Lg(R); }
  var r = op === '+' ? a.v + b.v : op === '-' ? a.v - b.v : a.v * b.v; if (r > 2147483647 || r < -2147483648) thr('ArithmeticException', 'integer overflow'); return I(r);
}
function parseIntJ(s, radix) {
  if (s.t === 'null') thr('NumberFormatException', 'Cannot parse null string: null');
  var str = s.v; radix = radix || 10;
  var re = radix === 10 ? /^[+-]?\d+$/ : /^[+-]?[0-9a-zA-Z]+$/;
  if (!re.test(str)) thr('NumberFormatException', 'For input string: "' + str + '"' + (radix !== 10 ? ' under radix ' + radix : ''));
  var n = parseInt(str, radix);
  if (n !== n || n > 2147483647 || n < -2147483648) thr('NumberFormatException', 'For input string: "' + str + '"' + (radix !== 10 ? ' under radix ' + radix : ''));
  return n;
}
function parseDoubleJ(s) {
  if (s.t === 'null') thr('NullPointerException', 'Cannot invoke "String.trim()" because "in" is null');
  var str = s.v.trim(); if (str === '') thr('NumberFormatException', 'empty String');
  if (!/^[+-]?(NaN|Infinity|((\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)[fFdD]?)$/.test(str)) thr('NumberFormatException', 'For input string: "' + s.v + '"');
  return parseFloat(str.replace(/[fFdD]$/, '').replace('Infinity', 'Infinity'));
}
function chOf(v) { return String.fromCharCode(v.v); }
function charTest(re) { return function (a) { return B(re.test(chOf(a[0]))); }; }
function copyArr(a) { return a.v.slice(); }
function cmpAny(a, b) { return cmpVals(a, b); }
var STM = {
  'Math.abs': function (a) { var x = a[0]; if (x.t === 'double') return D(Math.abs(x.v)); if (x.t === 'long') return Lg(x.v < 0n ? -x.v : x.v); if (isIL(x.t)) return I(Math.abs(x.v)); bad('bad operand type for Math.abs'); },
  'Math.max': function (a) { return mm(a[0], a[1], true); }, 'Math.min': function (a) { return mm(a[0], a[1], false); },
  'Math.pow': function (a) { return D(Math.pow(num(a[0]), num(a[1]))); }, 'Math.sqrt': function (a) { return D(Math.sqrt(num(a[0]))); },
  'Math.cbrt': function (a) { return D(Math.cbrt(num(a[0]))); }, 'Math.floor': function (a) { return D(Math.floor(num(a[0]))); },
  'Math.ceil': function (a) { return D(Math.ceil(num(a[0]))); }, 'Math.rint': function (a) { var x = num(a[0]), r = Math.round(x); if (Math.abs(x % 1) === 0.5 && r % 2 !== 0) r -= 1; return D(r); },
  'Math.round': function (a) { var x = num(a[0]); return Lg(d2l(Math.floor(x + 0.5))); },
  'Math.random': function () { return D(Math.random()); }, 'Math.signum': function (a) { return D(Math.sign(num(a[0]))); },
  'Math.log': function (a) { return D(Math.log(num(a[0]))); }, 'Math.log10': function (a) { return D(Math.log10(num(a[0]))); },
  'Math.exp': function (a) { return D(Math.exp(num(a[0]))); }, 'Math.sin': function (a) { return D(Math.sin(num(a[0]))); },
  'Math.cos': function (a) { return D(Math.cos(num(a[0]))); }, 'Math.tan': function (a) { return D(Math.tan(num(a[0]))); },
  'Math.asin': function (a) { return D(Math.asin(num(a[0]))); }, 'Math.acos': function (a) { return D(Math.acos(num(a[0]))); },
  'Math.atan': function (a) { return D(Math.atan(num(a[0]))); }, 'Math.atan2': function (a) { return D(Math.atan2(num(a[0]), num(a[1]))); },
  'Math.hypot': function (a) { return D(Math.hypot(num(a[0]), num(a[1]))); }, 'Math.toRadians': function (a) { return D(num(a[0]) / 180 * Math.PI); },
  'Math.toDegrees': function (a) { return D(num(a[0]) * 180 / Math.PI); },
  'Math.floorDiv': function (a) { var t = promoteT(a[0], a[1]); if (t === 'long') { var X = BigInt(a[0].v), Y = BigInt(a[1].v); if (Y === 0n) thr('ArithmeticException', '/ by zero'); var q = X / Y; if ((X % Y !== 0n) && ((X < 0n) !== (Y < 0n))) q -= 1n; return Lg(q); } if (a[1].v === 0) thr('ArithmeticException', '/ by zero'); return I(Math.floor(a[0].v / a[1].v)); },
  'Math.floorMod': function (a) { var t = promoteT(a[0], a[1]); if (t === 'long') { var X = BigInt(a[0].v), Y = BigInt(a[1].v); if (Y === 0n) thr('ArithmeticException', '/ by zero'); return Lg(((X % Y) + Y) % Y); } if (a[1].v === 0) thr('ArithmeticException', '/ by zero'); return I(((a[0].v % a[1].v) + a[1].v) % a[1].v); },
  'Math.addExact': function (a) { return exact('+', a[0], a[1]); }, 'Math.subtractExact': function (a) { return exact('-', a[0], a[1]); }, 'Math.multiplyExact': function (a) { return exact('*', a[0], a[1]); },
  'Integer.parseInt': function (a) { return I(parseIntJ(a[0], a[1] ? a[1].v : 10)); },
  'Integer.valueOf': function (a) { var x = a[0]; var v = x.t === 'String' || x.t === 'null' ? parseIntJ(x, 10) : x.v; return { t: 'int', v: v | 0, boxed: true }; },
  'Integer.toString': function (a) { return S(a.length > 1 ? (a[0].v).toString(a[1].v) : String(a[0].v)); },
  'Integer.toBinaryString': function (a) { return S((a[0].v >>> 0).toString(2)); }, 'Integer.toHexString': function (a) { return S((a[0].v >>> 0).toString(16)); },
  'Integer.toOctalString': function (a) { return S((a[0].v >>> 0).toString(8)); },
  'Integer.compare': function (a) { return I(a[0].v < a[1].v ? -1 : a[0].v > a[1].v ? 1 : 0); },
  'Integer.max': function (a) { return mm(a[0], a[1], true); }, 'Integer.min': function (a) { return mm(a[0], a[1], false); },
  'Integer.sum': function (a) { return I(a[0].v + a[1].v); }, 'Integer.signum': function (a) { return I(Math.sign(a[0].v)); },
  'Integer.bitCount': function (a) { var x = a[0].v >>> 0, c = 0; while (x) { c += x & 1; x >>>= 1; } return I(c); },
  'Long.parseLong': function (a) { var s = a[0]; if (s.t === 'null') thr('NumberFormatException', 'Cannot parse null string: null'); if (!/^[+-]?\d+$/.test(s.v)) thr('NumberFormatException', 'For input string: "' + s.v + '"'); var b = BigInt(s.v); if (b !== BigInt.asIntN(64, b)) thr('NumberFormatException', 'For input string: "' + s.v + '"'); return Lg(b); },
  'Long.valueOf': function (a) { return a[0].t === 'String' ? STM['Long.parseLong'](a) : Lg(BigInt(a[0].v)); },
  'Long.toString': function (a) { return S(String(a[0].v)); }, 'Long.compare': function (a) { var x = BigInt(a[0].v), y = BigInt(a[1].v); return I(x < y ? -1 : x > y ? 1 : 0); },
  'Long.max': function (a) { return mm(a[0], a[1], true); }, 'Long.min': function (a) { return mm(a[0], a[1], false); }, 'Long.sum': function (a) { return Lg(BigInt(a[0].v) + BigInt(a[1].v)); },
  'Double.parseDouble': function (a) { return D(parseDoubleJ(a[0])); }, 'Double.valueOf': function (a) { return a[0].t === 'String' ? D(parseDoubleJ(a[0])) : D(num(a[0])); },
  'Double.toString': function (a) { return S(fmtD(num(a[0]))); }, 'Double.compare': function (a) { var x = num(a[0]), y = num(a[1]); return I(x < y ? -1 : x > y ? 1 : 0); },
  'Double.isNaN': function (a) { var x = num(a[0]); return B(x !== x); }, 'Double.isInfinite': function (a) { var x = num(a[0]); return B(x === Infinity || x === -Infinity); },
  'Double.max': function (a) { return mm(a[0], a[1], true); }, 'Double.min': function (a) { return mm(a[0], a[1], false); }, 'Double.sum': function (a) { return D(num(a[0]) + num(a[1])); },
  'Boolean.parseBoolean': function (a) { return B(a[0].t === 'String' && a[0].v.toLowerCase() === 'true'); }, 'Boolean.valueOf': function (a) { return a[0].t === 'String' ? B(a[0].v.toLowerCase() === 'true') : a[0]; },
  'Boolean.toString': function (a) { return S(toStr(a[0])); },
  'Character.isDigit': charTest(/^\p{Nd}$/u), 'Character.isLetter': charTest(/^\p{L}$/u), 'Character.isLetterOrDigit': charTest(/^[\p{L}\p{Nd}]$/u),
  'Character.isAlphabetic': charTest(/^\p{L}$/u), 'Character.isUpperCase': charTest(/^\p{Lu}$/u), 'Character.isLowerCase': charTest(/^\p{Ll}$/u),
  'Character.isWhitespace': charTest(/^\s$/),
  'Character.toUpperCase': function (a) { var s = chOf(a[0]).toUpperCase(); var c = s.length === 1 ? s.charCodeAt(0) : a[0].v; return a[0].t === 'int' ? I(c) : Ch(c); },
  'Character.toLowerCase': function (a) { var s = chOf(a[0]).toLowerCase(); var c = s.length === 1 ? s.charCodeAt(0) : a[0].v; return a[0].t === 'int' ? I(c) : Ch(c); },
  'Character.getNumericValue': function (a) { var c = chOf(a[0]); if (/[0-9]/.test(c)) return I(+c); if (/[a-zA-Z]/.test(c)) return I(c.toLowerCase().charCodeAt(0) - 87); return I(-1); },
  'Character.toString': function (a) { return S(chOf(a[0])); }, 'Character.valueOf': function (a) { return a[0]; },
  'Character.compare': function (a) { return I(a[0].v - a[1].v); },
  'String.valueOf': function (a) { var x = a[0]; if (x.t === 'array' && x.et.n === 'char' && x.et.d === 0) return S(charsOf(x)); return S(toStr(x)); },
  'String.copyValueOf': function (a) { return S(charsOf(a[0])); },
  'String.format': function (a) { return S(jfmt(a[0].v, a.slice(1))); },
  'String.join': function (a) { var parts = (a.length === 2 && (a[1].t === 'List' || a[1].t === 'Set' || a[1].t === 'array')) ? items(a[1]) : a.slice(1); return S(parts.map(toStr).join(toStr(a[0]))); },
  'Arrays.toString': function (a) { var x = a[0]; if (x.t === 'null') return S('null'); return S('[' + x.v.map(function (e) { return toStr(e); }).join(', ') + ']'); },
  'Arrays.deepToString': function (a) { function f(x) { if (x.t === 'array') return '[' + x.v.map(f).join(', ') + ']'; return toStr(x); } return S(f(a[0])); },
  'Arrays.sort': function (a) { var x = a[0]; if (x.t === 'null') thr('NullPointerException', 'array is null'); if (a.length > 3) unsup('Arrays.sort với Comparator'); if (a.length === 3) { var f = idx(a[1]), t = idx(a[2]); var part = x.v.slice(f, t).sort(cmpAny); for (var i = 0; i < part.length; i++) x.v[f + i] = part[i]; } else x.v.sort(cmpAny); return NULL; },
  'Arrays.fill': function (a) { var x = a[0]; if (a.length === 4) { var v4 = coerce(x.et, a[3]); for (var i = idx(a[1]); i < idx(a[2]); i++) x.v[i] = v4; } else { var v = coerce(x.et, a[1]); for (var j = 0; j < x.v.length; j++) x.v[j] = v; } return NULL; },
  'Arrays.copyOf': function (a) { var x = a[0], n = idx(a[1]); if (n < 0) thr('NegativeArraySizeException', String(n)); var r = x.v.slice(0, n); while (r.length < n) r.push(defaultVal(x.et)); return mkArr1(x.et, r); },
  'Arrays.copyOfRange': function (a) { var x = a[0], f = idx(a[1]), t = idx(a[2]); if (f < 0 || f > x.v.length) thr('ArrayIndexOutOfBoundsException', 'Array index out of range: ' + f); if (f > t) thr('IllegalArgumentException', f + ' > ' + t); var r = x.v.slice(f, t); while (r.length < t - f) r.push(defaultVal(x.et)); return mkArr1(x.et, r); },
  'Arrays.equals': function (a) { var x = a[0], y = a[1]; if (x.t === 'null' || y.t === 'null') return B(x.t === y.t); return B(x.v.length === y.v.length && x.v.every(function (e, i) { return valEq(e, y.v[i]); })); },
  'Arrays.asList': function (a) { return mkList(a.length === 1 && a[0].t === 'array' ? a[0].v.slice() : a.slice()); },
  'Arrays.binarySearch': function (a) { var arr = a[0].v, key = a[1], lo = 0, hi = arr.length - 1; while (lo <= hi) { var mid = (lo + hi) >>> 1, c = cmpVals(arr[mid], key); if (c < 0) lo = mid + 1; else if (c > 0) hi = mid - 1; else return I(mid); } return I(-(lo + 1)); },
  'List.of': function (a) { return mkList(a.slice()); },
  'Collections.sort': function (a) { if (a.length > 1) unsup('Collections.sort với Comparator'); a[0].v.sort(cmpAny); return NULL; },
  'Collections.reverse': function (a) { a[0].v.reverse(); return NULL; },
  'Collections.max': function (a) { var l = items(a[0]); if (!l.length) thr('NoSuchElementException'); return l.reduce(function (m, x) { return cmpVals(x, m) > 0 ? x : m; }); },
  'Collections.min': function (a) { var l = items(a[0]); if (!l.length) thr('NoSuchElementException'); return l.reduce(function (m, x) { return cmpVals(x, m) < 0 ? x : m; }); },
  'Collections.swap': function (a) { var l = a[0].v, i = listIdx(a[0], a[1]), j = listIdx(a[0], a[2]), t = l[i]; l[i] = l[j]; l[j] = t; return NULL; },
  'Collections.frequency': function (a) { return I(items(a[0]).filter(function (x) { return valEq(x, a[1]); }).length); },
  'Collections.unmodifiableList': function (a) { return a[0]; }, 'Collections.emptyList': function () { return mkList([]); },
  'Collections.nCopies': function (a) { var r = []; for (var i = 0; i < idx(a[0]); i++) r.push(a[1]); return mkList(r); },
  'Objects.equals': function (a) { return B(a[0].t === 'null' || a[1].t === 'null' ? a[0].t === a[1].t : valEq(a[0], a[1])); },
  'Objects.isNull': function (a) { return B(a[0].t === 'null'); }, 'Objects.nonNull': function (a) { return B(a[0].t !== 'null'); },
  'Objects.requireNonNull': function (a) { if (a[0].t === 'null') thr('NullPointerException', a[1] ? a[1].v : null); return a[0]; },
  'System.currentTimeMillis': function () { return Lg(BigInt(Date.now())); }, 'System.nanoTime': function () { return Lg(BigInt(Math.floor(Date.now() * 1e6))); },
  'System.lineSeparator': function () { return S('\n'); }
};

/* ===================== BỘ THỰC THI ===================== */
function Runtime(prog) {
  var steps = 0, depth = 0, globals = new Map(), scopes = [globals], out = [], outLen = 0;
  function tick() { if (++steps > MAX_STEPS) throw new JErr('timeout', 'Chạy quá lâu (có thể vòng lặp vô hạn hoặc thuật toán quá chậm)'); }
  function look(name) { for (var i = scopes.length - 1; i >= 0; i--) { var b = scopes[i].get(name); if (b) return b; } return null; }
  function decl(name, tp, val) { scopes[scopes.length - 1].set(name, { tp: tp, v: val }); }
  function aget(arr, ix) {
    if (arr.t === 'null') thr('NullPointerException', 'Cannot load from array because value is null');
    if (arr.t !== 'array') bad('array required, but ' + tname(arr) + ' found');
    var i = idx(ix); if (i < 0 || i >= arr.v.length) thr('ArrayIndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + arr.v.length);
    return arr.v[i];
  }
  function ref(n) {
    if (n.k === 'member' && n.obj.k === 'name' && prog.classes[n.obj.name] && !look(n.obj.name)) n = { k: 'name', name: n.name };
    if (n.k === 'name') {
      var b = look(n.name); if (!b) bad('cannot find symbol: variable ' + n.name);
      return { tp: b.tp, get: function () { return b.v; }, set: function (v) { return (b.v = coerce(b.tp, v)); } };
    }
    if (n.k === 'index') {
      var arr = ev(n.arr), ix = ev(n.idx);
      if (arr.t === 'null') thr('NullPointerException', 'Cannot store to array because value is null');
      if (arr.t !== 'array') bad('array required, but ' + tname(arr) + ' found');
      var i = idx(ix); if (i < 0 || i >= arr.v.length) thr('ArrayIndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + arr.v.length);
      return { tp: arr.et, get: function () { return arr.v[i]; }, set: function (v) { return (arr.v[i] = coerce(arr.et, v)); } };
    }
    bad('vế trái của phép gán không hợp lệ');
  }
  function mkArr(base, dims, sizes, i, g) {
    var et = { n: base, d: dims - i - 1, g: g }, a = [], total = sizes[i];
    if (total > 5000000) thr('OutOfMemoryError', 'Java heap space');
    for (var k = 0; k < total; k++) a.push(i === sizes.length - 1 ? defaultVal(et) : mkArr(base, dims, sizes, i + 1, g));
    return { t: 'array', et: et, v: a };
  }
  function evInit(node, tp) {
    if (tp.d < 1) bad('illegal initializer for ' + tpStr(tp));
    var et = { n: tp.n, d: tp.d - 1, g: tp.g };
    return { t: 'array', et: et, v: node.elems.map(function (e) { return e.k === 'arrinit' ? evInit(e, et) : coerce(et, ev(e)); }) };
  }
  function sysOut(name, args) {
    var s;
    if (name === 'println') s = (args.length ? (args[0].t === 'array' && args[0].et.n === 'char' && args[0].et.d === 0 ? charsOf(args[0]) : toStr(args[0])) : '') + '\n';
    else if (name === 'print') s = args[0].t === 'array' && args[0].et.n === 'char' && args[0].et.d === 0 ? charsOf(args[0]) : toStr(args[0]);
    else if (name === 'printf' || name === 'format') s = jfmt(args[0].v, args.slice(1));
    else unsup('System.out.' + name);
    if (outLen < 20000) { out.push(s); outLen += s.length; }
    return NULL;
  }
  function pick(cands, args) {
    var c = cands.filter(function (m) { return m.params.length === args.length; });
    if (c.length <= 1) return c[0] || null;
    var best = null, bs = -1;
    c.forEach(function (m) {
      var sc = 0, ok = true;
      m.params.forEach(function (pr, i) {
        var a = args[i], n = BOX[pr.tp.n] || pr.tp.n;
        if (pr.tp.d > 0) { if (a.t === 'array' || a.t === 'null') sc += 3; else ok = false; }
        else if (PRIM[n]) {
          var an = a.t; if (an === n) sc += 3; else if (isNum(an) && isNum(n === 'float' ? 'double' : n) && !(an === 'double' && n !== 'double') && !(an === 'long' && (n === 'int' || n === 'char'))) sc += 2; else ok = false;
        } else if (n === 'String') { if (a.t === 'String') sc += 3; else if (a.t === 'null') sc += 1; else ok = false; }
        else sc += 1;
      });
      if (ok && sc > bs) { bs = sc; best = m; }
    });
    return best || c[0];
  }
  function callUser(name, args) {
    var cands = prog.methods[name]; if (!cands) bad('cannot find symbol: method ' + name);
    var m = pick(cands, args); if (!m) bad('method ' + name + ' cannot be applied to given types (sai số lượng hoặc kiểu tham số)');
    if (depth >= MAX_DEPTH) thr('StackOverflowError');
    depth++; var saved = scopes; scopes = [globals, new Map()];
    try {
      for (var i = 0; i < m.params.length; i++) decl(m.params[i].name, m.params[i].tp, coerce(m.params[i].tp, args[i]));
      var r = ex(m.body);
      if (m.ret.n === 'void' && m.ret.d === 0) return NULL;
      if (!r || r.s !== 'r') bad('missing return statement trong phương thức ' + name);
      return coerce(m.ret, r.val);
    } finally { scopes = saved; depth--; }
  }
  function runSwitch(n) {
    var sel = ev(n.sel), at = -1, def = -1, i, j;
    for (i = 0; i < n.cases.length; i++) {
      var c = n.cases[i]; if (c.isDefault) { def = i; continue; }
      for (j = 0; j < c.labels.length; j++) if (eq(sel, ev(c.labels[j]))) { at = i; break; }
      if (at >= 0) break;
    }
    if (at < 0) at = def;
    if (at < 0) { if (n.isExpr) bad('switch expression does not cover all possible input values'); return; }
    var sl = scopes.length; scopes.push(new Map()); var r;
    if (n.cases[at].arrow) { var body = n.cases[at].body; for (i = 0; i < body.length && !r; i++) r = ex(body[i]); }
    else { for (i = at; i < n.cases.length && !r; i++) for (j = 0; j < n.cases[i].body.length; j++) { r = ex(n.cases[i].body[j]); if (r) break; } }
    scopes.length = sl; return r;
  }
  function asJava(e) { if (e instanceof JThrow) return e.exc; if (e instanceof RangeError) return { t: 'Exc', cls: 'StackOverflowError', msg: null }; return null; }
  function runTry(n) {
    var sl = scopes.length, res, thrown = null;
    try { res = ex(n.blk); }
    catch (e) {
      scopes.length = sl;
      var je = asJava(e); if (!je) throw e;
      var h = null;
      for (var i = 0; i < n.catches.length && !h; i++) if (n.catches[i].types.some(function (t) { return isSub(je.cls, t); })) h = n.catches[i];
      if (h) {
        try { scopes.push(new Map()); decl(h.name, { n: 'Throwable', d: 0, g: [] }, je); res = ex(h.body); scopes.length = sl; }
        catch (e2) { scopes.length = sl; thrown = e2; }
      } else thrown = e;
    }
    if (n.fin) { var r2 = ex(n.fin); if (r2) return r2; }
    if (thrown) throw thrown;
    return res;
  }
  function lsig(r, n) {
    if (r.s === 'b') return (!r.label || r.label === n.label) ? 1 : 2;
    if (r.s === 'c') return (!r.label || r.label === n.label) ? 0 : 2;
    return 2;
  }
  function ex(n) {
    tick();
    var r, i, s;
    switch (n.k) {
      case 'expr': if (n.yield) return { s: 'y', val: ev(n.e) }; ev(n.e); return;
      case 'decl':
        for (i = 0; i < n.vars.length; i++) {
          var v = n.vars[i], tp = { n: n.tp.n, d: n.tp.d + v.extra, g: n.tp.g }, val = null;
          if (v.init) { val = v.init.k === 'arrinit' ? evInit(v.init, tp) : ev(v.init); if (tp.n === 'var') tp = typeOf(val); else val = coerce(tp, val); }
          else if (tp.n === 'var') bad("cannot infer type for local variable " + v.name);
          decl(v.name, tp, val || defaultVal(tp));
        }
        return;
      case 'block': { var sl = scopes.length; scopes.push(new Map()); for (i = 0; i < n.body.length; i++) { r = ex(n.body[i]); if (r) break; } scopes.length = sl; return r; }
      case 'if': if (truthy(ev(n.c))) return ex(n.a); if (n.b) return ex(n.b); return;
      case 'while': while (truthy(ev(n.c))) { tick(); r = ex(n.body); if (r) { s = lsig(r, n); if (s === 1) break; if (s === 2) return r; } } return;
      case 'dowhile': do { tick(); r = ex(n.body); if (r) { s = lsig(r, n); if (s === 1) break; if (s === 2) return r; } } while (truthy(ev(n.c))); return;
      case 'for': {
        var fl = scopes.length; scopes.push(new Map());
        for (i = 0; i < n.init.length; i++) ex(n.init[i]);
        while (!n.cond || truthy(ev(n.cond))) {
          tick(); r = ex(n.body);
          if (r) { s = lsig(r, n); if (s === 1) break; if (s === 2) { scopes.length = fl; return r; } }
          for (i = 0; i < n.upd.length; i++) ev(n.upd[i]);
        }
        scopes.length = fl; return;
      }
      case 'foreach': {
        var it = ev(n.iter), list = items(it), el = scopes.length;
        for (i = 0; i < list.length; i++) {
          scopes.push(new Map()); var etp = n.tp.n === 'var' ? typeOf(list[i]) : n.tp;
          decl(n.name, etp, coerce(etp, list[i])); tick(); r = ex(n.body); scopes.length = el;
          if (r) { s = lsig(r, n); if (s === 1) break; if (s === 2) return r; }
        }
        return;
      }
      case 'return': return { s: 'r', val: n.e ? ev(n.e) : NULL };
      case 'break': return { s: 'b', label: n.label };
      case 'continue': return { s: 'c', label: n.label };
      case 'yield': return { s: 'y', val: ev(n.e) };
      case 'throw': { var tv = ev(n.e); if (tv.t === 'null') thr('NullPointerException', 'Cannot throw exception because value is null'); if (tv.t !== 'Exc') bad('incompatible types: ' + tname(tv) + ' cannot be converted to Throwable'); throw new JThrow(tv); }
      case 'try': return runTry(n);
      case 'switch': r = runSwitch(n); if (r && (r.s === 'y' || (r.s === 'b' && !r.label))) return; return r;
      case 'empty': return;
    }
    bad('Câu lệnh chưa hỗ trợ: ' + n.k);
  }
  function ev(n) {
    tick();
    switch (n.k) {
      case 'lit': return n.v.t === 'int' ? I(n.v.v) : n.v;
      case 'name': { var b = look(n.name); if (!b) bad('cannot find symbol: variable ' + n.name); return b.v; }
      case 'bin':
        if (n.op === '&&') { if (!truthy(ev(n.l))) return FALSE; return B(truthy(ev(n.r))); }
        if (n.op === '||') { if (truthy(ev(n.l))) return TRUE; return B(truthy(ev(n.r))); }
        return binop(n.op, ev(n.l), ev(n.r));
      case 'un': {
        var v = ev(n.e);
        switch (n.op) {
          case '!': return B(!truthy(v));
          case '-': if (v.t === 'double') return D(-v.v); if (v.t === 'long') return Lg(-v.v); if (isIL(v.t)) return I(-v.v); break;
          case '+': if (isIL(v.t)) return I(v.v); if (isNum(v.t)) return v; break;
          case '~': if (isIL(v.t)) return I(~v.v); if (v.t === 'long') return Lg(~v.v); break;
        }
        bad("bad operand type " + tname(v) + " for unary operator '" + n.op + "'");
      }
      case 'cond': return truthy(ev(n.c)) ? ev(n.a) : ev(n.b);
      case 'cast': return castTo(n.tp.d > 0 ? 'Object' : n.tp.n, ev(n.e));
      case 'assign': {
        var r = ref(n.left);
        if (n.op === '=') return r.set(ev(n.right));
        var cur = r.get(), rhs = ev(n.right);
        return r.set(castIfNum(r.tp, binop(n.op.slice(0, -1), cur, rhs)));
      }
      case 'incdec': {
        var rf = ref(n.e), old = rf.get();
        if (!isNum(old.t)) bad("bad operand type " + tname(old) + " for unary operator '" + n.op + "'");
        var nv = rf.set(castIfNum(rf.tp, binop(n.op === '++' ? '+' : '-', old, I(1))));
        return n.prefix ? nv : old;
      }
      case 'index': return aget(ev(n.arr), ev(n.idx));
      case 'member': {
        var o = n.obj;
        if (o.k === 'name' && !look(o.name)) {
          var sf = SF[o.name + '.' + n.name]; if (sf) return sf;
          if (prog.classes[o.name]) { var gb = look(n.name); if (gb) return gb.v; }
          bad('cannot find symbol: ' + o.name + '.' + n.name);
        }
        var ov = ev(o);
        if (ov.t === 'array' && n.name === 'length') return I(ov.v.length);
        if (ov.t === 'null') thr('NullPointerException', 'Cannot read field "' + n.name + '" because value is null');
        bad('cannot find symbol: ' + n.name);
      }
      case 'call': return evCall(n);
      case 'new': return evNew(n);
      case 'newarr': {
        if (n.init) return evInit(n.init, n.tp);
        var sizes = n.sizes.map(function (sx) { var q = ev(sx); var k = idx(q); if (k < 0) thr('NegativeArraySizeException', String(k)); return k; });
        return mkArr(n.tp.n, n.tp.d, sizes, 0, n.tp.g);
      }
      case 'switch': { var sr = runSwitch(n); if (!sr || sr.s !== 'y') bad('switch expression không trả về giá trị'); return sr.val; }
      case 'arrinit': bad('Khởi tạo mảng {...} chỉ dùng khi khai báo biến');
    }
    bad('Biểu thức chưa hỗ trợ: ' + n.k);
  }
  function evArgs(n) { var a = []; for (var i = 0; i < n.args.length; i++) a.push(ev(n.args[i])); return a; }
  function evCall(n) {
    var o = n.obj, args;
    if (o === null) return callUser(n.name, evArgs(n));
    if (o.k === 'member' && o.obj.k === 'name' && o.obj.name === 'System' && (o.name === 'out' || o.name === 'err') && !look('System')) { args = evArgs(n); return o.name === 'err' ? NULL : sysOut(n.name, args); }
    if (o.k === 'name' && !look(o.name)) {
      args = evArgs(n);
      if (prog.classes[o.name]) return callUser(n.name, args);
      var f = STM[o.name + '.' + n.name];
      if (!f) unsup(o.name + '.' + n.name + '()');
      return f(args);
    }
    var ov = ev(o); args = evArgs(n);
    return invoke(ov, n.name, args);
  }
  function evNew(n) {
    var args = evArgs(n), c = n.cls;
    switch (c) {
      case 'StringBuilder': case 'StringBuffer': return { t: 'SB', v: { s: args.length && args[0].t === 'String' ? args[0].v : '' } };
      case 'String': return args.length ? (args[0].t === 'array' ? S(charsOf(args[0])) : S(toStr(args[0]))) : S('');
      case 'ArrayList': case 'LinkedList': case 'Vector': case 'ArrayDeque': case 'Stack': return mkList(args.length && args[0].t !== 'int' ? items(args[0]) : []);
      case 'HashMap': case 'LinkedHashMap': case 'TreeMap': { var M = newMap(c); if (args.length && args[0].t === 'Map') mentries(args[0]).forEach(function (e) { mput(M, e.k, e.v); }); return M; }
      case 'HashSet': case 'LinkedHashSet': case 'TreeSet': { var X = newSet(c); if (args.length && args[0].t !== 'int') items(args[0]).forEach(function (e) { sadd(X, e); }); return X; }
      case 'Object': return { t: 'Obj', v: {} };
      case 'Scanner': case 'BufferedReader': unsup('Scanner/đọc bàn phím (bài chấm tự động nhận tham số qua hàm solve)');
    }
    if (EXC[c] !== undefined) return { t: 'Exc', cls: c, msg: args.length && args[0].t !== 'null' ? toStr(args[0]) : null };
    unsup('new ' + c + '(...)');
  }
  function initFields() {
    for (var i = 0; i < prog.fields.length; i++) {
      var f = prog.fields[i], val = f.init ? (f.init.k === 'arrinit' ? evInit(f.init, f.tp) : coerce(f.tp, ev(f.init))) : defaultVal(f.tp);
      globals.set(f.name, { tp: f.tp, v: val });
    }
  }
  return {
    out: out,
    call: function (name, argv) { initFields(); return callUser(name, argv); }
  };
}

/* ===================== GIAO TIẾP VỚI TRANG WEB ===================== */
function jsonToVal(tp, x) {
  if (x === null || x === undefined) return NULL;
  if (tp.d > 0) { var et = { n: tp.n, d: tp.d - 1, g: tp.g }; if (!Array.isArray(x)) bad('Test: tham số phải là mảng JSON'); return { t: 'array', et: et, v: x.map(function (e) { return jsonToVal(et, e); }) }; }
  var n = BOX[tp.n] || tp.n;
  switch (n) {
    case 'int': case 'short': case 'byte': return I(x);
    case 'long': return Lg(BigInt(x));
    case 'double': case 'float': return D(Number(x));
    case 'boolean': return B(!!x);
    case 'char': return Ch(typeof x === 'string' ? x.charCodeAt(0) : x);
    case 'String': return S(String(x));
  }
  if (Array.isArray(x)) { if (/Set$/.test(n)) { var sx = newSet(n === 'Set' ? 'LinkedHashSet' : n); x.forEach(function (e) { sadd(sx, jsonToVal(tp.g[0] || { n: '?', d: 0, g: [] }, e)); }); return sx; } return mkList(x.map(function (e) { return jsonToVal(tp.g[0] || { n: '?', d: 0, g: [] }, e); })); }
  if (typeof x === 'number') return Number.isInteger(x) ? I(x) : D(x);
  if (typeof x === 'string') return S(x);
  if (typeof x === 'boolean') return B(x);
  return NULL;
}
function valToJSON(v) {
  switch (v.t) {
    case 'int': return v.v;
    case 'long': return Number(v.v);
    case 'double': return isFinite(v.v) ? v.v : String(v.v);
    case 'boolean': return v.v; case 'char': return String.fromCharCode(v.v);
    case 'String': return v.v; case 'null': return null; case 'SB': return v.v.s;
    case 'array': case 'List': return v.v.map(valToJSON);
    case 'Set': return mentries(v).map(function (e) { return valToJSON(e.k); });
    case 'Map': { var o = {}; mentries(v).forEach(function (e) { o[toStr(e.k)] = valToJSON(e.v); }); return o; }
    default: return toStr(v);
  }
}
function jsonEq(a, b) {
  if (typeof a === 'number' && typeof b === 'number') { if (Number.isInteger(a) && Number.isInteger(b)) return a === b; return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every(function (x, i) { return jsonEq(x, b[i]); });
  if (a && b && typeof a === 'object' && typeof b === 'object') { var ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(function (k) { return jsonEq(a[k], b[k]); }); }
  return a === b;
}
function errMsg(e) {
  if (e instanceof JErr) return e.kind === 'compile' ? 'Lỗi biên dịch: ' + e.message : e.message;
  if (e instanceof JThrow) return 'Ngoại lệ ' + excStr(e.exc);
  if (e instanceof RangeError) return 'Ngoại lệ java.lang.StackOverflowError (đệ quy quá sâu)';
  return 'Lỗi nội bộ của trình chấm: ' + (e && e.message);
}
function compile(src) {
  try { return parse(lex(src)); }
  catch (e) { if (e instanceof JErr) throw e; throw new JErr('compile', 'Lỗi không xác định khi biên dịch: ' + (e && e.message)); }
}
function run(prog, fname, args) {
  var rt = Runtime(prog);
  try {
    var cands = (prog.methods[fname] || []).filter(function (m) { return m.params.length === args.length; });
    if (!prog.methods[fname]) bad("Không tìm thấy phương thức '" + fname + "'. Hãy giữ đúng tên và chữ ký hàm đề bài yêu cầu");
    if (!cands.length) bad("Phương thức '" + fname + "' phải có đúng " + args.length + ' tham số theo đề bài');
    var m = cands[0], argv = m.params.map(function (pr, i) { return jsonToVal(pr.tp, args[i]); });
    var r = rt.call(fname, argv);
    return { ok: true, value: valToJSON(r), stdout: rt.out.join('') };
  } catch (e) { return { ok: false, error: errMsg(e), stdout: rt.out.join('') }; }
}
function grade(src, fname, tests) {
  var prog;
  try { prog = compile(src); } catch (e) { return { compileError: errMsg(e) }; }
  return { results: tests.map(function (t) { var r = run(prog, fname, t.a); return r.ok ? { pass: jsonEq(r.value, t.e), got: r.value } : { pass: false, error: r.error }; }) };
}
root.JavaRun = { compile: compile, run: run, grade: grade, errMsg: errMsg, jsonEq: jsonEq };
})(typeof window !== 'undefined' ? window : globalThis);
