<?php

// Shop-wide settings for Tùng Flower (override via .env)
return [
    'name' => env('SHOP_NAME', 'Tùng Flower'),
    'tagline' => env('SHOP_TAGLINE', 'Flower Atelier'),
    'city' => env('SHOP_CITY', 'Hà Nội'),
    'address' => env('SHOP_ADDRESS', 'Phố Phan Đình Phùng, Ba Đình, Hà Nội'),
    'hours' => env('SHOP_HOURS', '7:00 – 21:00 mỗi ngày'),
    'phone' => env('SHOP_PHONE', '0900000000'),
    'zalo' => env('SHOP_ZALO', '0900000000'),
    'same_day_cutoff' => (int) env('SHOP_SAME_DAY_CUTOFF', 18),
    'slots' => ['8:00 – 10:00', '10:00 – 12:00', '14:00 – 16:00', '16:00 – 18:00', '18:00 – 20:00'],
];
