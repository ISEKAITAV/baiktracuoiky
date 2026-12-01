BÀI TẬP 25 - 26 - 27  |  TRẦN ANH VŨ - 231A290117
=====================================================

CẤU TRÚC THƯ MỤC
  trangchu.html        Trang chủ cá nhân (họ tên, ảnh, MSSV, menu bài 25/26/27)
  style.css            Giao diện dùng chung cho mọi trang
  avatar.jpg           (CẦN TỰ THÊM) ảnh của bạn, đặt cùng thư mục với trangchu.html
  bt25/                Kết quả trắc nghiệm chương 3, 4 (index.html + 2 ảnh)
  bt27/                Website dạy học Java
      index.html       Trang chủ + giới thiệu + menu các chương
      chuong.html      Lý thuyết và bài tập 4 mức (mở bằng chuong.html?c=1..5)
      thuchanh.html    Thực hành: phân quyền GV/SV, Kiểm tra, Thi, chấm điểm
      thuchanh.js      Logic phần thực hành
      javarun.js       Bộ chấm bài Java chạy ngay trong trình duyệt
      data.js          Nội dung 5 chương, 40 bài tập, 9 bài thực hành mẫu

CÁCH CHẠY
  Mở trangchu.html bằng trình duyệt, hoặc đưa cả thư mục lên GitHub Pages.
  Bài tập 26 là liên kết ngoài (GitHub Pages của bạn), không nằm trong thư mục này.

GIÁO VIÊN
  Mật khẩu mặc định: giaovien123  (đổi ở dòng đầu file bt27/thuchanh.js, biến GV_PASS)
  Cửa sổ "Chấm điểm trực tiếp" gồm 3 bước:
  1. Nhập bài tập: tiêu đề, mức, đề bài, chữ ký hàm Java, chọn bài thuộc phần Kiểm tra và/hoặc Thi,
     nhập bộ test trong bảng (cột đầu vào, cột đầu ra, nút "+ Thêm bộ test"; thông thường 5 bộ,
     mỗi bộ đúng 2 điểm). Có thể nhập lời giải mẫu để hệ thống kiểm tra bộ test trước khi lưu.
        Ví dụ:  đầu vào  1, 2   đầu ra  3          đầu vào  [3,9,2]   đầu ra  9
                đầu vào  "abc"  đầu ra  "cba"      (hàm chỉ có tham số chuỗi: gõ abc không cần nháy kép)
  2. Danh sách bài tập (lưu trong LocalStorage): tick bài vào đề Kiểm tra, đề Thi.
  3. Giao đề: nhấn "Giao đề"; sinh viên làm bài sẽ thấy đúng đề đã giao
     (Kiểm tra cần >= 1 bài, Thi cần >= 2 bài).
  Tab "Bảng điểm": xem, xuất CSV, nhập "Mã kết quả" do sinh viên gửi.

SINH VIÊN
  Nhập họ tên, mã SV, chọn Kiểm tra (1 bài) hoặc Thi (2-3 bài), viết hàm Java theo đề,
  nhấn "Nộp bài" để có điểm. Mỗi bộ test đúng được 10/số bộ test điểm (5 bộ: 2 điểm/bộ).
  Phần Thi: điểm = trung bình các bài đã chọn.

LƯU Ý QUAN TRỌNG
  1. Dữ liệu lưu bằng LocalStorage nên nằm trong trình duyệt của từng máy. Điểm sinh viên
     làm trên máy của họ không tự xuất hiện trên máy giáo viên: sinh viên gửi "Mã kết quả",
     giáo viên dán vào tab Bảng điểm.
  2. Bộ chấm Java là trình thông dịch viết bằng JavaScript, hỗ trợ một phần ngôn ngữ:
     - Dùng được: phương thức static, kiểu cơ bản, String, StringBuilder, mảng 1-2 chiều,
       Math, Integer/Long/Double/Character, Arrays, Collections, ArrayList, HashMap,
       HashSet, if/switch/for/while/do-while, try-catch-finally, ngoại lệ chuẩn.
     - Chưa hỗ trợ: lớp tự định nghĩa có đối tượng, lambda/stream, Scanner, generic method.
     - Đệ quy tối đa khoảng 700 tầng; chương trình chạy quá lâu sẽ bị dừng (chống vòng lặp vô hạn).
     - So sánh chuỗi bằng == được coi là so sánh nội dung (khác Java thật).
  3. Mật khẩu giáo viên nằm trong file JavaScript nên chỉ mang tính phân quyền hình thức.
