# Plan: Quản lý thư viện câu lạc bộ đọc sách

**Spec:** `docs/specs/library.md`

### Task 1: Hàm dùng chung và lệnh books
**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`
- Produces: `normalizeCode`, `availableCopies`, `formatBookLine` trong `src/helpers.js`; lệnh `books` trong `src/app.js`

**Steps:**
1. Tạo `src/helpers.js` với `normalizeCode(raw)` (trim, đổi chữ hoa), `availableCopies(book, loans)` (`copies` trừ số phiếu `return_date === null` của sách đó), và `formatBookLine(book, loans)` trả `<mã> | <tên> | <tác giả> | còn <còn>/<tổng>`.
2. Sửa `src/app.js` để nhận lệnh `books`, đọc `books` và `loans` qua `readData`, trả `{ code: 0, lines }` theo thứ tự trong `books.json`; các lệnh khác hoặc không gõ lệnh giữ nguyên trả `{ code: 1, errors: USAGE }`.
3. Chạy lệnh kiểm (phủ tiêu chí 1 và 24 của spec):
- Run: `node scripts/try.js books`
  Expected: In 8 dòng sách, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng 2 `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`
- Run: `node scripts/try.js delete-all`
  Expected: Dòng đầu `Cách dùng:`, `mã thoát 1`
- Run: `npm test`
  Expected: `3` ca pass (`books` và 2 ca in cách dùng)
4. Dừng lại để người duyệt kiểm tra `git diff` và `git status --short`.

### Task 2: Lệnh borrow cơ bản và kiểm tra mã
**Files:**
- Create: `src/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`); `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`
- Produces: `nextLoanCode`, `handleBorrow` trong `src/borrow.js`

**Steps:**
1. Tạo `src/borrow.js` với `nextLoanCode(loans)` lấy số lớn nhất của mã `PM###` cộng 1, đệm đủ 3 chữ số.
2. Viết `handleBorrow(args)` kiểm tra thứ tự lỗi 1–3 theo `docs/contract.md`: thiếu mã sách/bạn đọc → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`; không có sách → `Không có sách <mã gõ đã trim>`; không có bạn đọc → `Không có bạn đọc <mã gõ đã trim>`.
3. Nếu hợp lệ: tạo phiếu mới (`borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`), ghi bằng `writeData('loans', loans)`, trả `Đã tạo phiếu <mã>: <mã sách> cho <mã bạn đọc>, hạn trả <dd/mm/yyyy>`, mã thoát `0`.
4. Nối lệnh `borrow` vào `src/app.js`.
5. Chạy lệnh kiểm (phủ tiêu chí 2, 3, 4, 5, 6 của spec):
- Run: `node scripts/try.js borrow S03 BD05`
  Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `mã thoát 0`
- Run: `node scripts/try.js borrow s03 bd05 + books`
  Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`
- Run: `node scripts/try.js borrow S01`
  Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, `mã thoát 1`
- Run: `node scripts/try.js borrow s99 BD01`
  Expected: `Không có sách s99`, `mã thoát 1`
- Run: `node scripts/try.js borrow S01 BD09`
  Expected: `Không có bạn đọc BD09`, `mã thoát 1`
6. Dừng lại để người duyệt kiểm tra `git diff` và `git status --short`.

### Task 3: Ba quy định chặn mượn sách
**Files:**
- Modify: `src/borrow.js`

**Interfaces:**
- Consumes: Task 1 (`availableCopies`), Task 2 (`handleBorrow`); `today` từ `src/dates.js`
- Produces: `validateBorrowRules` trong `src/borrow.js`

**Steps:**
1. Thêm `validateBorrowRules(book, reader, loans, currentDate)` trong `src/borrow.js` kiểm tra đúng thứ tự lỗi 4–6 của `docs/contract.md`:
   - Lỗi 4: bạn đọc có phiếu chưa trả với `due_date < currentDate` (hạn đúng `currentDate` không tính quá hạn) → `<mã bạn đọc> có sách quá hạn, cần trả trước khi mượn`.
   - Lỗi 5: bạn đọc có từ 3 phiếu chưa trả trở lên → `<mã bạn đọc> đang mượn 3 cuốn, không mượn thêm được`.
   - Lỗi 6: `availableCopies(book, loans) <= 0` → `Sách <mã sách> đã hết bản`.
