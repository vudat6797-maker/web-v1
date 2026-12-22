# Thanh công cụ dọc dùng chung

Các công cụ được vẽ bằng canvas của web và lưu riêng theo mã. Không nhúng
trang TradingView và không dùng mã nguồn công cụ vẽ của họ.

## Các nhóm đã làm

- Con trỏ: chữ thập, mũi tên, dấu chấm. Khi không chọn công cụ vẽ, kéo vùng trống
  để dịch biểu đồ; bấm gần hình để chọn, kéo thân hình để di chuyển, kéo chấm
  để sửa điểm. Delete xóa hình đang chọn. Hình cũ vẫn được đọc từ dữ liệu đã lưu.
- Đường và kênh: trendline, ray, đường kéo dài hai phía, tia ngang, đường ngang,
  đường dọc, kênh song song, mũi tên. Kênh dùng hai điểm đường cơ sở và điểm thứ
  ba đặt độ rộng. Các điểm neo theo thời gian và giá, không theo pixel cố định.
- Fibonacci: thoái lui hai điểm và mở rộng ba điểm, cùng Anchored VWAP.
  AVWAP cộng giá điển hình × volume từ nến neo và chia cho tổng volume.
- Mẫu hình: XABCD 5 điểm, ABCD 4 điểm, tam giác 3 điểm, bản sao mẫu nến.
  Mẫu ABCD/XABCD hiển thị nhãn đỉnh, vùng tam giác và tỷ lệ độ dài giá từng đoạn.
  Đây là công cụ vẽ thủ công, không tự phát hiện hoặc xác nhận mẫu giao dịch.
- Vị thế: Long/Short gồm Entry, SL và TP. TP ban đầu là 2 lần khoảng SL;
  kéo các chấm để chỉnh. Nhãn R/R = khoảng TP / khoảng SL, chỉ là phép đo.
  Các nút này không gửi lệnh giao dịch. Có đo khoảng giá và thời gian riêng.
- Cọ và hình học: nét tự do, chữ nhật, elip, tam giác.
- Văn bản: chữ trực tiếp và ghi chú có đường nối. Biểu tượng: mặt cười,
  mũi tên lên/xuống và ngôi sao.
- Thước: chênh lệch giá, phần trăm, số nến và thời gian. Phóng vùng: kéo chọn
  một khoảng nến để zoom; Reset chart trở lại toàn bộ.
- Nam châm: Tắt → Yếu → Mạnh. Yếu hút vào OHLC của nến gần nhất trong
  khoảng 14 pixel; Mạnh luôn chọn OHLC gần nhất của nến gần trục thời gian.
- Giữ chế độ vẽ, khóa hình, ẩn/hiện, hoàn tác/làm lại và xóa.
  Khi tắt giữ chế độ vẽ, hoàn thành một hình sẽ trở lại con trỏ.

Thanh này triển khai các mục cụ thể trên, không khẳng định có mọi công cụ hoặc
mọi thiết lập trong toàn bộ thư viện TradingView. RSI giữ các công cụ cọ/mũi tên
và xóa riêng của web. Hình trên RSI cũng được lưu riêng theo mã.

## Kiểm tra

- 39 kiểm tra thao tác trong Browser: tạo hình, sửa/di chuyển, khóa, undo/redo,
  OHLC snapping, zoom, lưu dữ liệu và không có lỗi canvas.
- Chuyển BTC ↔ ETH: nến tải được, một thanh công cụ chung, hình tách theo mã.
- Phần nối OANDA được thử bằng dữ liệu mẫu có ghi rõ nguồn kiểm thử; chưa
  kiểm tra dữ liệu OANDA thật khi chưa có tài khoản/mã truy cập và máy chủ.
