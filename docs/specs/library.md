# Spec: Quản lý thư viện câu lạc bộ đọc sách

Người duyệt: Tô Tuấn · Trạng thái: đã duyệt

## User story
Là chị Ngọc (phụ trách thư viện câu lạc bộ Đọc sách), mình muốn quản lý mượn trả sách, theo dõi phiếu quá hạn theo đúng quy định của câu lạc bộ và tra cứu nhanh sách theo từ khóa tên hoặc tác giả không cần gõ dấu, để trả lời ngay bạn đọc còn hay hết bản mà không phải dò sổ tay từng dòng.

## Các cách đã cân nhắc
- Cách 1 (đã chọn): Thêm lệnh `search <từ khóa>` tìm chuỗi con không dấu, không phân biệt hoa thường trong tên sách và tên tác giả, in đúng định dạng của lệnh `books` (kèm `còn <còn>/<tổng>`), giữ nguyên thứ tự trong `books.json`. Đơn giản, khớp thói quen gõ một chữ của chị Ngọc và tận dụng chung logic tính số bản còn.
- Cách 2 (không chọn): Thêm cờ lọc `--author` / `--title` cho lệnh `books`. Dài hơn khi gõ hàng ngày và dễ nhầm cú pháp khi bạn đọc hỏi chung chủ đề hoặc tên thầy.
- Cách 3 (không chọn): Xây chỉ mục tìm kiếm mờ và xếp hạng độ khớp. Thừa phức tạp vì thư viện chỉ có vài chục đầu sách.

## Tiêu chí chấp nhận

### Lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`)
1. Xem danh sách sách: `node scripts/try.js books` → in đủ 8 đầu sách theo thứ tự dữ liệu gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (bạn đọc có phiếu hạn đúng hôm nay vẫn chưa quá hạn): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách bằng mã viết thường và cập nhật số bản còn: `node scripts/try.js borrow s03 bd05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Mượn sách không tồn tại (in lại đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu): `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
6. Mượn sách với bạn đọc không tồn tại: `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09` → mã thoát 1.
7. Mượn sách khi bạn đọc có phiếu quá hạn (kiểm trước lỗi sách hết bản theo đúng thứ tự hợp đồng): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Mượn sách khi bạn đọc đang giữ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Mượn sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
10. Mượn sách bị lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
11. Trả sách đúng hạn (chấp nhận mã phiếu viết thường): `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
12. Trả sách trễ hạn kèm số ngày trễ: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
13. Trả sách thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
14. Trả phiếu không tồn tại: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
15. Trả phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
16. Xem danh sách phiếu quá hạn sắp theo hạn sớm trước (cùng hạn theo mã phiếu): `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
17. Xem phiếu quá hạn khi đã trả hết các phiếu trễ: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.

### Lệnh mới (`search`) và cách dùng chung
18. Tìm sách theo từ khóa chủ đề trong tên sách (không dấu, chữ thường): `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
19. Tìm sách theo tên tác giả (không dấu, chữ thường): `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
20. Tìm sách nhiều từ không dấu, trả nhiều kết quả theo thứ tự dữ liệu kèm trạng thái còn/hết bản: `node scripts/try.js search "du lieu"` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
21. Tìm sách có chữ đ khi gõ chữ d không dấu: `node scripts/try.js search do` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.
22. Tìm sách không có đầu sách nào khớp: `node scripts/try.js search python` → `Không tìm thấy sách khớp "python"` → mã thoát 0.
23. Tìm sách thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
24. Gõ lệnh không có trong chương trình (in khối cách dùng gồm cả lệnh mới): `node scripts/try.js delete-all` → `Cách dùng:` → mã thoát 1.

## Ngoài phạm vi
- Không có lệnh thêm, sửa hoặc xóa sách và bạn đọc (chị Ngọc tự cập nhật trực tiếp tệp JSON khi cần).
- Không phân trang, không sắp xếp tùy chỉnh hay tìm kiếm mờ (fuzzy search) cho kết quả của lệnh `search`.
- Không tìm theo mã sách riêng hay xem lịch sử mượn trả theo từng bạn đọc.
- Không xây giao diện web/đồ họa và không xuất báo cáo Excel/CSV.