2. Gọi `validateBorrowRules` trong `handleBorrow` trước khi gọi `writeData`, trả `{ code: 1, errors: [msg] }` nếu vi phạm để dữ liệu giữ nguyên.
3. Chạy lệnh kiểm (phủ tiêu chí 7, 8, 9, 10 của spec):
- Run: `node scripts/try.js borrow S02 BD04`
  Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`
- Run: `node scripts/try.js borrow S03 BD03`
  Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05`
  Expected: `Sách S02 đã hết bản`, `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05 + books`
  Expected: `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `mã thoát 0`
- Run: `npm test`
  Expected: `12` ca pass (`books`, nhóm `borrow` và 2 ca in cách dùng)
4. Dừng lại để người duyệt kiểm tra `git diff` và `git status --short`.

### Task 4: Lệnh return trả sách và tính ngày trễ
**Files:**
- Create: `src/returns.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`); `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleReturn` trong `src/returns.js`

**Steps:**
1. Tạo `src/returns.js` với `handleReturn(args)` kiểm tra thứ tự lỗi 1–3:
   - Thiếu mã phiếu → `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát `1`.
   - Không có phiếu → `Không có phiếu <mã gõ đã trim>`, mã thoát `1`.
   - Phiếu đã có `return_date` → `Phiếu <mã phiếu> đã trả ngày <dd/mm/yyyy>`, mã thoát `1`.
2. Nếu hợp lệ: gán `return_date = today()`, lưu bằng `writeData('loans', loans)`. Tính `late = daysBetween(loan.due_date, currentDate)`; nếu `late > 0` thêm ` (trễ <late> ngày)` vào cuối câu `Đã trả phiếu <mã phiếu>: <mã sách> của <mã bạn đọc>`.
3. Nối lệnh `return` vào `src/app.js`.
4. Chạy lệnh kiểm (phủ tiêu chí 11, 12, 13, 14, 15 của spec):
- Run: `node scripts/try.js return pm004`
  Expected: `Đã trả phiếu PM004: S03 của BD03`, `mã thoát 0`
- Run: `node scripts/try.js return PM003`
  Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `mã thoát 0`
- Run: `node scripts/try.js return`
  Expected: `Cách dùng: node src/app.js return <mã phiếu>`, `mã thoát 1`
- Run: `node scripts/try.js return PM999`
  Expected: `Không có phiếu PM999`, `mã thoát 1`
- Run: `node scripts/try.js return PM001`
  Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, `mã thoát 1`
- Run: `npm test`
  Expected: `16` ca pass
5. Dừng lại để người duyệt kiểm tra `git diff` và `git status --short`.

### Task 5: Lệnh overdue liệt kê phiếu quá hạn
**Files:**
- Create: `src/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleOverdue` trong `src/overdue.js`

**Steps:**
1. Tạo `src/overdue.js` với `handleOverdue()` lọc các phiếu `return_date === null` và `due_date < today()`, sắp xếp tăng dần theo `due_date` rồi tăng dần theo `code`.
2. Nếu không có phiếu quá hạn, trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`; ngược lại định dạng từng dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`.
3. Nối lệnh `overdue` vào `src/app.js`.
4. Chạy lệnh kiểm (phủ tiêu chí 16 và 17 của spec):
- Run: `node scripts/try.js overdue`
  Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
  Expected: `Không có phiếu quá hạn`, `mã thoát 0`
- Run: `npm test`
  Expected: `18` ca pass (`0` fail)
5. Dừng lại để người duyệt kiểm tra `git diff` và `git status --short`.

### Task 6: Lệnh search tìm sách theo từ khóa không dấu
**Files:**
- Create: `src/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`formatBookLine`); `readData` từ `src/store.js`
- Produces: `unaccent`, `handleSearch` trong `src/search.js`; lệnh `search` và dòng hướng dẫn trong `USAGE` của `src/app.js`

**Steps:**
1. Tạo `src/search.js` với `unaccent(text)` chuẩn hóa NFD, xóa dấu tổ hợp, đổi `đ`/`Đ` thành `d` và chuyển chữ thường.
2. Viết `handleSearch(args)`: ghép `args.join(' ').trim()`, nếu rỗng trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`; ngược lại lọc `books` (giữ nguyên thứ tự) khớp chuỗi con không dấu trong `name` hoặc `author`. Không có kết quả trả `Không tìm thấy sách khớp "<từ khóa>"` mã `0`; có kết quả in bằng `formatBookLine`.
3. Nối lệnh `search` vào `src/app.js` và thêm dòng `  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả` vào `USAGE`.
4. Thêm lệnh `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
5. Chạy lệnh kiểm (phủ tiêu chí 18, 19, 20, 21, 22, 23 của spec):
- Run: `node scripts/try.js search mang`
  Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `mã thoát 0`
- Run: `node scripts/try.js search hung`
  Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `mã thoát 0`
- Run: `node scripts/try.js search "du lieu"`
  Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `mã thoát 0`
- Run: `node scripts/try.js search do`
  Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `mã thoát 0`
- Run: `node scripts/try.js search python`
  Expected: `Không tìm thấy sách khớp "python"`, `mã thoát 0`
- Run: `node scripts/try.js search`
  Expected: `Cách dùng: node src/app.js search <từ khóa>`, `mã thoát 1`
- Run: `npm test`
  Expected: `18` ca pass (`0` fail)
6. Dừng lại để người duyệt kiểm tra `git diff` và `git status --short`.
