# Plan: Chương trình quản lý thư viện sách

**Spec:** `docs/specs/library.md`

### Task 1: Bộ trợ giúp dữ liệu và lệnh books

**Files:**
- Create: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `USAGE` (`src/app.js`)
- Produces: `normalizeCode`, `availableCopies`, `formatBookLine`, `listBooks` (`src/library.js`)

**Các bước:**
1. Tạo `src/library.js` với các hàm CommonJS dùng chung:
   - `normalizeCode(value)`: trả về `String(value || '').trim().toUpperCase()`.
   - `availableCopies(book, loans)`: lấy `book.copies` trừ số phiếu trong `loans` có `loan.book === book.code` và `loan.return_date === null`.
   - `formatBookLine(book, loans)`: trả về chuỗi `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`.
   - `listBooks()`: đọc `books` và `loans` qua `readData`, trả về `{ code: 0, lines: books.map(b => formatBookLine(b, loans)) }`.
2. Cập nhật `run(params)` trong `src/app.js`: tách lệnh đầu tiên `params[0]`; nếu là `books` thì gọi `listBooks()`, các lệnh khác giữ nguyên trả `{ code: 1, errors: USAGE }`.
3. Chạy lệnh kiểm (phủ tiêu chí 1 và 18 của spec):
   - Run: `node scripts/try.js books`
     Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` và `mã thoát 0`
   - Run: `node scripts/try.js delete-all`
     Expected: `Cách dùng:` và `mã thoát 1`
   - Run: `npm test`
     Expected: `# pass 3` và `# fail 15`
4. Dừng lại báo kết quả để người làm đọc diff.

### Task 2: Tạo phiếu mượn cơ bản cho lệnh borrow

**Files:**
- Create: `src/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`), `readData`, `writeData` (`src/store.js`), `today`, `addDays`, `formatDate` (`src/dates.js`)
- Produces: `nextLoanCode`, `borrowBook` (`src/borrow.js`)

**Các bước:**
1. Tạo `src/borrow.js` với các hàm:
   - `nextLoanCode(loans)`: tìm số lớn nhất trong mã phiếu `PMxxx`, cộng 1 và đệm đủ 3 chữ số (`PM009` → `PM010`; rỗng → `PM001`).
   - `borrowBook(args)`:
     - Kiểm tra bước 1 (thiếu tham số): lấy `rawBook = String(args[0] || '').trim()` và `rawReader = String(args[1] || '').trim()`; nếu rỗng trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
     - Đọc `books`, `readers`, `loans` bằng `readData`.
     - Kiểm tra bước 2: tìm sách khớp `normalizeCode(rawBook)`; không thấy trả `{ code: 1, errors: ['Không có sách ' + rawBook] }`.
     - Kiểm tra bước 3: tìm bạn đọc khớp `normalizeCode(rawReader)`; không thấy trả `{ code: 1, errors: ['Không có bạn đọc ' + rawReader] }`.
     - Tạo phiếu mới với `code: nextLoanCode(loans)`, `book: book.code`, `reader: reader.code`, `borrow_date: today()`, `due_date: addDays(borrowDate, 14)`, `return_date: null`, ghi qua `writeData('loans', loans)`, trả `{ code: 0, lines: ['Đã tạo phiếu ' + code + ': ' + book.code + ' cho ' + reader.code + ', hạn trả ' + formatDate(dueDate)] }`.
