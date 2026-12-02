<?php

namespace Database\Seeders;

use App\Models\Addon;
use App\Models\Bouquet;
use App\Models\Occasion;
use App\Models\Season;
use App\Models\Size;
use App\Models\Stem;
use App\Models\Wrap;
use Illuminate\Database\Seeder;

/**
 * Demo catalogue for Tùng Flower. Prices in VND.
 * Images live in public/assets/img (bouquets) and public/assets/stems.
 */
class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $bouquets = [
            // slug, name, flowers, price, on_rack
            ['b01-rose-peony', 'Juliet & Mẫu đơn', 'Hồng Juliet · Mẫu đơn kem · Bạch đàn', 1850000, true],
            ['b02-tulip', 'Tulip Sớm Mai', 'Tulip trắng · Tulip hồng phấn', 1450000, true],
            ['b03-hydrangea', 'Cẩm Tú Mây', 'Cẩm tú cầu xanh · Hồng trắng · Lá bạc', 1250000, true],
            ['b04-dahlia', 'Thu Hà Nội', 'Thược dược đỏ rượu · Hồng vườn phấn · Lá rủ', 1650000, true],
            ['b06-calla', 'Rum Thanh Tao', 'Rum trắng · Rum hồng phấn', 1350000, true],
            ['b05-daisy', 'Họa Mi Tháng Mười', 'Cúc họa mi · Cỏ lau', 550000, true],
            ['b10-hatbox', 'Hộp Mũ Hồng Kem', 'Hộp mũ · Hồng kem · Mẫu đơn', 1950000, true],
            ['b07-sunflower', 'Nắng Hạ', 'Hướng dương · Cúc pompon · Bạch đàn', 950000, true],
            ['b08-red-rose', 'Hồng Đỏ Ecuador', '30 hồng đỏ Ecuador · Bạch đàn', 2200000, true],
            ['b09-orchid', 'Lan Ngọc', 'Lan hồ điệp trắng · Hồng chùm', 2650000, true],
            ['b11-lotus', 'Sen Tây Hồ', 'Sen hồng · Búp sen · Lá sen', 850000, false],
            ['b12-ranunculus-gold', 'Mật Ong', 'Mao lương vàng · Cúc La Mã · Cỏ', 1150000, false],
            ['o01-ranunculus', 'Bánh Kem Pastel', 'Mao lương mơ · Cát tường · Hoa sáp', 1150000, false],
            ['o02-gerbera-basket', 'Giỏ Đồng Tiền', 'Đồng tiền cam hồng · Lá xanh · Giỏ mây', 1250000, false],
            ['o03-bridal', 'Bó Cưới Ngọc Trai', 'Hồng trắng · Cát tường · Ghim ngọc', 2400000, false],
            ['o04-orchid-pot', 'Lan Khai Trương', 'Lan hồ điệp trắng vàng · Chậu men ngọc', 3200000, false],
            ['o05-carnation', 'Cẩm Chướng Phấn', 'Cẩm chướng hồng · Baby trắng', 750000, false],
            ['o06-lily', 'Loa Kèn Tháng Tư', 'Loa kèn trắng · Giấy kraft', 650000, false],
            ['o07-peach', 'Đào Tết', 'Cành đào Nhật Tân · Bình gốm', 1800000, false],
        ];

        $map = [];
        foreach ($bouquets as $i => [$slug, $name, $flowers, $price, $rack]) {
            $map[$slug] = Bouquet::updateOrCreate(['slug' => $slug], [
                'name' => $name,
                'flowers' => $flowers,
                'price' => $price,
                'image' => "/assets/img/{$slug}.webp",
                'on_rack' => $rack,
                'rack_order' => $i,
            ])->id;
        }

        $occasions = [
            ['sinh-nhat', 'Sinh nhật', 'Tươi tắn như tuổi mới.', '#F6E3D3', '#3A2418', '#C98A5B', false, null,
                ['o01-ranunculus', 'b12-ranunculus-gold', 'o02-gerbera-basket', 'b04-dahlia']],
            ['ky-niem', 'Kỷ niệm', 'Nồng nàn như ngày đầu.', '#3B1418', '#F3DCC4', '#D9A066', true, null,
                ['b08-red-rose', 'b10-hatbox', 'b01-rose-peony', 'b04-dahlia']],
            ['tri-an', 'Tri ân 20/11', 'Một lời cảm ơn, gói trong hoa.', '#E7ECF1', '#22303C', '#7E95A8', false, 'Đang vào dịp',
                ['b03-hydrangea', 'o05-carnation', 'b05-daisy', 'b02-tulip']],
            ['cuoi', 'Cưới', 'Trắng ngọc, cho ngày trọn vẹn.', '#F5F1EA', '#3A2E24', '#B79B6C', false, null,
                ['o03-bridal', 'b09-orchid', 'b01-rose-peony', 'b06-calla']],
            ['khai-truong', 'Khai trương', 'Vững vàng, rạng rỡ, hanh thông.', '#F3E6CC', '#3D2A10', '#C8962E', false, null,
                ['o04-orchid-pot', 'b07-sunflower', 'o02-gerbera-basket', 'b09-orchid']],
            ['chia-buon', 'Chia buồn', 'Lặng lẽ, thay lời muốn nói.', '#E9E8E3', '#2E2E2A', '#8C8A80', false, null,
                ['o06-lily', 'b06-calla', 'b03-hydrangea', 'b11-lotus']],
        ];

        foreach ($occasions as $i => [$slug, $name, $line, $bg, $ink, $accent, $dark, $tag, $sets]) {
            $occ = Occasion::updateOrCreate(['slug' => $slug], compact('name', 'line', 'bg', 'ink', 'accent', 'dark', 'tag') + ['sort' => $i]);
            $occ->bouquets()->sync(collect($sets)->mapWithKeys(fn ($s, $k) => [$map[$s] => ['sort' => $k]])->all());
        }

        $stems = [
            ['s02-rose-blush', 'Hồng vườn Juliet', 90000],
            ['s01-rose-red', 'Hồng đỏ Ecuador', 120000],
            ['s03-rose-white', 'Hồng trắng', 50000],
            ['s04-peony', 'Mẫu đơn', 150000],
            ['s05-tulip', 'Tulip', 70000],
            ['s06-ranunculus', 'Mao lương', 70000],
            ['s07-hydrangea', 'Cẩm tú cầu', 120000, false, true],
            ['s08-orchid', 'Lan hồ điệp', 180000],
            ['s09-delphinium', 'Phi yến', 90000],
            ['s10-lisianthus', 'Cát tường', 50000],
            ['s11-gerbera', 'Đồng tiền', 45000],
            ['s12-daisy', 'Cúc họa mi', 60000],
            ['s13-babys-breath', 'Baby trắng', 40000, true],
            ['s14-eucalyptus', 'Bạch đàn', 35000, true],
        ];
        foreach ($stems as $i => $s) {
            Stem::updateOrCreate(['slug' => $s[0]], [
                'name' => $s[1], 'price' => $s[2], 'filler' => $s[3] ?? false, 'big' => $s[4] ?? false,
                'image' => "/assets/stems/{$s[0]}.webp", 'sort' => $i,
            ]);
        }

        foreach ([
            ['kraft', 'Kraft mộc', '#C9A27A', '#9C7752', 120000],
            ['cream', 'Lụa kem', '#EFE4D2', '#CDBDA4', 80000],
            ['cocoa', 'Ca cao', '#4A2E20', '#2E1B12', 150000],
        ] as $i => [$slug, $name, $swatch, $dark, $price]) {
            Wrap::updateOrCreate(['slug' => $slug], ['name' => $name, 'swatch' => $swatch, 'swatch_dark' => $dark, 'price' => $price, 'sort' => $i]);
        }

        Size::query()->delete();
        foreach ([['Nhỏ', 'Xinh xắn', 1], ['Vừa', 'Đầy đặn', 1.45], ['Lớn', 'Sang trọng', 2.1]] as $i => [$name, $note, $k]) {
            Size::create(['name' => $name, 'note' => $note, 'multiplier' => $k, 'sort' => $i]);
        }

        Addon::query()->delete();
        foreach ([['Bình gốm Bát Tràng', 450000], ['Nến thơm', 320000], ['Trà sen Tây Hồ', 280000], ['Sô-cô-la thủ công', 250000]] as $i => [$name, $price]) {
            Addon::create(['name' => $name, 'price' => $price, 'sort' => $i]);
        }

        Season::query()->delete();
        foreach ([
            ['Tháng 1 – 2', 'Đào Nhật Tân', 'Cành đào cho ngày Tết, nụ hé đúng giao thừa.', 'o07-peach'],
            ['Tháng 4', 'Loa kèn', 'Trắng muốt dọc phố, chỉ vài tuần đầu hạ.', 'o06-lily'],
            ['Tháng 4 – 5', 'Mẫu đơn', 'Chỉ vài tuần mỗi năm, nở to như mây.', 'b01-rose-peony'],
            ['Tháng 6 – 7', 'Sen Tây Hồ', 'Hái lúc sớm tinh mơ, thơm cả một góc nhà.', 'b11-lotus'],
            ['Tháng 8 – 9', 'Cẩm tú cầu', 'Xanh phấn như trời Sa Pa sau mưa.', 'b03-hydrangea'],
            ['Tháng 10 – 11', 'Cúc họa mi', 'Mùa heo may, trắng nhỏ, mong manh.', 'b05-daisy', true],
        ] as $i => $s) {
            Season::create(['months' => $s[0], 'name' => $s[1], 'note' => $s[2], 'bouquet_id' => $map[$s[3]], 'is_now' => $s[4] ?? false, 'sort' => $i]);
        }
    }
}
