# Quy ước repo thư viện sách (library)

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử app trên bản sao dữ liệu (hôm nay 18/12/2026, không làm đổi dữ liệu thật): `node scripts/try.js books`
- Thử nhiều lệnh liên tiếp trên cùng bản sao: `node scripts/try.js borrow S03 BD05 + books`
- Xem phiếu quá hạn trên bản sao: `node scripts/try.js overdue`
- Tìm sách theo tên hoặc tác giả không dấu trên bản sao: `node scripts/try.js search mang`
- Chạy trực tiếp app khi cần: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và khối `USAGE`.
- `src/store.js`: `readData`, `writeData` đọc ghi JSON theo biến môi trường `APP_DATA` (mặc định `data/`).
- `src/dates.js`: `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday` tính theo UTC.
- `data/`: dữ liệu thật của thư viện (`data/books.json`, `data/readers.json`, `data/loans.json`).
- `docs/contract.md`: hợp đồng cố định cho bốn lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js`: script chạy thử trên bản sao `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ test hợp đồng công khai (18 ca).

## Quy ước code
- Dùng Node.js thuần, CommonJS (`require` / `module.exports`), không phụ thuộc thư viện ngoài.
- Đọc, ghi dữ liệu luôn qua `readData` và `writeData` của `src/store.js`; không tự đọc ghi tệp trực tiếp trong `data/`.
- Ngày hiện tại luôn lấy qua `today()` của `src/dates.js`; định dạng hiển thị `dd/mm/yyyy` qua `formatDate`.
- Kết quả thành công in bằng `console.log` với mã thoát 0; lỗi người dùng in đúng một dòng bằng `console.error`, không in `console.log`, mã thoát 1, giữ nguyên dữ liệu.
- Câu in ra, câu lỗi và thứ tự kiểm lỗi phải khớp từng chữ với `docs/contract.md`; mã nhập vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu.
- Tách hàm theo từng lệnh vào các tệp nhỏ trong `src/` để dễ đọc và kiểm tra diff.

## Không được làm
- Không sửa tay các tệp trong `data/` (mọi lệnh ghi chỉ thử qua `scripts/try.js` hoặc `npm test`).
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` hoặc `package.json`.
- Không cài thêm gói npm (không chạy `npm install`).
- Không tự chạy `git add`, `git commit` hay thay đổi lịch sử git.
- Không sửa phạm vi ngoài task đang được giao.
