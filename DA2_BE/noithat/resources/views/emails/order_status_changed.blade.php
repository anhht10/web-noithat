<!DOCTYPE html>
<html>
<head>
    <title>Order Status Update</title>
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
            <h1>Trạng thái đơn hàng đã được cập nhật</h1>
        </div>
        <div class="content">
            <p>Chào {{ $order->user->name }},</p>
            <p>Trạng thái đơn hàng của bạn đã được cập nhật thành: <strong>{{ $order->status }}</strong>.</p>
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