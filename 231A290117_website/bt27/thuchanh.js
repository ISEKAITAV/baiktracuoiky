document.getElementById('nav').innerHTML=NAV;
var GV_PASS='giaovien123'; // mật khẩu giáo viên (đổi tại đây)
var K='bt27_p2',E='bt27_e2',S='bt27_s2',app=document.getElementById('app');
function $(id){return document.getElementById(id)}
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var P=load(K,null);if(!P){P=SEED.slice();save(K,P)}
var X=load(E,null);if(!X){X={kt:['d1','d2','tb1'],thi:['d1','tb1','tb2','k1','k2']};save(E,X)}
var role=null,tab='cd',sv=null,mode=null,pick=[];
function byId(id){return P.filter(function(p){return p.id===id})[0]}
function r2(x){return Math.round(x*100)/100}
function tmpl(p){return 'public class Main {\n    '+p.sig+' {\n        // Viết lời giải ở đây\n        \n    }\n}'}
function argStr(a){return a.map(function(x){return JSON.stringify(x)}).join(', ')}
function tabKey(e,t){if(e.key==='Tab'){e.preventDefault();var s=t.selectionStart;t.value=t.value.slice(0,s)+'    '+t.value.slice(t.selectionEnd);t.selectionStart=t.selectionEnd=s+4}}
function dl(name,text,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type}));a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a)}

function home(){role=null;app.innerHTML='<div class="card"><h2>Chọn vai trò</h2><p>Bài thực hành chấm điểm <b>trực tiếp bằng Java</b>: sinh viên viết hàm Java theo đề, hệ thống chạy từng bộ test và cho điểm ngay.</p><button onclick="svForm()">Sinh viên</button><button class="gray" onclick="gvLogin()">Giáo viên</button></div><div class="card"><h3>Cách tính điểm</h3><ul><li>Mỗi bài có nhiều bộ test (thông thường 5), mỗi bộ đúng được <b>10 / số bộ test</b> điểm (5 bộ thì mỗi bộ 2 điểm), tối đa 10 điểm/bài.</li><li><b>Kiểm tra:</b> chọn 1 bài, điểm = điểm bài đó. <b>Thi:</b> chọn 2 đến 3 bài, điểm = trung bình các bài.</li></ul></div><div class="card"><h3>Phạm vi Java được hỗ trợ</h3><p>Viết các phương thức <code>static</code> (có thể thêm phương thức phụ). Dùng được: kiểu cơ bản, String, StringBuilder, mảng 1 và 2 chiều, Math, Integer/Long/Double/Character, Arrays, Collections, ArrayList, HashMap, HashSet, if/switch/for/while, try-catch, ném và bắt ngoại lệ chuẩn. <b>Chưa hỗ trợ:</b> lớp tự định nghĩa có đối tượng, lambda/stream, Scanner (bài chấm tự động nhận dữ liệu qua tham số hàm). Đệ quy tối đa khoảng 700 tầng; chạy quá lâu sẽ bị dừng.</p></div>'}
function gvLogin(){app.innerHTML='<div class="card"><h2>Giáo viên đăng nhập</h2><input id="pw" type="password" placeholder="Mật khẩu" onkeydown="if(event.key===\'Enter\')gvIn()"><button onclick="gvIn()">Đăng nhập</button><button class="gray" onclick="home()">Quay lại</button><p id="er" class="bad"></p></div>'}
function gvIn(){if($('pw').value===GV_PASS){role='gv';tab='cd';XW=JSON.parse(JSON.stringify(X));gv()}else $('er').textContent='Sai mật khẩu'}
var TR=[],XW=JSON.parse(JSON.stringify(X));
function newTR(){TR=[];for(var i=0;i<5;i++)TR.push({i:'',o:''})}
newTR();
function trHtml(){return '<div style="overflow-x:auto"><table><tr><th>#</th><th>Đầu vào (các tham số, cách nhau dấu phẩy)</th><th>Đầu ra mong đợi</th><th></th></tr>'+TR.map(function(r,k){return '<tr><td>'+(k+1)+'</td><td><input value="'+esc(r.i)+'" oninput="TR['+k+'].i=this.value" placeholder="ví dụ: 1, 2" style="margin:0"></td><td><input value="'+esc(r.o)+'" oninput="TR['+k+'].o=this.value" placeholder="ví dụ: 3" style="margin:0"></td><td><button class="red" onclick="delTR('+k+')">&times;</button></td></tr>'}).join('')+'</table></div><button class="gray" onclick="addTR()">+ Thêm bộ test</button>'}
function addTR(){TR.push({i:'',o:''});$('trs').innerHTML=trHtml()}
function delTR(k){TR.splice(k,1);$('trs').innerHTML=trHtml()}
function tabs(){function b(t,n){return '<button class="'+(tab==t?'on':'')+'" onclick="tab=\''+t+'\';gv()">'+n+'</button>'}return '<div class="tabs">'+b('cd','Chấm điểm trực tiếp (bài tập, test, đề)')+b('diem','Bảng điểm')+'<button class="gray" onclick="home()">Thoát</button></div>'}
function sumTxt(){return 'Phần Kiểm tra: <b>'+XW.kt.length+'</b> bài (sinh viên chọn 1). Phần Thi: <b>'+XW.thi.length+'</b> bài (sinh viên chọn 2 đến 3).'}
function tg(part,id,on){var a=XW[part],i=a.indexOf(id);if(on&&i<0)a.push(id);if(!on&&i>=0)a.splice(i,1);$('gs').innerHTML=sumTxt()}
function giao(){var m=$('gm');m.className='bad';
 if(XW.kt.length<1){m.textContent='Phần Kiểm tra cần ít nhất 1 bài';return}
 if(XW.thi.length<2){m.textContent='Phần Thi cần ít nhất 2 bài để sinh viên chọn';return}
 X=JSON.parse(JSON.stringify(XW));save(E,X);m.className='ok';m.textContent='Đã giao đề lúc '+new Date().toLocaleString('vi-VN')+'. Sinh viên làm bài sẽ thấy đề này.'}
