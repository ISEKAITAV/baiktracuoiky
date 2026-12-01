var NAV='<nav><a href="index.html">Trang chủ</a><a href="chuong.html?c=1">Chương 1</a><a href="chuong.html?c=2">Chương 2</a><a href="chuong.html?c=3">Chương 3</a><a href="chuong.html?c=4">Chương 4</a><a href="chuong.html?c=5">Chương 5</a><a href="thuchanh.html">Thực hành</a><a href="../trangchu.html">Trang cá nhân</a></nav>';
var LV=['Dễ','Trung bình','Khó','Rất khó'];
function cd(s){return '<pre>'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</pre>'}
function tb(h,r){return '<div style="overflow-x:auto"><table><tr>'+h.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+r.map(function(row){return '<tr>'+row.map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>'}
function tip(s){return '<div class="tip">'+s+'</div>'}
var THEORY=[
/* ===== CHƯƠNG 1 ===== */
'<p class="goal"><b>Mục tiêu:</b> hiểu cách một chương trình Java được biên dịch và chạy; khai báo biến, nắm 8 kiểu dữ liệu nguyên thủy; dùng toán tử, ép kiểu; nhập xuất dữ liệu bằng Scanner.</p>'+
'<h3>1.1. Giới thiệu về Java</h3>'+
'<p>Java là ngôn ngữ lập trình <b>hướng đối tượng</b>, <b>độc lập nền tảng</b>: cùng một chương trình có thể chạy trên Windows, Linux hay macOS miễn là máy có Java Virtual Machine (JVM). Java có ba nhóm phiên bản chính: Java SE (chuẩn, dùng cho ứng dụng thông thường), Java EE (ứng dụng doanh nghiệp, web) và Java ME (thiết bị nhúng, di động).</p>'+
'<p>Quy trình chạy một chương trình:</p><ol><li>Viết mã nguồn trong file <code>.java</code>.</li><li>Trình biên dịch <code>javac</code> dịch ra <b>bytecode</b> lưu trong file <code>.class</code>.</li><li>Lệnh <code>java</code> khởi động JVM, JVM thông dịch bytecode thành mã máy của hệ điều hành hiện tại.</li></ol>'+
tb(['Thành phần','Vai trò'],[['JDK (Java Development Kit)','Bộ công cụ phát triển: gồm trình biên dịch javac, JRE và các công cụ khác'],['JRE (Java Runtime Environment)','Môi trường chạy: gồm JVM và thư viện chuẩn'],['JVM (Java Virtual Machine)','Máy ảo thực thi bytecode']])+
'<h3>1.2. Cấu trúc một chương trình Java</h3>'+
cd('public class HelloWorld {\n    public static void main(String[] args) {\n        System.out.println("Xin chao Java!");\n    }\n}')+
'<ul><li>Tên file phải trùng tên lớp public: <code>HelloWorld.java</code>.</li><li><code>main</code> là điểm bắt đầu thực thi chương trình.</li><li>Mỗi câu lệnh kết thúc bằng dấu <code>;</code>, khối lệnh nằm trong cặp <code>{ }</code>.</li><li>Chú thích: <code>// một dòng</code> và <code>/* nhiều dòng */</code>.</li><li>Java <b>phân biệt chữ hoa, chữ thường</b>.</li></ul>'+
'<h3>1.3. Biến, hằng và quy tắc đặt tên</h3>'+
'<p>Biến là vùng nhớ có tên dùng để lưu dữ liệu; mỗi biến phải có kiểu dữ liệu xác định. Cú pháp: <code>kiểu tên = giá_trị;</code></p>'+
cd('int tuoi = 20;\ndouble diem = 8.5;\nString ten = "An";\nboolean dau = true;\nint a = 1, b = 2, c;   // khai báo nhiều biến\nfinal double PI = 3.14159; // hằng: không đổi được giá trị')+
'<p><b>Quy tắc đặt tên:</b> bắt đầu bằng chữ cái, <code>_</code> hoặc <code>$</code>; không bắt đầu bằng số; không trùng từ khóa (<code>int</code>, <code>class</code>, <code>public</code>...); quy ước dùng camelCase cho biến, PascalCase cho lớp, VIET_HOA cho hằng.</p>'+
'<p><b>Ba loại biến:</b></p>'+
tb(['Loại','Khai báo ở đâu','Giá trị mặc định'],[['Biến cục bộ','Trong phương thức hoặc khối lệnh','Không có, phải gán trước khi dùng'],['Biến thể hiện','Trong lớp, ngoài phương thức, không có static','0, 0.0, false hoặc null'],['Biến tĩnh (static)','Trong lớp, có từ khóa static, dùng chung cho mọi đối tượng','0, 0.0, false hoặc null']])+
'<h3>1.4. Kiểu dữ liệu</h3>'+
'<p>Java chia làm hai nhóm: <b>kiểu nguyên thủy</b> (8 kiểu, chứa giá trị đơn) và <b>kiểu tham chiếu</b> (String, mảng, lớp, interface; biến lưu địa chỉ của đối tượng).</p>'+
tb(['Kiểu','Kích thước','Phạm vi / ý nghĩa'],[['byte','1 byte','-128 đến 127'],['short','2 byte','-32.768 đến 32.767'],['int','4 byte','khoảng ±2,1 tỷ (kiểu số nguyên mặc định)'],['long','8 byte','rất lớn, hậu tố L: <code>long x = 5000000000L;</code>'],['float','4 byte','số thực khoảng 7 chữ số, hậu tố f: <code>3.14f</code>'],['double','8 byte','số thực khoảng 15 chữ số (mặc định cho số thực)'],['char','2 byte','một ký tự Unicode, đặt trong nháy đơn: <code>\'A\'</code>'],['boolean','logic','chỉ nhận true hoặc false']])+
'<p>Ký tự đặc biệt trong chuỗi: <code>\\n</code> xuống dòng, <code>\\t</code> tab, <code>\\"</code> dấu nháy kép, <code>\\\\</code> dấu gạch chéo ngược.</p>'+
'<h3>1.5. Ép kiểu (type casting)</h3>'+
'<p>Java là ngôn ngữ định kiểu chặt. Chuyển từ kiểu hẹp sang kiểu rộng thì tự động; chuyển từ kiểu rộng sang kiểu hẹp phải ép kiểu tường minh và có thể mất dữ liệu.</p>'+
cd('int i = 10;\ndouble d = i;          // tự động: 10.0\ndouble pi = 3.99;\nint n = (int) pi;      // ép kiểu tường minh: 3 (cắt phần thập phân)\nSystem.out.println(5 / 2);     // 2   (chia hai số nguyên)\nSystem.out.println(5 / 2.0);   // 2.5')+
tip('<b>Lưu ý:</b> chia hai số nguyên cho kết quả là số nguyên. Muốn có số thực, ít nhất một toán hạng phải là số thực.')+
'<h3>1.6. Toán tử</h3>'+
tb(['Nhóm','Toán tử','Ví dụ'],[['Số học','+ - * / %','<code>7 % 3</code> cho 1'],['Gán','= += -= *= /= %=','<code>x += 5;</code>'],['Tăng/giảm','++ --','<code>i++</code> (dùng rồi tăng), <code>++i</code> (tăng rồi dùng)'],['So sánh','== != &gt; &lt; &gt;= &lt;=','<code>a == b</code>'],['Logic','&amp;&amp; || !','<code>(a &gt; 0) &amp;&amp; (b &gt; 0)</code>'],['Điều kiện 3 ngôi','? :','<code>max = a &gt; b ? a : b;</code>']])+
'<h3>1.7. Nhập và xuất dữ liệu</h3>'+
'<p><b>Xuất:</b> <code>System.out.println()</code> (xuống dòng), <code>System.out.print()</code> (không xuống dòng), <code>System.out.printf()</code> (định dạng).</p>'+
'<p><b>Nhập:</b> dùng lớp <code>Scanner</code> trong gói <code>java.util</code>.</p>'+
cd('import java.util.Scanner;\n\npublic class Nhap {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print("Nhap ten: ");\n        String ten = sc.nextLine();\n        System.out.print("Nhap tuoi: ");\n        int tuoi = sc.nextInt();\n        System.out.printf("Chao %s, %d tuoi%n", ten, tuoi);\n        sc.close();\n    }\n}')+
tb(['Phương thức','Đọc'],[['nextInt()','số nguyên int'],['nextDouble()','số thực double'],['next()','một từ (đến khoảng trắng)'],['nextLine()','cả dòng'],['hasNextInt()','kiểm tra giá trị tiếp theo có phải int không']])+
tip('<b>Lỗi hay gặp:</b> sau <code>nextInt()</code> mà gọi <code>nextLine()</code> thì nhận về chuỗi rỗng vì ký tự Enter còn sót lại. Cách xử lý: gọi thêm một <code>sc.nextLine()</code> để bỏ dòng thừa trước khi đọc chuỗi.'),

/* ===== CHƯƠNG 2 ===== */
'<p class="goal"><b>Mục tiêu:</b> điều khiển luồng chạy của chương trình bằng rẽ nhánh và vòng lặp; biết khi nào chọn if, switch, for, while, do-while.</p>'+
'<h3>2.1. Câu lệnh rẽ nhánh if</h3>'+
cd('int diem = 7;\nif (diem >= 8) {\n    System.out.println("Gioi");\n} else if (diem >= 5) {\n    System.out.println("Dat");\n} else {\n    System.out.println("Truot");\n}')+
'<p>Điều kiện trong <code>if</code> bắt buộc là biểu thức <code>boolean</code>. Các điều kiện được kết hợp bằng <code>&amp;&amp;</code> (và), <code>||</code> (hoặc), <code>!</code> (phủ định). Nên luôn dùng cặp ngoặc nhọn kể cả khi chỉ có một lệnh.</p>'+
'<h3>2.2. Câu lệnh switch</h3>'+
'<p><code>switch</code> chọn nhánh theo giá trị của một biến kiểu int, char, String hoặc enum. Mỗi nhánh thường kết thúc bằng <code>break</code>; nếu quên thì chương trình chạy tiếp sang nhánh kế (hiện tượng "rơi" nhánh).</p>'+
cd('int thu = 3;\nswitch (thu) {\n    case 2: System.out.println("Thu hai"); break;\n    case 3: System.out.println("Thu ba");  break;\n    case 7:\n    case 8: System.out.println("Cuoi tuan"); break;\n    default: System.out.println("Khac");\n}')+
'<p>Từ Java 14 có dạng biểu thức gọn hơn, không cần <code>break</code>:</p>'+
cd('String loai = switch (thu) {\n    case 7, 8 -> "Cuoi tuan";\n    default   -> "Ngay thuong";\n};')+
'<h3>2.3. Vòng lặp for</h3>'+
'<p>Dùng khi biết trước số lần lặp: <code>for (khởi tạo; điều kiện; cập nhật)</code>.</p>'+
cd('int tong = 0;\nfor (int i = 1; i <= 10; i++) {\n    tong += i;\n}\nSystem.out.println(tong); // 55')+
'<p><b>for-each</b> duyệt qua từng phần tử của mảng hoặc tập hợp:</p>'+
cd('int[] a = {3, 5, 8};\nfor (int x : a) System.out.println(x);')+
'<h3>2.4. Vòng lặp while và do-while</h3>'+
tb(['Vòng lặp','Kiểm tra điều kiện','Số lần chạy tối thiểu'],[['while','trước mỗi lần lặp','0 lần'],['do-while','sau mỗi lần lặp','1 lần']])+
cd('int n = 12345, dem = 0;\nwhile (n > 0) {      // đếm chữ số\n    n /= 10;\n    dem++;\n}\n\nint k;\ndo {                 // nhập đến khi hợp lệ\n    k = sc.nextInt();\n} while (k <= 0);')+
'<h3>2.5. break, continue và vòng lặp lồng</h3>'+
'<ul><li><code>break</code>: thoát hẳn khỏi vòng lặp (hoặc switch) hiện tại.</li><li><code>continue</code>: bỏ qua phần còn lại của lần lặp này, sang lần lặp kế.</li><li>Vòng lặp lồng nhau thường dùng để in bảng, ma trận.</li></ul>'+
cd('for (int i = 1; i <= 9; i++) {\n    for (int j = 1; j <= 9; j++) {\n        System.out.print(i * j + "\\t");\n    }\n    System.out.println();\n}')+
tip('<b>Lỗi hay gặp:</b> (1) viết <code>if (a = 5)</code> thay vì <code>==</code>; (2) quên <code>break</code> trong switch; (3) quên cập nhật biến điều kiện làm vòng lặp chạy vô hạn; (4) lặp sai biên (<code>&lt;</code> thay vì <code>&lt;=</code>).'),

/* ===== CHƯƠNG 3 ===== */
'<p class="goal"><b>Mục tiêu:</b> khai báo, duyệt và xử lý mảng một chiều, hai chiều; làm việc với chuỗi String và StringBuilder.</p>'+
'<h3>3.1. Mảng một chiều</h3>'+
'<p>Mảng là tập hợp cố định các phần tử <b>cùng kiểu</b>, đánh chỉ số từ <b>0</b>. Kích thước không thay đổi sau khi tạo.</p>'+
cd('int[] a = new int[5];          // 5 phần tử, mặc định 0\nint[] b = {4, 9, 1, 7};        // khởi tạo trực tiếp\na[0] = 10;\nSystem.out.println(b.length);  // 4: độ dài mảng\nfor (int i = 0; i < b.length; i++) System.out.println(b[i]);')+
tip('Truy cập chỉ số ngoài phạm vi <code>0 .. length-1</code> sẽ ném ngoại lệ <code>ArrayIndexOutOfBoundsException</code>.')+
'<h3>3.2. Mảng hai chiều</h3>'+
cd('int[][] m = {\n    {1, 2, 3},\n    {4, 5, 6}\n};\nSystem.out.println(m[1][2]);   // 6\nfor (int i = 0; i < m.length; i++)\n    for (int j = 0; j < m[i].length; j++)\n        System.out.print(m[i][j] + " ");')+
'<h3>3.3. Lớp tiện ích Arrays</h3>'+
tb(['Phương thức','Công dụng'],[['Arrays.toString(a)','chuyển mảng thành chuỗi để in'],['Arrays.sort(a)','sắp xếp tăng dần'],['Arrays.fill(a, v)','gán mọi phần tử bằng v'],['Arrays.copyOf(a, n)','sao chép sang mảng mới độ dài n'],['Arrays.equals(a, b)','so sánh nội dung hai mảng'],['Arrays.binarySearch(a, x)','tìm nhị phân (mảng đã sắp xếp)']])+
'<h3>3.4. Chuỗi String</h3>'+
'<p><code>String</code> là kiểu tham chiếu và <b>bất biến</b>: sau khi tạo không sửa được nội dung; các phương thức như <code>toUpperCase()</code> trả về một chuỗi mới.</p>'+
tb(['Phương thức','Công dụng','Ví dụ với s = "Hello"'],[['length()','độ dài','5'],['charAt(i)','ký tự tại vị trí i','s.charAt(1) cho \'e\''],['substring(a, b)','chuỗi con từ a đến b-1','s.substring(1, 3) cho "el"'],['indexOf(x)','vị trí xuất hiện đầu tiên, -1 nếu không có','s.indexOf("l") cho 2'],['toUpperCase() / toLowerCase()','đổi hoa, thường','"HELLO"'],['trim()','bỏ khoảng trắng hai đầu',''],['replace(a, b)','thay thế','s.replace("l", "L")'],['split(sep)','tách thành mảng chuỗi','"a,b".split(",")'],['equals(t)','so sánh nội dung','s.equals("Hello") cho true']])+
tip('<b>So sánh chuỗi:</b> dùng <code>equals()</code> (hoặc <code>equalsIgnoreCase()</code>), không dùng <code>==</code>. Toán tử <code>==</code> chỉ so sánh địa chỉ đối tượng, có thể cho kết quả sai với chuỗi tạo bằng <code>new</code>.')+
'<h3>3.5. StringBuilder</h3>'+
'<p>Vì String bất biến, mỗi lần nối chuỗi trong vòng lặp lại tạo đối tượng mới, tốn bộ nhớ. <code>StringBuilder</code> là chuỗi <b>có thể sửa trực tiếp</b>, nên dùng khi nối, chèn, đảo chuỗi nhiều lần.</p>'+
cd('StringBuilder sb = new StringBuilder();\nfor (int i = 1; i <= 5; i++) sb.append(i).append(" ");\nsb.insert(0, "So: ");\nSystem.out.println(sb.toString());           // So: 1 2 3 4 5\nSystem.out.println(new StringBuilder("abc").reverse()); // cba'),

/* ===== CHƯƠNG 4 ===== */
'<p class="goal"><b>Mục tiêu:</b> viết lớp và tạo đối tượng; vận dụng bốn tính chất hướng đối tượng: đóng gói, kế thừa, đa hình, trừu tượng.</p>'+
'<h3>4.1. Lớp và đối tượng</h3>'+
'<p><b>Lớp</b> (class) là khuôn mẫu mô tả một loại đối tượng gồm <b>thuộc tính</b> (dữ liệu) và <b>phương thức</b> (hành vi). <b>Đối tượng</b> là một thể hiện cụ thể của lớp, tạo bằng từ khóa <code>new</code>.</p>'+
cd('class SinhVien {\n    private String ten;\n    private double diem;\n\n    SinhVien(String ten, double diem) {   // constructor\n        this.ten = ten;\n        this.diem = diem;\n    }\n    String getTen() { return ten; }\n    void setDiem(double diem) { this.diem = diem; }\n    void hienThi() { System.out.println(ten + ": " + diem); }\n}\n\nSinhVien sv = new SinhVien("An", 8.5);\nsv.hienThi();')+
'<ul><li><b>Constructor</b>: có tên trùng tên lớp, không có kiểu trả về, tự chạy khi <code>new</code>. Nếu không viết, Java cung cấp constructor mặc định.</li><li><b><code>this</code></b>: tham chiếu đến đối tượng hiện tại, giúp phân biệt thuộc tính với tham số cùng tên.</li><li><b><code>static</code></b>: thành viên thuộc về lớp, dùng chung cho mọi đối tượng, gọi qua tên lớp.</li></ul>'+
'<h3>4.2. Tính đóng gói (encapsulation)</h3>'+
'<p>Che giấu dữ liệu bên trong lớp bằng <code>private</code>, chỉ cho truy cập qua phương thức <b>getter/setter</b>, nhờ đó có thể kiểm tra dữ liệu hợp lệ trước khi gán.</p>'+
tb(['Phạm vi truy cập','Trong lớp','Cùng package','Lớp con','Nơi khác'],[['private','có','không','không','không'],['(mặc định)','có','có','không','không'],['protected','có','có','có','không'],['public','có','có','có','có']])+
'<h3>4.3. Tính kế thừa (inheritance)</h3>'+
'<p>Lớp con dùng <code>extends</code> để thừa hưởng thuộc tính và phương thức của lớp cha, tránh viết lặp mã. Java chỉ cho phép <b>đơn kế thừa</b> giữa các lớp. Dùng <code>super</code> để gọi constructor hoặc phương thức của lớp cha.</p>'+
cd('class DongVat {\n    String ten;\n    DongVat(String ten) { this.ten = ten; }\n    void keu() { System.out.println("..."); }\n}\nclass Cho extends DongVat {\n    Cho(String ten) { super(ten); }\n    @Override\n    void keu() { System.out.println(ten + ": Gau gau"); }\n}')+
'<h3>4.4. Tính đa hình (polymorphism)</h3>'+
'<ul><li><b>Nạp chồng (overload)</b>: nhiều phương thức cùng tên trong một lớp nhưng khác tham số.</li><li><b>Ghi đè (override)</b>: lớp con viết lại phương thức của lớp cha với cùng chữ ký.</li></ul>'+
'<p>Một biến kiểu lớp cha có thể trỏ đến đối tượng lớp con, phương thức được gọi là phương thức của đối tượng thực tế lúc chạy:</p>'+
cd('DongVat d = new Cho("Lu");\nd.keu();    // Lu: Gau gau')+
'<h3>4.5. Tính trừu tượng: abstract và interface</h3>'+
tb(['','abstract class','interface'],[['Khai báo','<code>abstract class A</code>','<code>interface I</code>'],['Có phương thức chưa cài đặt','có (abstract), có thể lẫn phương thức đã cài','có (mặc định là abstract)'],['Có thuộc tính thường','có','không, chỉ có hằng'],['Kế thừa/cài đặt','extends, chỉ một lớp','implements, nhiều interface'],['Tạo đối tượng bằng new','không','không']])+
cd('abstract class Shape {\n    abstract double area();      // chưa cài đặt\n}\nclass HinhVuong extends Shape {\n    double a;\n    HinhVuong(double a) { this.a = a; }\n    double area() { return a * a; }\n}\ninterface Bay { void bay(); }\nclass Chim implements Bay {\n    public void bay() { System.out.println("Chim bay"); }\n}')+
tip('Mọi lớp trong Java đều kế thừa từ <code>Object</code>; nên ghi đè <code>toString()</code> để in đối tượng dễ đọc và <code>equals()</code> để so sánh nội dung.'),

/* ===== CHƯƠNG 5 ===== */
'<p class="goal"><b>Mục tiêu:</b> xử lý lỗi lúc chạy bằng ngoại lệ; sử dụng các cấu trúc dữ liệu có sẵn List, Set, Map của Java Collections Framework.</p>'+
'<h3>5.1. Ngoại lệ (exception)</h3>'+
'<p>Ngoại lệ là sự kiện bất thường xảy ra khi chương trình đang chạy (chia cho 0, mở file không tồn tại, truy cập ngoài mảng...). Nếu không xử lý, chương trình dừng đột ngột.</p>'+
tb(['Nhóm','Đặc điểm','Ví dụ'],[['Error','lỗi nghiêm trọng của hệ thống, thường không xử lý','OutOfMemoryError'],['Checked Exception','trình biên dịch bắt buộc xử lý hoặc khai báo throws','IOException, SQLException'],['Unchecked (RuntimeException)','không bắt buộc xử lý, thường do lỗi lập trình','ArithmeticException, NullPointerException, ArrayIndexOutOfBoundsException, NumberFormatException']])+
'<h3>5.2. try - catch - finally</h3>'+
cd('try {\n    int r = a / b;\n    System.out.println(r);\n} catch (ArithmeticException e) {\n    System.out.println("Loi: " + e.getMessage());\n} catch (Exception e) {      // nhánh tổng quát đặt sau cùng\n    System.out.println("Loi khac");\n} finally {\n    System.out.println("Luon chay");  // dọn dẹp tài nguyên\n}')+
'<ul><li>Có thể có nhiều khối <code>catch</code>; nhánh bắt ngoại lệ cụ thể đặt trước, tổng quát đặt sau.</li><li><code>finally</code> luôn được thực thi dù có lỗi hay không.</li><li><b>try-with-resources</b> tự đóng tài nguyên: <code>try (Scanner sc = new Scanner(System.in)) { ... }</code></li></ul>'+
'<h3>5.3. throw và throws, ngoại lệ tự định nghĩa</h3>'+
'<p><code>throw</code> dùng để chủ động ném một ngoại lệ; <code>throws</code> khai báo ở đầu phương thức rằng phương thức có thể ném ngoại lệ đó, nơi gọi phải xử lý.</p>'+
cd('class TuoiException extends Exception {\n    TuoiException(String msg) { super(msg); }\n}\n\nvoid datTuoi(int t) throws TuoiException {\n    if (t < 0) throw new TuoiException("Tuoi khong am");\n}')+
'<h3>5.4. Tập hợp (Collections Framework)</h3>'+
'<p>Khác với mảng có kích thước cố định, các tập hợp tự co giãn, đi kèm nhiều thao tác tiện lợi. Chúng chỉ chứa đối tượng nên dùng kiểu bao (<code>Integer</code>, <code>Double</code>...) và khai báo kiểu phần tử bằng <b>generics</b>: <code>ArrayList&lt;String&gt;</code>.</p>'+
tb(['Giao diện','Cài đặt thường dùng','Đặc điểm'],[['List','ArrayList, LinkedList','có thứ tự, cho phép trùng, truy cập theo chỉ số'],['Set','HashSet, LinkedHashSet, TreeSet','không chứa phần tử trùng; TreeSet tự sắp xếp'],['Map','HashMap, TreeMap','lưu cặp khóa - giá trị, khóa không trùng'],['Queue / Deque','LinkedList, ArrayDeque','hàng đợi, ngăn xếp']])+
cd('ArrayList<String> ds = new ArrayList<>();\nds.add("An"); ds.add("Binh"); ds.add("An");\nSystem.out.println(ds.size());      // 3\nds.remove("Binh");\nCollections.sort(ds);\n\nHashSet<Integer> s = new HashSet<>();\ns.add(1); s.add(1);\nSystem.out.println(s.size());       // 1: không trùng\n\nHashMap<String, Integer> diem = new HashMap<>();\ndiem.put("An", 9);\ndiem.put("Binh", 7);\nSystem.out.println(diem.get("An")); // 9\nfor (Map.Entry<String, Integer> e : diem.entrySet())\n    System.out.println(e.getKey() + " = " + e.getValue());')+
tb(['','ArrayList','LinkedList'],[['Truy cập theo chỉ số','nhanh','chậm'],['Thêm/xóa ở giữa','chậm','nhanh'],['Cấu trúc bên trong','mảng động','danh sách liên kết đôi']])+
tip('<b>Gợi ý chọn:</b> cần danh sách thông thường dùng ArrayList; cần loại trùng dùng HashSet; cần tra cứu theo khóa dùng HashMap.')
];

var EX=[
/* ===== Chương 1 ===== */
[
["In ra màn hình dòng chữ Xin chao Java", String.raw`public class Main {
    public static void main(String[] args) {
        System.out.println("Xin chao Java");
    }
}`],
["Khai báo biến lưu họ tên, tuổi, điểm trung bình của bạn rồi in ra màn hình", String.raw`String ten = "Tran Anh Vu";
int tuoi = 20;
double dtb = 8.5;
System.out.println("Ho ten: " + ten);
System.out.println("Tuoi: " + tuoi);
System.out.println("Diem TB: " + dtb);`],
["Nhập hai cạnh a, b của hình chữ nhật, tính và in chu vi, diện tích", String.raw`Scanner sc = new Scanner(System.in);
double a = sc.nextDouble(), b = sc.nextDouble();
System.out.println("Chu vi = " + 2 * (a + b));
System.out.println("Dien tich = " + a * b);`],
["Nhập số giây s, đổi ra giờ:phút:giây", String.raw`Scanner sc = new Scanner(System.in);
int s = sc.nextInt();
int h = s / 3600, m = s % 3600 / 60, g = s % 60;
System.out.printf("%d:%02d:%02d%n", h, m, g);`],
["Nhập số nguyên có đúng 3 chữ số, in ra tổng các chữ số", String.raw`int n = sc.nextInt();
int tong = n / 100 + n / 10 % 10 + n % 10;
System.out.println(tong);`],
["Hoán đổi giá trị hai biến nguyên a, b mà không dùng biến trung gian", String.raw`a = a + b;
b = a - b;   // b nhận giá trị cũ của a
a = a - b;   // a nhận giá trị cũ của b`],
["Giải phương trình bậc hai ax² + bx + c = 0 (xét đủ các trường hợp a = 0, delta âm, bằng 0, dương)", String.raw`double a = sc.nextDouble(), b = sc.nextDouble(), c = sc.nextDouble();
if (a == 0) {
    if (b == 0) System.out.println(c == 0 ? "Vo so nghiem" : "Vo nghiem");
    else System.out.println("x = " + (-c / b));
} else {
    double d = b * b - 4 * a * c;
    if (d < 0) System.out.println("Vo nghiem");
    else if (d == 0) System.out.println("Nghiem kep x = " + (-b / (2 * a)));
    else {
        double x1 = (-b + Math.sqrt(d)) / (2 * a);
        double x2 = (-b - Math.sqrt(d)) / (2 * a);
        System.out.println("x1 = " + x1 + ", x2 = " + x2);
    }
}`],
["Gửi tiết kiệm p đồng, lãi kép r %/năm, sau n năm được bao nhiêu? In kết quả 2 chữ số thập phân", String.raw`double p = sc.nextDouble(), r = sc.nextDouble();
int n = sc.nextInt();
double tong = p * Math.pow(1 + r / 100, n);
System.out.printf("Tong tien sau %d nam: %.2f%n", n, tong);`]
],
/* ===== Chương 2 ===== */
[
["Kiểm tra số nguyên n là chẵn hay lẻ", String.raw`System.out.println(n % 2 == 0 ? "Chan" : "Le");`],
["Tìm số lớn nhất trong ba số a, b, c", String.raw`int max = a;
if (b > max) max = b;
if (c > max) max = c;
System.out.println(max);`],
["Tính tổng các số từ 1 đến n", String.raw`int s = 0;
for (int i = 1; i <= n; i++) s += i;
System.out.println(s);`],
["In bảng cửu chương của số n", String.raw`for (int i = 1; i <= 10; i++)
    System.out.println(n + " x " + i + " = " + n * i);`],
["Kiểm tra n có phải số nguyên tố không", String.raw`boolean ok = n > 1;
for (int i = 2; i * i <= n; i++) {
    if (n % i == 0) { ok = false; break; }
}
System.out.println(ok ? "Nguyen to" : "Khong phai");`],
["Tính tiền điện bậc thang: 50 kWh đầu 1000đ, 50 kWh tiếp theo 1500đ, từ kWh thứ 101 trở đi 2000đ", String.raw`int kwh = sc.nextInt();
int tien;
if (kwh <= 50) tien = kwh * 1000;
else if (kwh <= 100) tien = 50 * 1000 + (kwh - 50) * 1500;
else tien = 50 * 1000 + 50 * 1500 + (kwh - 100) * 2000;
System.out.println(tien);`],
["In n số Fibonacci đầu tiên", String.raw`int a = 0, b = 1;
for (int i = 0; i < n; i++) {
    System.out.print(a + " ");
    int c = a + b;
    a = b;
    b = c;
}`],
["In tam giác cân bằng dấu * gồm n dòng", String.raw`for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n - i; j++) System.out.print(" ");
    for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
    System.out.println();
}`]
],
/* ===== Chương 3 ===== */
[
["Tìm phần tử lớn nhất của mảng a", String.raw`int max = a[0];
for (int x : a) if (x > max) max = x;`],
["Đếm số phần tử chẵn trong mảng a", String.raw`int d = 0;
for (int x : a) if (x % 2 == 0) d++;`],
["Kiểm tra chuỗi s có đối xứng (palindrome) không", String.raw`String r = new StringBuilder(s).reverse().toString();
boolean ok = s.equals(r);`],
["Đếm số nguyên âm (a, e, i, o, u) trong chuỗi s, không phân biệt hoa thường", String.raw`int d = 0;
for (char c : s.toLowerCase().toCharArray())
    if ("aeiou".indexOf(c) >= 0) d++;`],
["Sắp xếp mảng a tăng dần bằng thuật toán nổi bọt (bubble sort)", String.raw`for (int i = 0; i < a.length - 1; i++)
    for (int j = 0; j < a.length - 1 - i; j++)
        if (a[j] > a[j + 1]) {
            int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
        }`],
["Tìm phần tử lớn thứ hai (khác phần tử lớn nhất) của mảng a", String.raw`int max = Integer.MIN_VALUE, max2 = Integer.MIN_VALUE;
for (int x : a) {
    if (x > max) { max2 = max; max = x; }
    else if (x > max2 && x != max) max2 = x;
}`],
["Tính tổng đường chéo chính và đường chéo phụ của ma trận vuông m cấp n", String.raw`int chinh = 0, phu = 0;
for (int i = 0; i < n; i++) {
    chinh += m[i][i];
    phu += m[i][n - 1 - i];
}`],
["Chuẩn hóa họ tên: bỏ khoảng trắng thừa, viết hoa chữ cái đầu mỗi từ", String.raw`String[] t = s.trim().toLowerCase().split("\\s+");
StringBuilder sb = new StringBuilder();
for (String w : t) {
    sb.append(Character.toUpperCase(w.charAt(0)))
      .append(w.substring(1)).append(" ");
}
String kq = sb.toString().trim();`]
],
/* ===== Chương 4 ===== */
[
["Khai báo lớp SinhVien có thuộc tính ten, mssv và phương thức hienThi()", String.raw`class SinhVien {
    String ten, mssv;
    void hienThi() {
        System.out.println(ten + " - " + mssv);
    }
}
SinhVien sv = new SinhVien();
sv.ten = "An"; sv.mssv = "231A290117";
sv.hienThi();`],
["Khai báo lớp HinhChuNhat có chieuDai, chieuRong và phương thức tính chuVi(), dienTich()", String.raw`class HinhChuNhat {
    double dai, rong;
    HinhChuNhat(double dai, double rong) { this.dai = dai; this.rong = rong; }
    double chuVi()   { return 2 * (dai + rong); }
    double dienTich() { return dai * rong; }
}`],
["Đóng gói lớp TaiKhoan: soDu là private, có nap(), rut() kiểm tra số dư hợp lệ", String.raw`class TaiKhoan {
    private double soDu;
    void nap(double t) { if (t > 0) soDu += t; }
    boolean rut(double t) {
        if (t > 0 && t <= soDu) { soDu -= t; return true; }
        return false;
    }
    double getSoDu() { return soDu; }
}`],
["Dùng biến static đếm số đối tượng SanPham đã được tạo", String.raw`class SanPham {
    static int dem = 0;
    SanPham() { dem++; }
}
new SanPham(); new SanPham();
System.out.println(SanPham.dem);   // 2`],
["Lớp HinhTron kế thừa lớp Hinh và ghi đè phương thức dienTich()", String.raw`class Hinh {
    double dienTich() { return 0; }
}
class HinhTron extends Hinh {
    double r;
    HinhTron(double r) { this.r = r; }
    @Override
    double dienTich() { return Math.PI * r * r; }
}`],
["Lớp Cho kế thừa lớp DongVat, ghi đè keu() và dùng super để gọi lại phương thức của lớp cha", String.raw`class DongVat {
    void keu() { System.out.println("..."); }
}
class Cho extends DongVat {
    @Override
    void keu() {
        super.keu();
        System.out.println("Gau gau");
    }
}`],
["Đa hình: lớp trừu tượng Shape, các lớp HinhVuong, HinhTron; tính tổng diện tích của mảng Shape[]", String.raw`abstract class Shape { abstract double area(); }
class HinhVuong extends Shape {
    double a;
    HinhVuong(double a) { this.a = a; }
    double area() { return a * a; }
}
class HinhTron extends Shape {
    double r;
    HinhTron(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
}
Shape[] ds = { new HinhVuong(2), new HinhTron(1) };
double tong = 0;
for (Shape s : ds) tong += s.area();`],
["Interface Luong có phương thức tinhLuong(); cài đặt cho NhanVienChinhThuc và NhanVienThoiVu", String.raw`interface Luong { double tinhLuong(); }
class NhanVienChinhThuc implements Luong {
    double luongCB;
    NhanVienChinhThuc(double l) { luongCB = l; }
    public double tinhLuong() { return luongCB * 1.2; }
}
class NhanVienThoiVu implements Luong {
    int gio; double donGia;
    NhanVienThoiVu(int g, double d) { gio = g; donGia = d; }
    public double tinhLuong() { return gio * donGia; }
}`]
],
/* ===== Chương 5 ===== */
[
["Bắt lỗi khi chia một số nguyên cho 0", String.raw`try {
    int r = a / b;
    System.out.println(r);
} catch (ArithmeticException e) {
    System.out.println("Loi chia 0");
}`],
["Dùng ArrayList: thêm 3 tên, duyệt in ra, rồi xóa phần tử đầu", String.raw`ArrayList<String> ds = new ArrayList<>();
ds.add("An"); ds.add("Binh"); ds.add("Chi");
for (String x : ds) System.out.println(x);
ds.remove(0);`],
["Chuyển chuỗi s thành số nguyên; nếu không hợp lệ thì in thông báo lỗi (NumberFormatException)", String.raw`try {
    int n = Integer.parseInt(s);
    System.out.println(n);
} catch (NumberFormatException e) {
    System.out.println("Khong phai so: " + s);
}`],
["Loại các phần tử trùng trong mảng a bằng HashSet", String.raw`HashSet<Integer> s = new HashSet<>();
for (int x : a) s.add(x);
System.out.println(s);   // chỉ còn các giá trị khác nhau`],
["Đếm số lần xuất hiện của mỗi từ trong mảng words bằng HashMap", String.raw`HashMap<String, Integer> m = new HashMap<>();
for (String w : words)
    m.put(w, m.getOrDefault(w, 0) + 1);
for (Map.Entry<String, Integer> e : m.entrySet())
    System.out.println(e.getKey() + ": " + e.getValue());`],
["Tự định nghĩa ngoại lệ TuoiException và ném ra khi tuổi âm", String.raw`class TuoiException extends Exception {
    TuoiException(String m) { super(m); }
}
void kiemTra(int t) throws TuoiException {
    if (t < 0) throw new TuoiException("Tuoi khong duoc am");
}`],
["Quản lý danh sách sinh viên bằng ArrayList<SinhVien>: thêm, tìm theo mã, xóa theo mã", String.raw`ArrayList<SinhVien> ds = new ArrayList<>();
ds.add(new SinhVien("01", "An"));
// tìm
for (SinhVien sv : ds)
    if (sv.mssv.equals("01")) System.out.println(sv.ten);
// xóa
ds.removeIf(sv -> sv.mssv.equals("01"));`],
["Cho mảng a và số target, tìm chỉ số hai phần tử có tổng bằng target (dùng HashMap, duyệt 1 lần)", String.raw`static int[] twoSum(int[] a, int target) {
    HashMap<Integer, Integer> m = new HashMap<>();
    for (int i = 0; i < a.length; i++) {
        Integer j = m.get(target - a[i]);
        if (j != null) return new int[]{j, i};
        m.put(a[i], i);
    }
    return null;
}`]
]
];
var SEED=[
{id:'d1',title:'Tổng hai số',level:'Dễ',desc:'Viết hàm solve(a, b) trả về tổng a + b.',sig:'static int solve(int a, int b)',tests:[{a:[1,2],e:3},{a:[0,0],e:0},{a:[-1,1],e:0},{a:[5,7],e:12},{a:[100,200],e:300}],sol:'static int solve(int a, int b) { return a + b; }'},
{id:'d2',title:'Số chẵn',level:'Dễ',desc:'solve(n) trả về true nếu n là số chẵn, ngược lại false.',sig:'static boolean solve(int n)',tests:[{a:[2],e:true},{a:[3],e:false},{a:[0],e:true},{a:[-4],e:true},{a:[7],e:false}],sol:'static boolean solve(int n) { return n % 2 == 0; }'},
{id:'d3',title:'Phần tử lớn nhất của mảng',level:'Dễ',desc:'solve(a) trả về phần tử lớn nhất của mảng a (mảng có ít nhất 1 phần tử).',sig:'static int solve(int[] a)',tests:[{a:[[3,9,2]],e:9},{a:[[5]],e:5},{a:[[-4,-1,-7]],e:-1},{a:[[1,2,3,4,5]],e:5},{a:[[10,10,3]],e:10}],sol:'static int solve(int[] a) {\n    int max = a[0];\n    for (int x : a) if (x > max) max = x;\n    return max;\n}'},
{id:'tb1',title:'Tổng từ 1 đến n',level:'Trung bình',desc:'solve(n) trả về tổng 1 + 2 + ... + n (n >= 0).',sig:'static int solve(int n)',tests:[{a:[1],e:1},{a:[5],e:15},{a:[10],e:55},{a:[100],e:5050},{a:[0],e:0}],sol:'static int solve(int n) {\n    int s = 0;\n    for (int i = 1; i <= n; i++) s += i;\n    return s;\n}'},
{id:'tb2',title:'Đảo chuỗi',level:'Trung bình',desc:'solve(s) trả về chuỗi s viết theo thứ tự đảo ngược.',sig:'static String solve(String s)',tests:[{a:['abc'],e:'cba'},{a:[''],e:''},{a:['a'],e:'a'},{a:['hello'],e:'olleh'},{a:['12345'],e:'54321'}],sol:'static String solve(String s) {\n    return new StringBuilder(s).reverse().toString();\n}'},
{id:'tb3',title:'Đếm nguyên âm',level:'Trung bình',desc:'solve(s) trả về số nguyên âm (a, e, i, o, u, không phân biệt hoa thường) trong chuỗi s.',sig:'static int solve(String s)',tests:[{a:['hello'],e:2},{a:[''],e:0},{a:['AEIOU'],e:5},{a:['xyz'],e:0},{a:['Java Programming'],e:5}],sol:'static int solve(String s) {\n    int d = 0;\n    for (char c : s.toLowerCase().toCharArray())\n        if ("aeiou".indexOf(c) >= 0) d++;\n    return d;\n}'},
{id:'k1',title:'Số nguyên tố',level:'Khó',desc:'solve(n) trả về true nếu n là số nguyên tố.',sig:'static boolean solve(int n)',tests:[{a:[2],e:true},{a:[1],e:false},{a:[9],e:false},{a:[17],e:true},{a:[100],e:false}],sol:'static boolean solve(int n) {\n    if (n < 2) return false;\n    for (int i = 2; i * i <= n; i++)\n        if (n % i == 0) return false;\n    return true;\n}'},
{id:'k2',title:'Fibonacci thứ n',level:'Khó',desc:'solve(n) trả về số Fibonacci thứ n (F0 = 0, F1 = 1).',sig:'static long solve(int n)',tests:[{a:[0],e:0},{a:[1],e:1},{a:[2],e:1},{a:[10],e:55},{a:[20],e:6765}],sol:'static long solve(int n) {\n    long a = 0, b = 1;\n    for (int i = 0; i < n; i++) { long c = a + b; a = b; b = c; }\n    return a;\n}'},
{id:'k3',title:'Ước chung lớn nhất',level:'Khó',desc:'solve(a, b) trả về ước chung lớn nhất của hai số nguyên không âm a, b.',sig:'static int solve(int a, int b)',tests:[{a:[12,18],e:6},{a:[7,13],e:1},{a:[100,25],e:25},{a:[0,5],e:5},{a:[48,36],e:12}],sol:'static int solve(int a, int b) {\n    while (b != 0) { int t = a % b; a = b; b = t; }\n    return a;\n}'}];

var CT=['Cú pháp cơ bản và kiểu dữ liệu','Cấu trúc điều khiển','Mảng và chuỗi','Lập trình hướng đối tượng','Ngoại lệ và tập hợp'];
var CHAPTERS=CT.map(function(t,i){return {t:t,th:THEORY[i],ex:EX[i]}});
