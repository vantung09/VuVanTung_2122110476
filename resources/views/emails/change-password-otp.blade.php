<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <title>Mã OTP đổi mật khẩu</title>
</head>
<body style="margin:0;padding:24px;background:#f5efe6;font-family:Arial,Helvetica,sans-serif;color:#3a2418;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#fffaf3;border-radius:14px;padding:28px;">
        <tr>
            <td>
                <p style="margin:0 0 4px;font-size:20px;font-weight:bold;">Tùng Flower</p>
                <p style="margin:0 0 20px;font-size:12px;letter-spacing:2px;color:#9a7b62;">FLOWER ATELIER</p>
                <p style="margin:0 0 12px;">Xin chào {{ $customerName }},</p>
                <p style="margin:0 0 16px;">Bạn vừa yêu cầu đổi mật khẩu. Nhập mã dưới đây để tiếp tục:</p>
                <p style="margin:0 0 16px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#7a3b22;">{{ $otpCode }}</p>
                <p style="margin:0 0 12px;">Mã có hiệu lực trong {{ $validMinutes }} phút.</p>
                <p style="margin:0;font-size:13px;color:#9a7b62;">Không gửi mã này cho bất kỳ ai. Nếu bạn không yêu cầu, có thể người khác đã biết mật khẩu của bạn: hãy đăng nhập và đổi mật khẩu ngay.</p>
            </td>
        </tr>
    </table>
</body>
</html>