function gv(){var h=tabs();
 if(tab=='cd'){
  h+='<div class="card"><h3>Bước 1. Nhập bài tập và bộ test</h3><input id="tt" placeholder="Tiêu đề bài tập"><select id="lv"><option>Dễ</option><option>Trung bình</option><option>Khó</option></select><textarea id="ds" placeholder="Đề bài (mô tả yêu cầu của hàm solve)"></textarea><input id="sg" placeholder="Chữ ký hàm Java, ví dụ: static int solve(int a, int b)"><p><b>Đưa bài này vào phần:</b> <label><input type="checkbox" id="pk1" checked style="width:auto"> Kiểm tra</label> &nbsp; <label><input type="checkbox" id="pk2" checked style="width:auto"> Thi</label></p><h4>Bộ test (thông thường 5 bộ, mỗi bộ đúng được 2 điểm)</h4><div id="trs">'+trHtml()+'</div><p><small>Nhập các tham số cách nhau dấu phẩy: <code>1, 2</code> &rarr; <code>3</code>. Mảng viết dạng <code>[3,9,2]</code> (ví dụ hàm <code>solve(int[] a)</code>: đầu vào <code>[3,9,2]</code>, đầu ra <code>9</code>; hàm có thêm tham số: <code>[3,9,2], 5</code>). Chuỗi: <code>"abc"</code> (nếu hàm chỉ có một tham số chuỗi hoặc trả về chuỗi thì có thể gõ không cần nháy kép).</small></p><textarea id="sl" placeholder="Lời giải mẫu bằng Java (tùy chọn). Nếu nhập, hệ thống chạy thử để kiểm tra bộ test trước khi lưu."></textarea><button onclick="addP()">Lưu bài tập vào danh sách</button> <span id="er" class="bad"></span></div>'+
  '<div class="card"><h3>Bước 2. Danh sách bài tập và chọn đề ('+P.length+' bài, lưu trong LocalStorage)</h3><p>Tick bài đưa vào đề của từng phần.</p><div style="overflow-x:auto"><table><tr><th>Mức</th><th>Tiêu đề</th><th>Hàm</th><th>Test</th><th>Đề Kiểm tra</th><th>Đề Thi</th><th></th></tr>'+P.map(function(p){return '<tr><td>'+esc(p.level)+'</td><td>'+esc(p.title)+'</td><td><code>'+esc(p.sig)+'</code></td><td>'+p.tests.length+'</td><td><input type="checkbox" style="width:auto" '+(XW.kt.indexOf(p.id)>=0?'checked':'')+' onchange="tg(\'kt\',\''+p.id+'\',this.checked)"></td><td><input type="checkbox" style="width:auto" '+(XW.thi.indexOf(p.id)>=0?'checked':'')+' onchange="tg(\'thi\',\''+p.id+'\',this.checked)"></td><td><button class="red" onclick="delP(\''+p.id+'\')">Xóa</button></td></tr>'}).join('')+'</table></div><button class="gray" onclick="resetSeed()">Khôi phục bài mẫu đã xóa</button></div>'+
  '<div class="card"><h3>Bước 3. Giao đề cho sinh viên</h3><p id="gs">'+sumTxt()+'</p><button onclick="giao()">Giao đề</button> <span id="gm"></span></div>'}
 if(tab=='diem'){var s=load(S,[]);h+='<div class="card"><h3>Bảng điểm ('+s.length+')</h3><p>Điểm lưu trong trình duyệt của máy làm bài. Sinh viên gửi <b>Mã kết quả</b> cho giáo viên; giáo viên dán vào ô bên dưới để gộp vào bảng điểm.</p><div style="overflow-x:auto"><table><tr><th>Họ tên</th><th>MSSV</th><th>Phần</th><th>Bài</th><th>Điểm</th><th>Thời gian</th></tr>'+s.map(function(r){return '<tr><td>'+esc(r.name)+'</td><td>'+esc(r.id)+'</td><td>'+esc(r.mode)+'</td><td>'+esc((r.bai||[]).join(', '))+'</td><td>'+r.score+'</td><td>'+esc(r.time)+'</td></tr>'}).join('')+'</table></div><button onclick="exportCsv()">Xuất CSV</button><button class="red" onclick="if(confirm(\'Xóa toàn bộ bảng điểm?\')){save(S,[]);gv()}">Xóa bảng điểm</button></div><div class="card"><h3>Nhập mã kết quả của sinh viên</h3><textarea id="mk" placeholder="Dán mã kết quả (mỗi dòng một mã)"></textarea><button onclick="importMa()">Nhập vào bảng điểm</button> <span id="er"></span></div>'}
 app.innerHTML=h}
