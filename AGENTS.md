# Quy ước dự án: Thư viện câu lạc bộ đọc sách

## Lệnh
- `npm test` — chạy bộ test hợp đồng (`test/contract.test.js`, 18 ca).
- `node scripts/try.js books` — thử lệnh xem danh sách sách trên bản sao của `data/` (hôm nay mặc định `2026-12-18`).
- `node scripts/try.js borrow S03 BD05 + books` — thử chuỗi lệnh nối bằng `+` trên cùng một bản sao dữ liệu.
- `node scripts/try.js return PM004` — thử lệnh trả sách.
- `node scripts/try.js overdue` — thử lệnh xem phiếu quá hạn.
- `node scripts/try.js search mang` — thử lệnh tìm sách theo từ khóa không dấu.
- `node src/app.js <lệnh> [tham số]` — cú pháp chạy trực tiếp ứng dụng (dùng cho hợp đồng và test).

## Cấu trúc thư mục
- `src/app.js` — điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và khối `USAGE`.
- `src/store.js` — đọc/ghi JSON qua `readData(name)`, `writeData(name, data)` (tôn trọng biến `APP_DATA`).
- `src/dates.js` — xử lý ngày UTC: `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`.
- `data/` — dữ liệu thật (`data/books.json`, `data/readers.json`, `data/loans.json`), không sửa khi thử nghiệm.
- `docs/contract.md` — hợp đồng cố định cho 4 lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js` — chạy thử app trên bản sao tạm của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js` — bộ test hợp đồng gốc của giảng viên.

## Quy ước code
- Dùng Node.js 18+ thuần, CommonJS (`require` / `module.exports`), không cài thêm gói npm ngoài thư viện chuẩn.
- Mọi thao tác đọc/ghi dữ liệu đều phải đi qua `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại luôn lấy từ `today()` trong `src/dates.js`; lưu ngày dạng `YYYY-MM-DD`, in ra người đọc bằng `formatDate` (`dd/mm/yyyy`).
- Mã sách, mã bạn đọc, mã phiếu đầu vào bỏ khoảng trắng hai đầu và không phân biệt hoa thường; câu thành công in mã viết hoa theo dữ liệu, câu lỗi `Không có ...` in đúng chữ người dùng gõ (đã trim).
- Thành công: in qua `console.log` (`lines`), mã thoát `0`. Lỗi người dùng: in đúng 1 dòng qua `console.error` (`errors`), không in `stdout`, mã thoát `1`, giữ nguyên dữ liệu.
- Câu in ra, thứ tự kiểm lỗi và mã thoát phải khớp từng chữ với `docs/contract.md` và spec đã duyệt.

## Không được làm
- Không sửa tay các tệp dữ liệu thật trong `data/`; luôn dùng `node scripts/try.js ...` để chạy thử lệnh ghi.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js` hay `package.json`.
- Không cài gói npm (`npm install`) hay tạo thư mục `node_modules/`.
- Không tự chạy `git add`, `git commit`, `git push` hoặc sửa tệp ngoài phạm vi task được giao.
