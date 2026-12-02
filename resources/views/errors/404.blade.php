<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 · Không tìm thấy trang — {{ config('shop.name', 'Tùng Flower') }}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
    <style>
        :root {
            --cocoa: #140c08;
            --cocoa-card: #1f140e;
            --cream: #f4e8d8;
            --muted: rgba(244, 232, 216, 0.68);
            --gold: #dab173;
            --gold-deep: #c5934f;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 2rem;
            background: radial-gradient(circle at 50% 25%, #2a1a12 0%, var(--cocoa) 70%);
            color: var(--cream);
            font-family: 'Be Vietnam Pro', sans-serif;
            text-align: center;
        }
        .card {
            max-width: 560px;
            width: 100%;
            padding: 3.2rem 2.4rem;
            background: rgba(31, 20, 14, 0.85);
            border: 1px solid rgba(218, 177, 115, 0.24);
            border-radius: 20px;
            box-shadow: 0 28px 60px rgba(0, 0, 0, 0.48);
        }
        .eyebrow {
            margin: 0 0 0.6rem;
            font-size: 0.72rem;
            letter-spacing: 0.24em;
            text-transform: uppercase;
            color: var(--gold);
        }
        .code {
            margin: 0;
            font-family: 'Cormorant Garamond', Georgia, serif;
            font-size: clamp(4.5rem, 12vw, 7rem);
            font-weight: 400;
            line-height: 0.95;
            color: var(--gold);
        }
        h1 {
            margin: 0.75rem 0 0.75rem;
            font-family: 'Cormorant Garamond', Georgia, serif;
            font-size: clamp(1.9rem, 4vw, 2.5rem);
            font-weight: 400;
        }
        p {
            margin: 0 auto 2rem;
            max-width: 420px;
            color: var(--muted);
            font-size: 0.95rem;
            line-height: 1.65;
        }
        .actions {
            display: flex;
            flex-wrap: wrap;
            gap: 0.85rem;
            justify-content: center;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0.82rem 1.55rem;
            border-radius: 999px;
            font-size: 0.86rem;
            font-weight: 500;
            text-decoration: none;
            transition: transform 0.2s ease, opacity 0.2s ease;
        }
        .btn:hover { transform: translateY(-2px); }
        .btn--gold {
            background: linear-gradient(135deg, var(--gold) 0%, var(--gold-deep) 100%);
            color: #1a0f0a;
        }
        .btn--outline {
            border: 1px solid rgba(244, 232, 216, 0.28);
            color: var(--cream);
        }
    </style>
</head>
<body>
    <main class="card">
        <p class="eyebrow">{{ config('shop.name', 'Tùng Flower') }} · {{ config('shop.tagline', 'Flower Atelier') }}</p>
        <p class="code">404</p>
        <h1>Không tìm thấy trang yêu cầu</h1>
        <p>{{ $message ?? 'Nội dung bạn đang tìm kiếm không tồn tại, đã đổi đường dẫn hoặc hiện đang tạm ẩn khỏi cửa hàng.' }}</p>
        <div class="actions">
            <a class="btn btn--gold" href="{{ route('home') }}">Về trang chủ</a>
            <a class="btn btn--outline" href="{{ route('shop') }}">Xem cửa hàng hoa</a>
        </div>
    </main>
</body>
</html>