function addP(){var t=$('tt').value.trim(),sg=$('sg').value.trim().replace(/;$/,''),sl=$('sl').value.trim(),er=$('er'),tests=[];er.className='bad';
 if(!t||!sg){er.textContent='Cần nhập tiêu đề và chữ ký hàm';return}
 var pr;try{pr=JavaRun.compile('class T { '+sg+' { } }')}catch(e){er.textContent='Chữ ký hàm không hợp lệ: '+JavaRun.errMsg(e);return}
 if(!pr.methods.solve){er.textContent='Hàm phải có tên là solve';return}
 var m=pr.methods.solve[0],np=m.params.length,isS=function(tp){return tp.n==='String'&&tp.d===0},q=/^\s*"/;
 for(var k=0;k<TR.length;k++){var r=TR[k];if(!r.i.trim()&&!r.o.trim())continue;
  try{var a=(np===1&&isS(m.params[0].tp)&&!q.test(r.i))?[r.i]:JSON.parse('['+r.i+']');
   if(a.length!==np){er.textContent='Bộ test '+(k+1)+': có '+a.length+' tham số nhưng hàm solve có '+np;return}
   tests.push({a:a,e:(isS(m.ret)&&!q.test(r.o))?r.o:JSON.parse(r.o)})}
  catch(x){er.textContent='Bộ test '+(k+1)+' sai định dạng (chuỗi để trong nháy kép, mảng dạng [1,2,3])';return}}
 if(!tests.length){er.textContent='Cần ít nhất 1 bộ test';return}
 if(sl){var g=JavaRun.grade(sl,'solve',tests);if(g.compileError){er.textContent='Lời giải mẫu: '+g.compileError;return}
  var f=[];g.results.forEach(function(r,j){if(!r.pass)f.push('test '+(j+1)+(r.error?' ('+r.error+')':' (nhận '+JSON.stringify(r.got)+')'))});
  if(f.length){er.textContent='Lời giải mẫu không qua: '+f.join('; ')+'. Hãy kiểm tra lại bộ test.';return}}
 var id='p'+Date.now();P.push({id:id,title:t,level:$('lv').value,desc:$('ds').value,sig:sg,tests:tests,sol:sl});
 if($('pk1').checked)XW.kt.push(id);if($('pk2').checked)XW.thi.push(id);
 save(K,P);newTR();gv()}
