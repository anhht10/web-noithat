<!DOCTYPE html>
<html>
<head>
    <title>Order Confirmation</title>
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
            <h1>Xác nhận đơn hàng</h1>
        </div>
        <div class="content">
            <p>Xin chào {{ $order->user->name }},</p>
            <p>Cảm ơn vì đơn hàng của bạn! Chúng tôi rất vui vì bạn đã quan tâm đến cửa hàng, sau đây là đơn hàng của bạn.</p>
        </div>
        <div class="order-details">
            <h2>Chi tiết:</h2>
            <p><strong>Mã đơn hànghàng:</strong> {{ $order->id }}</p>
            <p><strong>Trạng thái:</strong> {{ $order->status }}</p>
            <p><strong>Địa chỉ giao hàng:</strong> {{ $order->shipping_address }}</p>
            <p><strong>Thông tin liên hệ:</strong> {{ $order->phone_number }}</p>
            <h3>Sản phẩm:</h3>
            <ul>
                @foreach ($order->items as $item)
                    <li>
                        <p><strong>Tên:</strong> {{ $item['product_name'] }}</p>
                        <p><strong>Số lượng:</strong> {{ $item['quantity'] }}</p>
                        <p><strong>Màu:</strong> {{ $item['color_name'] }}</p>
                        <p><strong>Giá:</strong> {{ number_format($item['price'], 2) }}VNĐ</p>
                        <p><strong>Giảm giá:</strong> {{ $item['discount'] }}%</p>
                        <p><strong>Tổng:</strong> {{ number_format($item['total'], 2) }}VNĐ</p>
                        <p><strong>Ghi chú:</strong> {{ $item['note'] }}</p>
                    </li>
                @endforeach
            </ul>
        </div>
        <div class="content">
            <p>Nếu bạn có bất cứ câu hỏi nào, hãy liên hệ đội ngũ chăm sóc khách hàng của chúng tôi qua số điện thoại:
                0000000000
            </p>
            <p>Cảm ơn vì đã mua hàng!</p>
            <p>Thân ái,</p>
            <p>AL Shop</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} [Your Company Name]. All rights reserved.</p>
        </div>
    </div>
</body>
</html>