# Nến OANDA trên biểu đồ của web

Biểu đồ này không nhúng trang TradingView. Nến OANDA đi vào cùng pipeline vẽ nến,
RSI14/EMA9/WMA45, EMA/WMA giá, VWAP và BL đang dùng cho các mã khác.

## Phần cần kết nối trước khi chạy dữ liệu thật

GitHub Pages chỉ phục vụ tệp tĩnh. Triển khai thư mục này lên một máy chủ hỗ trợ
Node serverless (tệp api/oanda.js theo giao diện Vercel), hoặc đặt gateway này
trên máy chủ của anh. Cấu hình riêng ở máy chủ:

- OANDA_API_TOKEN: mã truy cập OANDA, không đưa vào mã nguồn hoặc trình duyệt.
- OANDA_ACCOUNT_ID: tài khoản có quyền xem XAU_USD; nếu token chỉ có một tài khoản
  thì gateway tự nhận tài khoản đó.
- OANDA_ENVIRONMENT: live (mặc định) hoặc practice (hiện rõ là demo).
- OANDA_ALLOWED_ORIGIN: mặc định https://vudat6797-maker.github.io.

Điền địa chỉ HTTPS công khai của gateway trong assets/config/market-data.json,
trường oandaEndpoint. Địa chỉ không chứa token. Nếu toàn bộ web chạy trên tên
miền vercel.app thì web tự dùng /api/oanda. Không có cấu hình, XAU/USD hiển thị
thông báo chưa kết nối thay vì dùng nến của nguồn khác.

## Dữ liệu

- Chỉ đọc GET /v3/accounts/{accountID}/instruments/XAU_USD/candles; không có
  đường dẫn tạo lệnh hoặc giao dịch.
- Giá M là giá giữa mua/bán, smooth=false. Poll nến mới mỗi 5 giây, không phải
  luồng tick trực tiếp. Volume là số tick OANDA, không phải khối lượng giao dịch
  tập trung. VWAP dùng số tick này làm trọng số.
- Nến ngày theo 17:00 New York, nến tuần theo Friday. Khung 3m gộp M1;
  2D/3D gộp D theo nhóm ngày New York cố định; 2W gộp W theo nhóm lịch cố định.
  Đây là cách gộp riêng của web; không khẳng định các khung tự gộp trùng
  hoàn toàn với khung tùy chỉnh của TradingView.
- Không giả lập nến; dữ liệu mẫu chỉ nằm trong bài kiểm tra.

## Nguồn đối chiếu ngày 22/12/2026

- https://developer.oanda.com/rest-live-v20/pricing-ep/
- https://developer.oanda.com/rest-live-v20/authentication/