2. Cập nhật `src/app.js`: nối nhánh lệnh `borrow` sang `borrowBook(args)`.
3. Chạy lệnh kiểm (phủ tiêu chí 2, 3, 4, 5, 6 của spec):
   - Run: `node scripts/try.js borrow S03 BD05 + books`
     Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` và `mã thoát 0`
   - Run: `node scripts/try.js borrow s05 bd01`
     Expected: `Đã tạo phiếu PM010: S05 cho BD01, hạn trả 01/01/2027` và `mã thoát 0`
   - Run: `node scripts/try.js borrow S01`
     Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`
   - Run: `node scripts/try.js borrow s99 BD09`
     Expected: `Không có sách s99` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S01 bd09`
     Expected: `Không có bạn đọc bd09` và `mã thoát 1`
4. Dừng lại báo kết quả để người làm đọc diff.

### Task 3: Ba quy định ràng buộc khi mượn sách

**Files:**
- Modify: `src/borrow.js`

**Interfaces:**
- Consumes: Task 1 (`availableCopies`), Task 2 (`borrowBook`)
- Produces: `hasOverdueLoan`, `activeLoanCount` (`src/borrow.js`)

**Các bước:**
1. Trong `src/borrow.js`, bổ sung hai hàm kiểm tra điều kiện mượn:
   - `hasOverdueLoan(readerCode, loans, currentDate)`: trả `true` nếu có phiếu của `readerCode` chưa trả (`return_date === null`) và `due_date < currentDate` (hạn đúng hôm nay chưa tính quá hạn).
   - `activeLoanCount(readerCode, loans)`: đếm số phiếu của `readerCode` có `return_date === null`.
2. Chèn kiểm tra bước 4, 5, 6 vào `borrowBook` theo đúng thứ tự trước khi ghi dữ liệu:
   - Bước 4: nếu `hasOverdueLoan(reader.code, loans, currentDate)` → trả `{ code: 1, errors: [reader.code + ' có sách quá hạn, cần trả trước khi mượn'] }`.
   - Bước 5: nếu `activeLoanCount(reader.code, loans) >= 3` → trả `{ code: 1, errors: [reader.code + ' đang mượn 3 cuốn, không mượn thêm được'] }`.
   - Bước 6: nếu `availableCopies(book, loans) <= 0` → trả `{ code: 1, errors: ['Sách ' + book.code + ' đã hết bản'] }`.
3. Chạy lệnh kiểm (phủ tiêu chí 7, 8, 9, 10 của spec):
   - Run: `node scripts/try.js borrow S02 BD04`
     Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S03 BD03`
     Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD05`
     Expected: `Sách S02 đã hết bản` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD05 + books`
     Expected: `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `mã thoát 0`
   - Run: `npm test`
     Expected: `# pass 12` và `# fail 6`
4. Dừng lại báo kết quả để người làm đọc diff.

### Task 4: Lệnh return trả sách đúng hạn và trễ hạn

**Files:**
- Create: `src/returns.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`), `readData`, `writeData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`)
- Produces: `returnLoan` (`src/returns.js`)

**Các bước:**
1. Tạo `src/returns.js` với hàm `returnLoan(args)`:
   - Bước 1: lấy `rawCode = String(args[0] || '').trim()`; nếu rỗng trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Đọc `loans` qua `readData('loans')` và tìm phiếu khớp `normalizeCode(rawCode)`.
   - Bước 2: không tìm thấy → trả `{ code: 1, errors: ['Không có phiếu ' + rawCode] }`.
   - Bước 3: nếu `loan.return_date !== null` → trả `{ code: 1, errors: ['Phiếu ' + loan.code + ' đã trả ngày ' + formatDate(loan.return_date)] }`.
   - Gán `loan.return_date = today()`, ghi lại qua `writeData('loans', loans)`.
   - Tính `lateDays = daysBetween(loan.due_date, loan.return_date)`; nếu `lateDays > 0` in `Đã trả phiếu <mã>: <sách> của <bạn đọc> (trễ <n> ngày)`, ngược lại in `Đã trả phiếu <mã>: <sách> của <bạn đọc>`, mã thoát 0.
