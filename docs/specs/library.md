# Spec: Chương trình quản lý thư viện sách câu lạc bộ Đọc sách

Người duyệt: Phạm Việt Quân · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn có chương trình dòng lệnh quản lý mượn trả, theo dõi phiếu quá hạn theo đúng quy định câu lạc bộ và tìm nhanh sách theo từ khóa không dấu (tên sách hoặc tác giả) kèm số bản còn, để không phải dò sổ tay từng dòng và trả lời ngay cho các bạn còn sách hay hết.

## Các cách đã cân nhắc

- Cách 1 (đã chọn): Giữ nguyên bốn lệnh hợp đồng (books, borrow, return, overdue) trong docs/contract.md và thêm lệnh mới `search <từ khóa>` tìm không phân biệt hoa thường, bỏ dấu tiếng Việt (kể cả chữ đ/Đ) trên cả tên sách và tên tác giả, in cùng định dạng dòng của lệnh books kèm số bản còn, giữ nguyên thứ tự trong books.json.
- Cách 2 (không chọn): Thêm tùy chọn lọc vào lệnh books (`books --find <từ khóa>`), phải gõ dài hơn và không trực quan bằng lệnh `search` riêng khi chị Ngọc cần gõ nhanh một chữ.

## Tiêu chí chấp nhận

### Bốn lệnh theo hợp đồng

1. Liệt kê sách theo đúng thứ tự dữ liệu kèm số bản còn: `node scripts/try.js books` → in đủ 8 đầu sách, gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (BD05 có phiếu PM008 hạn trả đúng hôm nay 18/12/2026 nên chưa quá hạn) tạo mã phiếu mới PM010, hạn trả cộng 14 ngày và giảm số bản còn của sách đi 1: `node scripts/try.js borrow S03 BD05 + books` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
3. Mượn sách chấp nhận mã viết thường, câu in ra dùng mã viết hoa theo dữ liệu: `node scripts/try.js borrow s05 bd01` → in `Đã tạo phiếu PM010: S05 cho BD01, hạn trả 01/01/2027` → mã thoát 0.
4. Lỗi mượn sách khi thiếu tham số (ưu tiên bước 1): `node scripts/try.js borrow S01` → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Lỗi mượn sách khi không có sách (ưu tiên bước 2 trước kiểm tra bạn đọc, in lại đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu): `node scripts/try.js borrow s99 BD09` → in `Không có sách s99` → mã thoát 1.
6. Lỗi mượn sách khi không có bạn đọc (bước 3, in lại đúng chữ người dùng gõ): `node scripts/try.js borrow S01 bd09` → in `Không có bạn đọc bd09` → mã thoát 1.
7. Lỗi mượn sách khi bạn đọc có phiếu quá hạn (ưu tiên bước 4 trước trường hợp sách hết bản bước 6): `node scripts/try.js borrow S02 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Lỗi mượn sách khi bạn đọc đang giữ đủ 3 cuốn chưa trả (bước 5): `node scripts/try.js borrow S03 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Lỗi mượn sách khi sách đã hết bản (bước 6): `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
10. Khi mượn sách báo lỗi, dữ liệu phiếu mượn không bị thay đổi: `node scripts/try.js borrow S02 BD05 + books` → in `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
11. Trả sách đúng hạn, chấp nhận mã phiếu viết thường: `node scripts/try.js return pm004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
12. Trả sách trễ hạn kèm số ngày trễ tính từ hạn trả đến hôm nay: `node scripts/try.js return PM003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
13. Lỗi trả sách khi thiếu mã phiếu (bước 1): `node scripts/try.js return` → in `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
14. Lỗi trả sách khi không có phiếu (bước 2, in lại đúng chữ người dùng gõ): `node scripts/try.js return pm999` → in `Không có phiếu pm999` → mã thoát 1.
15. Lỗi trả sách khi phiếu đã trả trước đó (bước 3): `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
16. Xem phiếu quá hạn, xếp hạn sớm trước (phiếu PM008 hạn đúng hôm nay không xuất hiện): `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
17. Xem phiếu quá hạn khi đã trả hết mọi phiếu trễ hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → in `Không có phiếu quá hạn` → mã thoát 0.
18. Gõ lệnh không tồn tại sẽ in khối hướng dẫn cách dùng: `node scripts/try.js delete-all` → in `Cách dùng:` → mã thoát 1.

### Lệnh mới (phần mở): `search <từ khóa>`

19. Tìm sách theo một từ trong tên sách bằng chữ thường không dấu, hiện luôn số bản còn: `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
20. Tìm sách theo tên tác giả không dấu: `node scripts/try.js search hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
21. Tìm theo cụm nhiều từ không dấu khớp nhiều đầu sách (gồm cả sách hết bản và sách còn bản) theo đúng thứ tự trong dữ liệu: `node scripts/try.js search du lieu` → in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
22. Tìm theo tên tác giả có chữ đ bằng cách gõ d không dấu: `node scripts/try.js search do hoang` → in `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.
23. Tìm từ khóa không khớp sách nào trong thư viện: `node scripts/try.js search python` → in `Không tìm thấy sách khớp "python"` → mã thoát 0.
24. Lỗi tìm kiếm khi không nhập từ khóa: `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa hoặc xóa sách và bạn đọc (chị Ngọc tự cập nhật trực tiếp tệp JSON khi cần).
- Không phân trang, không sắp xếp nâng cao theo mức độ liên quan hay lọc riêng theo trạng thái còn/hết trong lệnh search (thư viện quy mô nhỏ).
- Không làm tính năng đặt giữ chỗ khi sách hết bản, không tính tiền phạt trễ hạn và không gửi tin nhắn nhắc hạn tự động.
- Không xây dựng giao diện web hay xuất tệp Excel/CSV; toàn bộ hoạt động trên dòng lệnh Node thuần.