function delP(id){P=P.filter(function(p){return p.id!==id});[X,XW].forEach(function(x){x.kt=x.kt.filter(function(i){return i!==id});x.thi=x.thi.filter(function(i){return i!==id})});save(K,P);save(E,X);gv()}
function resetSeed(){SEED.forEach(function(s){if(!byId(s.id))P.push(s)});save(K,P);gv()}
function exportCsv(){var s=load(S,[]);function q(x){return '"'+String(x).replace(/"/g,'""')+'"'}dl('bang_diem.csv','\ufeff'+['Họ tên','MSSV','Phần','Bài','Điểm','Thời gian'].map(q).join(',')+'\n'+s.map(function(r){return [r.name,r.id,r.mode,(r.bai||[]).join('; '),r.score,r.time].map(q).join(',')}).join('\n'),'text/csv;charset=utf-8')}
function importMa(){var er=$('er'),lines=$('mk').value.split('\n').map(function(x){return x.trim()}).filter(Boolean),s=load(S,[]),n=0,bad=0;
 lines.forEach(function(l){try{var r=JSON.parse(decodeURIComponent(escape(atob(l))));if(!r.name||!r.id||typeof r.score!=='number')throw 0;var dup=s.some(function(x){return x.name===r.name&&x.id===r.id&&x.time===r.time&&x.score===r.score});if(!dup){s.push(r);n++}}catch(e){bad++}});
 save(S,s);gv();er=$('er');er.className=bad?'bad':'ok';er.textContent='Đã nhập '+n+' kết quả'+(bad?', '+bad+' mã không hợp lệ':'')}
function svForm(){role='sv';app.innerHTML='<div class="card"><h2>Thông tin sinh viên</h2><input id="hn" placeholder="Họ tên"><input id="ms" placeholder="Mã SV"><select id="md"><option value="kt">Kiểm tra (chọn 1 bài)</option><option value="thi">Thi (chọn 2 đến 3 bài)</option></select><button onclick="svList()">Tiếp tục</button><button class="gray" onclick="home()">Quay lại</button><p id="er" class="bad"></p></div>'}
function svList(){var n=$('hn').value.trim(),m=$('ms').value.trim();mode=$('md').value;
 if(!n||!m){$('er').textContent='Nhập đủ họ tên và mã SV';return}sv={name:n,id:m};
 var ids=X[mode].filter(byId),it=mode=='kt'?'radio':'checkbox';
 if(ids.length<(mode=='kt'?1:2)){app.innerHTML='<div class="card">Giáo viên chưa chọn đủ đề cho phần này.<br><button class="gray" onclick="svForm()">Quay lại</button></div>';return}
 app.innerHTML='<div class="card"><h2>'+(mode=='kt'?'Kiểm tra: chọn 1 bài':'Thi: chọn 2 đến 3 bài')+'</h2>'+ids.map(function(id){var p=byId(id);return '<label style="display:block;margin:8px 0"><input type="'+it+'" name="pk" value="'+id+'" style="width:auto"> <b>['+esc(p.level)+']</b> '+esc(p.title)+'</label>'}).join('')+'<button onclick="svDo()">Vào làm bài</button><button class="gray" onclick="svForm()">Quay lại</button><span id="er" class="bad"></span></div>'}
function svDo(){pick=[].slice.call(document.querySelectorAll('input[name=pk]:checked')).map(function(i){return i.value});
 var ok=mode=='kt'?pick.length==1:(pick.length>=2&&pick.length<=3);
 if(!ok){$('er').textContent=mode=='kt'?' Chọn đúng 1 bài':' Chọn 2 đến 3 bài';return}
 app.innerHTML='<div class="card"><b>'+esc(sv.name)+' - '+esc(sv.id)+'</b> ('+(mode=='kt'?'Kiểm tra':'Thi')+')<br><small>Viết lời giải bằng <b>Java</b>, giữ đúng tên và chữ ký hàm <code>solve</code>. Có thể thêm phương thức phụ. Phím Tab để thụt lề.</small></div>'+pick.map(function(id,i){var p=byId(id);return '<div class="card"><h3>['+esc(p.level)+'] '+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p><p>Hàm cần viết: <code>'+esc(p.sig)+'</code></p><textarea class="code" id="c'+i+'" spellcheck="false" onkeydown="tabKey(event,this)">'+esc(tmpl(p))+'</textarea><button class="gray" onclick="bien('+i+')">Biên dịch thử</button><div id="cm'+i+'"></div></div>'}).join('')+'<button onclick="nop()">Nộp bài</button><div id="kq"></div>'}
function bien(i){var el=$('cm'+i);try{JavaRun.compile($('c'+i).value);el.innerHTML='<span class="ok">Cú pháp hợp lệ</span>'}catch(e){el.innerHTML='<span class="bad">'+esc(JavaRun.errMsg(e))+'</span>'}}
function nop(){var tot=0,h='',names=[];
 pick.forEach(function(id,i){var p=byId(id),g=JavaRun.grade($('c'+i).value,'solve',p.tests),per=10/p.tests.length,sc=0,det='';names.push(p.title);
  if(g.compileError)det='<div class="bad">'+esc(g.compileError)+'</div>';
  else g.results.forEach(function(r,j){if(r.pass)sc+=per;det+='<div>Test '+(j+1)+': <code>solve('+esc(argStr(p.tests[j].a))+')</code> &rarr; <span class="'+(r.pass?'ok':'bad')+'">'+(r.pass?'Đúng (+'+r2(per)+')':'Sai (+0)')+'</span>'+(r.pass?'':' - '+(r.error?esc(r.error):'kết quả nhận được: '+esc(JSON.stringify(r.got))))+'</div>'});
  sc=r2(sc);tot+=sc;h+='<div class="card"><h3>'+esc(p.title)+': '+sc+'/10</h3>'+det+'</div>'});
 var fin=r2(tot/pick.length),rec={name:sv.name,id:sv.id,mode:mode=='kt'?'Kiểm tra':'Thi',score:fin,time:new Date().toLocaleString('vi-VN'),bai:names};
 var s=load(S,[]);s.push(rec);save(S,s);
 var ma=btoa(unescape(encodeURIComponent(JSON.stringify(rec))));
 h='<div class="card"><h2>Điểm: '+fin+' / 10</h2><p>Điểm đã lưu trong trình duyệt này. Gửi <b>Mã kết quả</b> dưới đây cho giáo viên để ghi vào bảng điểm chung:</p><textarea readonly onclick="this.select()" style="min-height:70px">'+ma+'</textarea></div>'+h;
 $('kq').innerHTML=h;$('kq').scrollIntoView()}
home();