2. Cập nhật `src/app.js`: nối nhánh lệnh `return` sang `returnLoan(args)`.
3. Chạy lệnh kiểm (phủ tiêu chí 11, 12, 13, 14, 15 của spec):
   - Run: `node scripts/try.js return pm004`
     Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`
   - Run: `node scripts/try.js return PM003`
     Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`
   - Run: `node scripts/try.js return`
     Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`
   - Run: `node scripts/try.js return pm999`
     Expected: `Không có phiếu pm999` và `mã thoát 1`
   - Run: `node scripts/try.js return PM001`
     Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`
   - Run: `npm test`
     Expected: `# pass 16` và `# fail 2`
4. Dừng lại báo kết quả để người làm đọc diff.

### Task 5: Lệnh overdue liệt kê phiếu quá hạn

**Files:**
- Create: `src/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`)
- Produces: `listOverdue` (`src/overdue.js`)

**Các bước:**
1. Tạo `src/overdue.js` với hàm `listOverdue()`:
   - Đọc `loans` qua `readData('loans')` và lấy `currentDate = today()`.
   - Lọc các phiếu có `loan.return_date === null` và `loan.due_date < currentDate`.
   - Nếu không có phiếu nào, trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Sắp xếp tăng dần theo `due_date`, cùng hạn thì theo `code`.
   - Định dạng mỗi dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày` với `n = daysBetween(loan.due_date, currentDate)`, trả mã thoát 0.
2. Cập nhật `src/app.js`: nối nhánh lệnh `overdue` sang `listOverdue()`.
3. Chạy lệnh kiểm (phủ tiêu chí 16 và 17 của spec):
   - Run: `node scripts/try.js overdue`
     Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` và `mã thoát 0`
   - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
     Expected: `Không có phiếu quá hạn` và `mã thoát 0`
   - Run: `npm test`
     Expected: `# pass 18` và `# fail 0`
4. Dừng lại báo kết quả để người làm đọc diff.

### Task 6: Lệnh search tìm sách theo tên và tác giả không dấu

**Files:**
- Create: `src/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`formatBookLine`), `readData` (`src/store.js`)
- Produces: `stripAccents`, `searchBooks` (`src/search.js`)

**Các bước:**
1. Tạo `src/search.js` với các hàm:
   - `stripAccents(text)`: chuẩn hóa NFD, bỏ dấu thanh tiếng Việt, đổi `đ`/`Đ` thành `d`/`D`, chuyển về chữ thường.
   - `searchBooks(args)`:
     - Ghép `rawQuery = args.join(' ').trim()`; nếu rỗng trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
     - Đọc `books` và `loans` qua `readData`, tính `keyword = stripAccents(rawQuery)`.
     - Lọc các sách theo thứ tự gốc trong `books` có `stripAccents(book.name).includes(keyword)` hoặc `stripAccents(book.author).includes(keyword)`.
     - Nếu rỗng trả `{ code: 0, lines: ['Không tìm thấy sách khớp "' + rawQuery + '"'] }`; ngược lại trả `{ code: 0, lines: matches.map(b => formatBookLine(b, loans)) }`.
2. Cập nhật `src/app.js`: thêm dòng `search <từ khóa>` vào mảng `USAGE` và nối nhánh lệnh `search` sang `searchBooks(args)`.
3. Cập nhật mục `## Lệnh` trong `AGENTS.md`: thêm lệnh thử `node scripts/try.js search mang`.
4. Chạy lệnh kiểm (phủ tiêu chí 19, 20, 21, 22, 23, 24 của spec):
   - Run: `node scripts/try.js search mang`
     Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`
   - Run: `node scripts/try.js search hung`
     Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`
   - Run: `node scripts/try.js search du lieu`
     Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` và `mã thoát 0`
   - Run: `node scripts/try.js search do hoang`
     Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` và `mã thoát 0`
   - Run: `node scripts/try.js search python`
     Expected: `Không tìm thấy sách khớp "python"` và `mã thoát 0`
   - Run: `node scripts/try.js search`
     Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`
   - Run: `npm test`
     Expected: `# pass 18` và `# fail 0`
5. Dừng lại báo kết quả để người làm đọc diff.
