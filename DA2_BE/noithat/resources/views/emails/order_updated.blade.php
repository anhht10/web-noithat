<!DOCTYPE html>
<html>
<head>
    <title>Xác Nhận Cập Nhật Đơn Hàng</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .container {
            width: 80%;
            margin: auto;
            background-color: #fff;
            padding: 20px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }
        .header {
            text-align: center;
            padding: 10px 0;
            background-color: #4CAF50;
            color: #fff;
        }
        .header h1 {
            margin: 0;
        }
        .content {
            margin: 20px 0;
        }
        .content p {
            font-size: 16px;
            line-height: 1.5;
        }
        .order-details {
            margin: 20px 0;
        }
        .order-details h2 {
            margin-bottom: 10px;
        }
        .order-details ul {
            list-style-type: none;
            padding: 0;
        }
        .order-details ul li {
            background-color: #f9f9f9;
            margin-bottom: 10px;
            padding: 10px;
            border: 1px solid #ddd;
        }
        .footer {
            text-align: center;
            padding: 10px 0;
            background-color: #4CAF50;
            color: #fff;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Xác Nhận Cập Nhật Đơn Hàng</h1>
        </div>
        <div class="content">
            <p>Chào {{ $order->user->name }},</p>
            <p>Đơn hàng của bạn đã được cập nhật thành công. Dưới đây là chi tiết đơn hàng đã được cập nhật:</p>
        </div>
        <div class="order-details">
            <h2>Chi Tiết Đơn Hàng</h2>
            <p><strong>Mã Đơn Hàng:</strong> {{ $order->id }}</p>
            <p><strong>Trạng Thái:</strong> {{ $order->status }}</p>
            <p><strong>Địa Chỉ Giao Hàng:</strong> {{ $order->shipping_address }}</p>
            <p><strong>Số Điện Thoại:</strong> {{ $order->phone_number }}</p>
            <h3>Sản Phẩm:</h3>
            <ul>
                @foreach ($order->items as $item)
                    <li>
                        <p><strong>Sản Phẩm:</strong> {{ $item['product_name'] }}</p>
                        <p><strong>Số Lượng:</strong> {{ $item['quantity'] }}</p>
                        <p><strong>Màu Sắc:</strong> {{ $item['color_name'] }}</p>
                        <p><strong>Giá:</strong> {{ number_format($item['price'], 2) }}VNĐ</p>
                        <p><strong>Giảm Giá:</strong> {{ $item['discount'] }}%</p>
                        <p><strong>Tổng Cộng:</strong> {{ number_format($item['total'], 2) }}VNĐ</p>
                        <p><strong>Ghi Chú:</strong> {{ $item['note'] }}</p>
                    </li>
                @endforeach
            </ul>
        </div>
        <div class="content">
            <p>Nếu bạn có bất kỳ câu hỏi nào hoặc cần hỗ trợ thêm, vui lòng liên hệ với đội ngũ hỗ trợ khách hàng của chúng tôi.</p>
            <p>Cảm ơn bạn đã mua sắm với chúng tôi!</p>
            <p>Trân trọng,</p>
            <p>AL Shop</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} [Tên Công Ty Của Bạn]. Bảo lưu mọi quyền.</p>
        </div>
    </div>
</body>
</html>