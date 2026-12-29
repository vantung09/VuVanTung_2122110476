<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Bouquet;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Contact;
use App\Models\Menu;
use App\Models\Page;
use App\Models\Post;
use App\Models\PostCategory;
use App\Models\Promotion;
use App\Models\SiteSetting;
use App\Models\StockMovement;
use App\Models\StockMovementItem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;

class EcommerceSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Default Admin & Member accounts
        $admin = User::updateOrCreate(['email' => 'admin@tungflower.vn'], [
            'name' => 'Quản trị viên Tùng Flower',
            'phone' => '0901234567',
            'address' => 'Phố Phan Đình Phùng, Ba Đình, Hà Nội',
            'password' => Hash::make('Admin@123'),
            'role' => 'admin',
            'status' => 'active',
        ]);

        User::updateOrCreate(['email' => 'khachhang@tungflower.vn'], [
            'name' => 'Nguyễn Minh Anh',
            'phone' => '0912345678',
            'address' => '18 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
            'password' => Hash::make('Member@123'),
            'role' => 'member',
            'status' => 'active',
        ]);

        User::updateOrCreate(['email' => 'quangduc@tungflower.vn'], [
            'name' => 'Trần Quang Đức',
            'phone' => '0987654321',
            'address' => '42 Xuân Diệu, Tây Hồ, Hà Nội',
            'password' => Hash::make('Member@123'),
            'role' => 'member',
            'status' => 'active',
        ]);

        // 2. Site Settings
        SiteSetting::updateOrCreate(['id' => 1], [
            'site_name' => 'Tùng Flower',
            'tagline' => 'Flower Atelier',
            'logo' => '/assets/img/b01-rose-peony.webp',
            'favicon' => '/favicon.ico',
            'email' => 'hello@tungflower.vn',
            'phone' => '0901234567',
            'zalo' => '0901234567',
            'address' => 'Phố Phan Đình Phùng, Ba Đình, Hà Nội',
            'hours' => '7:00 – 21:00 mỗi ngày',
            'facebook_url' => 'https://facebook.com/tungflower.atelier',
            'instagram_url' => 'https://instagram.com/tungflower.atelier',
            'tiktok_url' => 'https://tiktok.com/@tungflower.atelier',
            'seo_title' => 'Tùng Flower · Flower Atelier — Tiệm hoa tươi nghệ thuật Hà Nội',
            'seo_description' => 'Hoa tươi tuyển chọn mỗi sớm bình minh, bó thủ công tinh tế và giao nhanh trong 2 giờ khắp nội thành Hà Nội.',
            'seo_keywords' => 'hoa tươi hà nội, tiệm hoa cao cấp, bó hoa sinh nhật, lan hồ điệp, hoa cưới',
        ]);

        // 3. Categories
        $catData = [
            ['bo-hoa-nghe-thuat', 'Bó hoa nghệ thuật', 'Những bó hoa gói giấy lụa và giấy mộc thủ công đặc trưng của xưởng.', '/assets/img/b01-rose-peony.webp', true],
            ['hop-gio-hoa', 'Hộp & Giỏ hoa', 'Hộp mũ Paris và giỏ mây đan sang trọng cho sinh nhật, kỷ niệm.', '/assets/img/b10-hatbox.webp', true],
            ['lan-khai-truong', 'Lan & Hoa khai trương', 'Chậu lan hồ điệp và kệ hoa rạng rỡ chúc mừng khởi đầu hanh thông.', '/assets/img/o04-orchid-pot.webp', true],
            ['hoa-cuoi-cam-tay', 'Hoa cưới cầm tay', 'Bó hoa cưới tinh khôi đính ngọc trai dành cho ngày trọng đại.', '/assets/img/o03-bridal.webp', true],
            ['hoa-theo-mua-ha-noi', 'Hoa mùa Hà Nội', 'Cúc họa mi, sen Tây Hồ, loa kèn tháng Tư và đào Nhật Tân theo mùa.', '/assets/img/b05-daisy.webp', true],
        ];
        $catMap = [];
        foreach ($catData as $i => [$slug, $name, $desc, $img, $feat]) {
            $catMap[$slug] = Category::withTrashed()->updateOrCreate(['slug' => $slug], [
                'name' => $name,
                'description' => $desc,
                'image' => $img,
                'featured' => $feat,
                'sort' => $i,
                'active' => true,
                'deleted_at' => null,
            ])->id;
        }

        // 4. Brands (Floral Growers / Sources)
        $brandData = [
            ['tung-flower-atelier', 'Tùng Flower Atelier', 'Hà Nội', 'Thiết kế độc bản bó thủ công tại xưởng Ba Đình.'],
            ['ecuador-royal-roses', 'Ecuador Royal Roses', 'Ecuador', 'Hồng nhập khẩu bông đại từ cao nguyên Andes.'],
            ['dalat-botanical', 'Đà Lạt Botanical Farm', 'Lâm Đồng', 'Nông trại hoa ôn đới chuẩn GlobalG.A.P tại Đà Lạt.'],
            ['holland-flora', 'Holland Flora', 'Hà Lan', 'Tulip, mẫu đơn và mao lương nhập khẩu trực tiếp từ Aalsmeer.'],
            ['quang-an-heritage', 'Vườn hoa Quảng An · Nhật Tân', 'Hà Nội', 'Hoa truyền thống bản địa Tây Hồ & Nhật Tân thu hái lúc tinh mơ.'],
        ];
        $brandMap = [];
        foreach ($brandData as $i => [$slug, $name, $origin, $desc]) {
            $brandMap[$slug] = Brand::updateOrCreate(['slug' => $slug], [
                'name' => $name,
                'origin' => $origin,
                'description' => $desc,
                'sort' => $i,
                'active' => true,
            ])->id;
        }

        // 5. Enrich existing 19 Bouquets with category, brand, sale_price, stock, sold_count, description
        $metaBySlug = [
            'b01-rose-peony' => ['bo-hoa-nghe-thuat', 'holland-flora', 1690000, 28, 86, true, 'Sự kết hợp kinh điển giữa hồng vườn Juliet cam đào thơm dịu, mẫu đơn trắng kem nở bung như mây và lá bạc Hà Lan thanh mảnh.'],
            'b02-tulip' => ['bo-hoa-nghe-thuat', 'holland-flora', 1290000, 22, 64, true, 'Mười tám cành tulip trắng và hồng phấn nhập khẩu Hà Lan được gói trong giấy lụa trắng tinh khôi, thắt nơ ruy băng hồng nhạt.'],
            'b03-hydrangea' => ['bo-hoa-nghe-thuat', 'dalat-botanical', null, 30, 52, false, 'Sắc xanh phấn dịu mát của cẩm tú cầu Đà Lạt phối cùng hồng trắng và lá dusty miller phủ bạc sang trọng.'],
            'b04-dahlia' => ['bo-hoa-nghe-thuat', 'tung-flower-atelier', 1490000, 18, 47, true, 'Bảng màu trầm ấm mùa thu với thược dược đỏ rượu vang, hồng vườn phấn và dền rủ xanh mướt trong lớp giấy ca cao.'],
            'b06-calla' => ['hoa-cuoi-cam-tay', 'holland-flora', null, 20, 31, false, 'Vẻ đẹp kiến trúc tối giản của những cành hoa rum trắng và hồng phấn thân dài, thắt nơ lụa ngà thanh lịch.'],
            'b05-daisy' => ['hoa-theo-mua-ha-noi', 'quang-an-heritage', 490000, 45, 112, true, 'Thức quà đặc trưng mỗi độ chớm đông Hà Nội với cúc họa mi trắng nhụy vàng, baby trắng và bông lau mềm gói giấy kraft mộc.'],
            'b10-hatbox' => ['hop-gio-hoa', 'tung-flower-atelier', 1790000, 16, 73, true, 'Hộp mũ tròn màu kem ngà kiểu Pháp đầy ắp hồng kem, mẫu đơn hồng phấn và lá khuynh diệp, sẵn sàng trưng bày không cần bình.'],
            'b07-sunflower' => ['bo-hoa-nghe-thuat', 'dalat-botanical', 850000, 32, 58, false, 'Bó hoa hướng dương rực rỡ như nắng sớm kết hợp cúc mắt biếc và lá bạc, gửi gắm nguồn năng lượng tích cực và lời chúc thành công.'],
            'b08-red-rose' => ['bo-hoa-nghe-thuat', 'ecuador-royal-roses', 1990000, 24, 94, true, 'Ba mươi đóa hồng đỏ nhung Ecuador bông đại xếp vòm tròn đầy kiêu hãnh trong giấy ca cao trầm và ruy băng nhung đỏ rượu.'],
            'b09-orchid' => ['bo-hoa-nghe-thuat', 'tung-flower-atelier', null, 14, 29, false, 'Những cành lan hồ điệp trắng buông rủ mềm mại hòa quyện cùng hồng trắng tinh khôi trên nền giấy lụa kem cao cấp.'],
            'b11-lotus' => ['hoa-theo-mua-ha-noi', 'quang-an-heritage', null, 26, 67, false, 'Sen hồng Bách Diệp hái sớm tại đầm Tây Hồ còn đọng sương, gói mộc mạc cùng lá sen xanh non và búp sen thơm ngát.'],
            'b12-ranunculus-gold' => ['bo-hoa-nghe-thuat', 'holland-flora', 990000, 20, 39, false, 'Sắc vàng mật ong ngọt ngào của mao lương nhiều lớp cánh phối cúc trắng nhỏ và lá bạc tươi mát.'],
            'o01-ranunculus' => ['bo-hoa-nghe-thuat', 'tung-flower-atelier', 1050000, 25, 44, true, 'Tông cam đào pastel trẻ trung từ mao lương, cát tường kép trắng và hoa thanh liễu hồng nhạt dành riêng cho dịp sinh nhật.'],
            'o02-gerbera-basket' => ['hop-gio-hoa', 'dalat-botanical', null, 19, 36, false, 'Giỏ mây đan thủ công quai cao cắm đầy đồng tiền cam hồng, hồng phấn và baby trắng tươi tắn cho bàn tiệc hoặc mừng khai trương.'],
            'o03-bridal' => ['hoa-cuoi-cam-tay', 'ecuador-royal-roses', 2190000, 12, 28, true, 'Bó cưới dáng tròn cổ điển gồm hồng trắng tinh khôi và cát tường trắng, tay cầm quấn lụa tơ tằm đính ghim ngọc trai.'],
            'o04-orchid-pot' => ['lan-khai-truong', 'dalat-botanical', 2950000, 15, 41, true, 'Năm cành lan hồ điệp trắng nhụy vàng uốn vòm bề thế trong chậu sứ men ngọc phủ rêu xanh tươi, sang trọng và bền hoa suốt 4–6 tuần.'],
            'o05-carnation' => ['bo-hoa-nghe-thuat', 'dalat-botanical', 690000, 35, 49, false, 'Cẩm chướng hồng phấn dịu dàng phối hoa thanh liễu và cát tường kem, thay lời cảm ơn chân thành gửi tặng mẹ và thầy cô.'],
            'o06-lily' => ['hoa-theo-mua-ha-noi', 'quang-an-heritage', null, 28, 53, false, 'Hoa loa kèn trắng tháng Tư thân thẳng thanh tao vừa chớm nở, gói giấy kraft mộc giữ trọn nét thanh lịch phố cổ.'],
            'o07-peach' => ['hoa-theo-mua-ha-noi', 'quang-an-heritage', 1650000, 14, 33, false, 'Những cành đào bích Nhật Tân dáng huyền tuyển chọn nhiều nụ và lộc non, cắm sẵn trong bình gốm Bát Tràng.'],
        ];

        foreach ($metaBySlug as $slug => [$catSlug, $brandSlug, $salePrice, $stock, $sold, $isNew, $desc]) {
            Bouquet::where('slug', $slug)->update([
                'sku' => 'TF-'.strtoupper(substr(md5($slug), 0, 6)),
                'category_id' => $catMap[$catSlug] ?? null,
                'brand_id' => $brandMap[$brandSlug] ?? null,
                'sale_price' => $salePrice,
                'stock' => $stock,
                'sold_count' => $sold,
                'is_new' => $isNew,
                'description' => $desc,
            ]);
        }

        // 6. Banners
        Banner::query()->delete();
        foreach ([
            ['Mùa hoa Thu – Đông Hà Nội', 'Tuyển tập cúc họa mi, mẫu đơn kem và hồng vườn Juliet cắt mới lúc 4:30 sáng.', '/assets/img/hero-rose-desk.webp', '/cua-hang', 'Khám phá cửa hàng'],
            ['Bộ sưu tập Quà tặng & Hộp hoa Pháp', 'Thiết kế hộp mũ lụa kem và giỏ mây đan giao hỏa tốc trong 2 giờ nội thành.', '/assets/img/p04-delivery.webp', '/cua-hang?category=hop-gio-hoa', 'Xem hộp & giỏ hoa'],
            ['Tự tay phối bó hoa độc bản', 'Chọn từng cành hoa yêu thích tại Xưởng tự bó hoa trực tuyến và gửi kèm thiệp viết tay.', '/assets/img/p03-ribbon.webp', '/#build', 'Vào xưởng tự bó'],
        ] as $i => [$title, $sub, $img, $link, $btn]) {
            Banner::create([
                'title' => $title,
                'subtitle' => $sub,
                'image' => $img,
                'link_url' => $link,
                'button_text' => $btn,
                'position' => 'hero',
                'sort' => $i,
                'active' => true,
            ]);
        }

        // 7. Navigation Menus
        Menu::query()->delete();
        foreach ([
            ['Trang chủ', '/', 'header', 0],
            ['Cửa hàng', '/cua-hang', 'header', 1],
            ['Tự bó hoa', '/#build', 'header', 2],
            ['Bài viết', '/bai-viet', 'header', 3],
            ['Giới thiệu', '/trang/gioi-thieu', 'header', 4],
            ['Liên hệ', '/lien-he', 'header', 5],
            ['Giới thiệu xưởng hoa', '/trang/gioi-thieu', 'footer', 0],
            ['Chính sách đổi trả & bảo hành', '/trang/chinh-sach-doi-tra', 'footer', 1],
            ['Hướng dẫn mua hàng & thanh toán', '/trang/huong-dan-mua-hang', 'footer', 2],
        ] as [$name, $url, $pos, $sort]) {
            Menu::create([
                'name' => $name,
                'url' => $url,
                'position' => $pos,
                'sort' => $sort,
                'active' => true,
            ]);
        }

        // 8. Post Categories & Posts
        $pCatData = [
            ['bi-quyet-cham-hoa', 'Bí quyết chăm hoa tươi lâu', 'Mẹo dưỡng nước, cắt gốc và giữ hoa tươi bền suốt 7–10 ngày.'],
            ['ngon-ngu-loai-hoa', 'Ngôn ngữ các loài hoa', 'Ý nghĩa tinh tế đằng sau từng sắc hoa để chọn quà đúng tâm ý.'],
            ['chuyen-xuong-hoa', 'Chuyện từ Xưởng Tùng Flower', 'Nhật ký đón sương chợ hoa Quảng An và hậu trường bó hoa mỗi sáng.'],
        ];
        $pCatMap = [];
        foreach ($pCatData as $i => [$slug, $name, $desc]) {
            $pCatMap[$slug] = PostCategory::updateOrCreate(['slug' => $slug], [
                'name' => $name,
                'description' => $desc,
                'sort' => $i,
                'active' => true,
            ])->id;
        }

        $posts = [
            [
                'nam-buoc-giu-hoa-cat-canh-tuoi-suot-tuan',
                'bi-quyet-cham-hoa',
                '5 bước dưỡng hoa cắt cành tươi rạng rỡ suốt cả tuần tại nhà',
                'Chỉ với một chiếc kéo sắc, bình thủy tinh sạch và vài nguyên tắc thay nước buổi sáng, bó hoa của bạn sẽ nở trọn vẹn đến từng nụ cuối.',
                "Mỗi bó hoa rời xưởng Tùng Flower đều đã được ngậm nước dưỡng tối thiểu 3 giờ trong phòng mát. Khi đón hoa về nhà, bạn chỉ cần thực hiện 5 bước nhỏ sau để hoa giữ độ tươi lâu nhất:\n\n1. Rửa thật sạch bình cắm bằng nước ấm để loại bỏ vi khuẩn làm đục nước.\n2. Dùng dao hoặc kéo bén cắt vát gốc cành một góc 45 độ khoảng 1,5–2 cm dưới vòi nước chảy để mở rộng diện tích hút nước.\n3. Tỉa bỏ toàn bộ lá nằm dưới mực nước trong bình nhằm tránh lá úng gây mùi.\n4. Pha gói dưỡng hoa đi kèm theo đúng tỉ lệ và đặt bình ở nơi thoáng mát, tránh nắng gắt trực tiếp hoặc luồng gió điều hòa/quạt thổi thẳng vào cánh hoa.\n5. Thay nước mới mỗi sáng và cắt lại gốc 0,5 cm sau mỗi 2 ngày.",
                '/assets/img/p02-conditioning.webp',
            ],
            [
                'chon-hoa-sinh-nhat-va-ky-niem-sao-cho-tinh-te',
                'ngon-ngu-loai-hoa',
                'Cách chọn hoa sinh nhật và kỷ niệm đúng gu người nhận',
                'Mỗi sắc hoa mang một nhịp cảm xúc riêng: hồng vườn Juliet ấm áp, cẩm tú cầu xanh dịu mát hay mao lương mật ong rạng rỡ.',
                "Khi tặng hoa, điều chạm tới người nhận đầu tiên chính là bảng màu gợi nhắc đến cá tính của họ:\n\n• Với người yêu nét thanh lịch cổ điển: Bó hồng vườn Juliet phối mẫu đơn trắng kem hoặc cẩm tú cầu xanh phấn luôn tạo cảm giác dịu dàng, sang trọng.\n• Với cột mốc kỷ niệm tình yêu sâu đậm: Hồng đỏ nhung Ecuador bông đại gói giấy ca cao trầm và nơ nhung rượu vang là tuyên ngôn nồng nàn nhất.\n• Với bạn bè hoặc đồng nghiệp năng động: Hướng dương phối cúc mắt biếc hay mao lương vàng mật ong mang theo nguồn năng lượng tươi mới cho tuổi mới.\n• Đừng quên vài dòng viết tay trên tấm thiệp giấy mỹ thuật của Tùng Flower — bởi đôi khi lời nhắn ngắn gọn lại được lưu giữ lâu hơn cả đóa hoa.",
                '/assets/img/p03-ribbon.webp',
            ],
            [
                'bon-gio-ruoi-sang-o-cho-hoa-quang-an',
                'chuyen-xuong-hoa',
                '4 giờ 30 sáng ở chợ hoa Quảng An: Hành trình của những đóa hoa đọng sương',
                'Khi phố phường Hà Nội còn chìm trong giấc ngủ, những chuyến xe hoa từ Đà Lạt và vườn Nhật Tân đã thắp sáng cả góc đê Nghi Tàm.',
                "Bốn giờ rưỡi sáng, sương Tây Hồ còn bảng lảng trên mặt đê cũng là lúc người thợ hoa của Tùng Flower có mặt tại chợ đầu mối Quảng An.\n\nDưới ánh đèn vàng ấm, từng bó sen Bách Diệp, loa kèn tháng Tư hay cúc họa mi đầu mùa vẫn còn nguyên lớp sương đêm mát lạnh trên đài lá. Chúng tôi chỉ chọn những cành thân cứng cáp, độ hé nụ vừa đủ để khi trao tới tay người nhận vào buổi trưa, bông hoa mới bắt đầu độ nở đẹp và thơm nhất.\n\nĐó là lý do Tùng Flower không trữ hoa cũ qua nhiều ngày — mỗi đơn hàng là một hành trình bắt đầu từ lúc bình minh.",
                '/assets/img/p01-market.webp',
            ],
            [
                'xu-huong-hop-hoa-hatbox-va-gio-hoa-hien-dai',
                'ngon-ngu-loai-hoa',
                'Vì sao hộp hoa Hatbox kiểu Pháp ngày càng được ưa chuộng khi tặng đối tác?',
                'Tiện lợi khi trưng bày ngay trên bàn làm việc mà không cần tìm bình cắm, hộp mũ hoa tươi là lựa chọn tinh tế cho môi trường công sở.',
                "Không phải văn phòng hay bàn tiệc nào cũng sẵn một chiếc bình có kích thước vừa vặn cho một bó hoa lớn. Hộp hoa Hatbox ra đời từ các tiệm hoa Paris đã giải quyết trọn vẹn bài toán ấy:\n\nBên trong lớp hộp tròn bọc giấy mỹ thuật kem ngà là lớp xốp giữ ẩm chuyên dụng đã pha sẵn dưỡng chất, giúp hoa tự hút nước tươi suốt nhiều ngày. Người nhận chỉ cần đặt ngay lên bàn làm việc, quầy lễ tân hoặc bàn trà phòng khách là không gian đã bừng sáng.\n\nTại Tùng Flower, mỗi hộp hoa đều được phối dáng vòm tự nhiên bất đối xứng nhẹ cùng lá khuynh diệp rủ mềm để giữ trọn vẻ phóng khoáng của hoa tươi nghệ thuật.",
                '/assets/img/p04-delivery.webp',
            ],
        ];

        foreach ($posts as [$slug, $catSlug, $title, $excerpt, $content, $thumb]) {
            Post::updateOrCreate(['slug' => $slug], [
                'post_category_id' => $pCatMap[$catSlug] ?? null,
                'title' => $title,
                'excerpt' => $excerpt,
                'content' => $content,
                'thumbnail' => $thumb,
                'author' => 'Nghệ nhân Tùng Flower',
                'views' => rand(120, 680),
                'active' => true,
            ]);
        }

        // 9. Static Pages
        $pages = [
            [
                'gioi-thieu',
                'Giới thiệu Xưởng hoa Tùng Flower',
                "Thành lập từ năm 2019 tại con phố rợp bóng cây Phan Đình Phùng (Ba Đình, Hà Nội), **Tùng Flower · Flower Atelier** là xưởng hoa tươi thủ công theo đuổi phong cách tự nhiên, tinh tế và giàu cảm xúc.\n\n### Triết lý của chúng tôi\n- **Hoa thật tuyển chọn lúc bình minh:** Kết hợp nguồn hoa bản địa bốn mùa Hà Nội (Quảng An, Tây Hồ, Nhật Tân) cùng hoa nhập khẩu chính ngạch từ Đà Lạt, Hà Lan và Ecuador.\n- **Bó tay độc bản:** Mỗi bó hoa được phối màu giấy lụa, giấy kraft và ruy băng riêng biệt, kèm thiệp viết tay mực nhũ.\n- **Cam kết ảnh thực tế trước khi giao:** Khách hàng luôn nhận được ảnh chụp sản phẩm hoàn thiện tại xưởng trước khi shipper lên đường giao trong vòng 2 giờ.",
                0,
            ],
            [
                'chinh-sach-doi-tra',
                'Chính sách đổi trả & Bảo hành độ tươi 72 giờ',
                "Tại **Tùng Flower**, trải nghiệm trọn vẹn của người tặng và người nhận luôn được đặt lên hàng đầu.\n\n### 1. Cam kết chất lượng khi giao hoa\n- Hoa giao đến đúng mẫu, đúng tông màu và định lượng hoa chính đạt từ 90–100% so với hình ảnh xác nhận trước giờ giao.\n- Tặng kèm thiệp viết tay và hướng dẫn dưỡng hoa chi tiết.\n\n### 2. Đổi mới miễn phí 100% trong các trường hợp\n- Hoa bị dập nát, gãy cành hoặc héo rũ trong quá trình vận chuyển.\n- Giao sai mẫu hoa, sai nội dung thiệp hoặc trễ quá khung giờ cam kết mà không có thông báo trước.\n- Bảo hành độ tươi trong **72 giờ** đối với các dòng hồng nhập khẩu, mẫu đơn và **7 ngày** đối với chậu lan hồ điệp.\n\n### 3. Quy trình hỗ trợ nhanh\nQuý khách chỉ cần chụp ảnh tình trạng hoa và gửi qua hotline/Zalo **0901 234 567** hoặc biểu mẫu Liên hệ trên website trong vòng 4 giờ kể từ lúc nhận hoa để được đổi bó mới ngay trong ngày.",
                1,
            ],
            [
                'huong-dan-mua-hang',
                'Hướng dẫn mua hàng, Áp mã ưu đãi & Thanh toán',
                "Quý khách có thể đặt hoa trực tuyến dễ dàng tại **Tùng Flower** chỉ với 4 bước:\n\n### Bước 1: Chọn mẫu hoa hoặc Tự phối bó riêng\n- Duyệt danh sách tại mục **Cửa hàng** (hỗ trợ lọc theo danh mục, nguồn hoa, khoảng giá) hoặc tự tay chọn từng cành tại **Xưởng tự bó hoa**.\n\n### Bước 2: Kiểm tra Giỏ hàng & Mã khuyến mãi\n- Mở **Giỏ hàng**, điều chỉnh số lượng (hệ thống tự động kiểm tra tồn kho thực tế tại xưởng) và nhập mã ưu đãi như `CHAOHE10` hoặc `TUNG100K`.\n\n### Bước 3: Điền thông tin người nhận & Lời chúc trên thiệp\n- Chọn ngày giao, khung giờ giao, lời chúc viết tay và phương thức thanh toán phù hợp:\n  - **COD:** Thanh toán tiền mặt khi nhận hoa.\n  - **Chuyển khoản ngân hàng (VietQR):** Xác nhận tự động nhanh chóng cho đơn gửi tặng người thân.\n  - **Ví điện tử MoMo / VNPay.**\n\n### Bước 4: Theo dõi trạng thái đơn hàng\n- Thành viên đăng nhập có thể xem toàn bộ lịch sử đơn hàng, chi tiết từng trạng thái (*Chờ xác nhận → Đã xác nhận → Đang giao → Hoàn tất*) và chủ động hủy đơn khi đơn còn ở trạng thái *Chờ xác nhận*.",
                2,
            ],
        ];
        foreach ($pages as [$slug, $title, $content, $sort]) {
            Page::updateOrCreate(['slug' => $slug], [
                'title' => $title,
                'content' => $content,
                'sort' => $sort,
                'active' => true,
            ]);
        }

        // 10. Promotions (Coupons)
        $promos = [
            ['CHAOHE10', 'Ưu đãi 10% đơn hoa đầu tiên', 'percent', 10, 500000, 250000, 200],
            ['TUNG100K', 'Giảm ngay 100.000₫ cho đơn từ 1.200.000₫', 'fixed', 100000, 1200000, null, 100],
            ['VIP200K', 'Đặc quyền khách thân thiết giảm 200.000₫', 'fixed', 200000, 2000000, null, 50],
        ];
        foreach ($promos as [$code, $name, $type, $val, $min, $max, $limit]) {
            Promotion::updateOrCreate(['code' => $code], [
                'name' => $name,
                'type' => $type,
                'value' => $val,
                'min_order_amount' => $min,
                'max_discount' => $max,
                'usage_limit' => $limit,
                'starts_at' => Carbon::now()->subDays(10),
                'expires_at' => Carbon::now()->addMonths(6),
                'active' => true,
            ]);
        }

        // 11. Initial Stock Movement Demo Receipt (if none yet)
        if (StockMovement::count() === 0) {
            $firstBouquets = Bouquet::orderBy('id')->take(3)->get();
            if ($firstBouquets->isNotEmpty()) {
                $mv = StockMovement::create([
                    'code' => 'NK20261201A',
                    'type' => 'in',
                    'partner_name' => 'Đà Lạt Botanical Farm & Holland Flora',
                    'reason' => 'Nhập hoa tươi đầu ngày',
                    'note' => 'Lô hoa sáng sớm đạt chuẩn loại A.',
                    'total_qty' => 30,
                    'total_value' => 24000000,
                    'created_by' => $admin->id,
                ]);
                foreach ($firstBouquets as $bq) {
                    StockMovementItem::create([
                        'stock_movement_id' => $mv->id,
                        'bouquet_id' => $bq->id,
                        'quantity' => 10,
                        'unit_cost' => (int) round($bq->price * 0.55),
                        'stock_after' => $bq->stock,
                    ]);
                }
            }
        }

        // 12. Sample Contact Inquiry
        if (Contact::count() === 0) {
            Contact::create([
                'name' => 'Lê Thu Hà',
                'email' => 'thuha@example.com',
                'phone' => '0934567890',
                'subject' => 'Đặt hoa sự kiện 25 bàn tiệc cuối tuần',
                'message' => 'Chào Tùng Flower, bên mình cần báo giá 25 bình hoa để bàn tông trắng kem - xanh lá bạc cho sự kiện tối thứ Bảy tại khách sạn Metropole.',
                'status' => 'new',
            ]);
        }
    }
}
