// Dữ liệu mẫu cho Buổi 1. Tên trường giữ đúng như các bảng trong CSDL / API Laravel v1
// (categories, brands, bouquets -> products, users -> members, orders, order_items ...)
// Buổi 2 thay các mảng này bằng lời gọi API mà không phải sửa giao diện.

// status / active: true là hiển thị, false là ẩn. Shop chỉ hiện bản ghi active; admin hiện tất cả.
export const categories = [
  {
    "id": 1,
    "name": "Bó hoa nghệ thuật",
    "slug": "bo-hoa-nghe-thuat",
    "description": "Những bó hoa gói giấy lụa và giấy mộc thủ công đặc trưng của xưởng.",
    "image": "/assets/img/b01-rose-peony.webp",
    "featured": true,
    "sort": 0,
    "active": true
  },
  {
    "id": 2,
    "name": "Hộp & Giỏ hoa",
    "slug": "hop-gio-hoa",
    "description": "Hộp mũ Paris và giỏ mây đan sang trọng cho sinh nhật, kỷ niệm.",
    "image": "/assets/img/b10-hatbox.webp",
    "featured": true,
    "sort": 1,
    "active": true
  },
  {
    "id": 3,
    "name": "Lan & Hoa khai trương",
    "slug": "lan-khai-truong",
    "description": "Chậu lan hồ điệp và kệ hoa rạng rỡ chúc mừng khởi đầu hanh thông.",
    "image": "/assets/img/o04-orchid-pot.webp",
    "featured": true,
    "sort": 2,
    "active": true
  },
  {
    "id": 4,
    "name": "Hoa cưới cầm tay",
    "slug": "hoa-cuoi-cam-tay",
    "description": "Bó hoa cưới tinh khôi đính ngọc trai dành cho ngày trọng đại.",
    "image": "/assets/img/o03-bridal.webp",
    "featured": true,
    "sort": 3,
    "active": true
  },
  {
    "id": 5,
    "name": "Hoa mùa Hà Nội",
    "slug": "hoa-theo-mua-ha-noi",
    "description": "Cúc họa mi, sen Tây Hồ, loa kèn tháng Tư và đào Nhật Tân theo mùa.",
    "image": "/assets/img/b05-daisy.webp",
    "featured": true,
    "sort": 4,
    "active": true
  }
];

export const brands = [
  {
    "id": 1,
    "name": "Tùng Flower Atelier",
    "slug": "tung-flower-atelier",
    "origin": "Hà Nội",
    "description": "Thiết kế độc bản bó thủ công tại xưởng Ba Đình.",
    "logo": null,
    "sort": 0,
    "active": true
  },
  {
    "id": 2,
    "name": "Ecuador Royal Roses",
    "slug": "ecuador-royal-roses",
    "origin": "Ecuador",
    "description": "Hồng nhập khẩu bông đại từ cao nguyên Andes.",
    "logo": null,
    "sort": 1,
    "active": true
  },
  {
    "id": 3,
    "name": "Đà Lạt Botanical Farm",
    "slug": "dalat-botanical",
    "origin": "Lâm Đồng",
    "description": "Nông trại hoa ôn đới chuẩn GlobalG.A.P tại Đà Lạt.",
    "logo": null,
    "sort": 2,
    "active": true
  },
  {
    "id": 4,
    "name": "Holland Flora",
    "slug": "holland-flora",
    "origin": "Hà Lan",
    "description": "Tulip, mẫu đơn và mao lương nhập khẩu trực tiếp từ Aalsmeer.",
    "logo": null,
    "sort": 3,
    "active": true
  },
  {
    "id": 5,
    "name": "Vườn hoa Quảng An · Nhật Tân",
    "slug": "quang-an-heritage",
    "origin": "Hà Nội",
    "description": "Hoa truyền thống bản địa Tây Hồ & Nhật Tân thu hái lúc tinh mơ.",
    "logo": null,
    "sort": 4,
    "active": true
  }
];

// sale_price: null là không giảm giá; giá thực bán = p.sale_price ?? p.price.
export const products = [
  {
    "id": 1,
    "category_id": 1,
    "brand_id": 4,
    "sku": "TF-F9EB7A",
    "name": "Juliet & Mẫu đơn",
    "slug": "b01-rose-peony",
    "flowers": "Hồng Juliet · Mẫu đơn kem · Bạch đàn",
    "description": "Sự kết hợp kinh điển giữa hồng vườn Juliet cam đào thơm dịu, mẫu đơn trắng kem nở bung như mây và lá bạc Hà Lan thanh mảnh.",
    "price": 1850000,
    "sale_price": 1690000,
    "stock": 28,
    "sold_count": 86,
    "image": "/assets/img/b01-rose-peony.webp",
    "is_new": true,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 2,
    "category_id": 1,
    "brand_id": 4,
    "sku": "TF-872661",
    "name": "Tulip Sớm Mai",
    "slug": "b02-tulip",
    "flowers": "Tulip trắng · Tulip hồng phấn",
    "description": "Mười tám cành tulip trắng và hồng phấn nhập khẩu Hà Lan được gói trong giấy lụa trắng tinh khôi, thắt nơ ruy băng hồng nhạt.",
    "price": 1450000,
    "sale_price": 1290000,
    "stock": 22,
    "sold_count": 64,
    "image": "/assets/img/b02-tulip.webp",
    "is_new": true,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 3,
    "category_id": 1,
    "brand_id": 3,
    "sku": "TF-D66EF2",
    "name": "Cẩm Tú Mây",
    "slug": "b03-hydrangea",
    "flowers": "Cẩm tú cầu xanh · Hồng trắng · Lá bạc",
    "description": "Sắc xanh phấn dịu mát của cẩm tú cầu Đà Lạt phối cùng hồng trắng và lá dusty miller phủ bạc sang trọng.",
    "price": 1250000,
    "sale_price": null,
    "stock": 30,
    "sold_count": 52,
    "image": "/assets/img/b03-hydrangea.webp",
    "is_new": false,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 4,
    "category_id": 1,
    "brand_id": 1,
    "sku": "TF-7C3846",
    "name": "Thu Hà Nội",
    "slug": "b04-dahlia",
    "flowers": "Thược dược đỏ rượu · Hồng vườn phấn · Lá rủ",
    "description": "Bảng màu trầm ấm mùa thu với thược dược đỏ rượu vang, hồng vườn phấn và dền rủ xanh mướt trong lớp giấy ca cao.",
    "price": 1650000,
    "sale_price": 1490000,
    "stock": 18,
    "sold_count": 47,
    "image": "/assets/img/b04-dahlia.webp",
    "is_new": true,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 5,
    "category_id": 4,
    "brand_id": 4,
    "sku": "TF-5DFFB5",
    "name": "Rum Thanh Tao",
    "slug": "b06-calla",
    "flowers": "Rum trắng · Rum hồng phấn",
    "description": "Vẻ đẹp kiến trúc tối giản của những cành hoa rum trắng và hồng phấn thân dài, thắt nơ lụa ngà thanh lịch.",
    "price": 1350000,
    "sale_price": null,
    "stock": 20,
    "sold_count": 31,
    "image": "/assets/img/b06-calla.webp",
    "is_new": false,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 6,
    "category_id": 5,
    "brand_id": 5,
    "sku": "TF-98FCFD",
    "name": "Họa Mi Tháng Mười",
    "slug": "b05-daisy",
    "flowers": "Cúc họa mi · Cỏ lau",
    "description": "Thức quà đặc trưng mỗi độ chớm đông Hà Nội với cúc họa mi trắng nhụy vàng, baby trắng và bông lau mềm gói giấy kraft mộc.",
    "price": 550000,
    "sale_price": 490000,
    "stock": 0,
    "sold_count": 112,
    "image": "/assets/img/b05-daisy.webp",
    "is_new": true,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 7,
    "category_id": 2,
    "brand_id": 1,
    "sku": "TF-355B67",
    "name": "Hộp Mũ Hồng Kem",
    "slug": "b10-hatbox",
    "flowers": "Hộp mũ · Hồng kem · Mẫu đơn",
    "description": "Hộp mũ tròn màu kem ngà kiểu Pháp đầy ắp hồng kem, mẫu đơn hồng phấn và lá khuynh diệp, sẵn sàng trưng bày không cần bình.",
    "price": 1950000,
    "sale_price": 1790000,
    "stock": 16,
    "sold_count": 73,
    "image": "/assets/img/b10-hatbox.webp",
    "is_new": true,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 8,
    "category_id": 1,
    "brand_id": 3,
    "sku": "TF-101331",
    "name": "Nắng Hạ",
    "slug": "b07-sunflower",
    "flowers": "Hướng dương · Cúc pompon · Bạch đàn",
    "description": "Bó hoa hướng dương rực rỡ như nắng sớm kết hợp cúc mắt biếc và lá bạc, gửi gắm nguồn năng lượng tích cực và lời chúc thành công.",
    "price": 950000,
    "sale_price": 850000,
    "stock": 32,
    "sold_count": 58,
    "image": "/assets/img/b07-sunflower.webp",
    "is_new": false,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 9,
    "category_id": 1,
    "brand_id": 2,
    "sku": "TF-186641",
    "name": "Hồng Đỏ Ecuador",
    "slug": "b08-red-rose",
    "flowers": "30 hồng đỏ Ecuador · Bạch đàn",
    "description": "Ba mươi đóa hồng đỏ nhung Ecuador bông đại xếp vòm tròn đầy kiêu hãnh trong giấy ca cao trầm và ruy băng nhung đỏ rượu.",
    "price": 2200000,
    "sale_price": 1990000,
    "stock": 24,
    "sold_count": 94,
    "image": "/assets/img/b08-red-rose.webp",
    "is_new": true,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 10,
    "category_id": 1,
    "brand_id": 1,
    "sku": "TF-7F14F7",
    "name": "Lan Ngọc",
    "slug": "b09-orchid",
    "flowers": "Lan hồ điệp trắng · Hồng chùm",
    "description": "Những cành lan hồ điệp trắng buông rủ mềm mại hòa quyện cùng hồng trắng tinh khôi trên nền giấy lụa kem cao cấp.",
    "price": 2650000,
    "sale_price": null,
    "stock": 14,
    "sold_count": 29,
    "image": "/assets/img/b09-orchid.webp",
    "is_new": false,
    "on_rack": true,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 11,
    "category_id": 5,
    "brand_id": 5,
    "sku": "TF-3B22D1",
    "name": "Sen Tây Hồ",
    "slug": "b11-lotus",
    "flowers": "Sen hồng · Búp sen · Lá sen",
    "description": "Sen hồng Bách Diệp hái sớm tại đầm Tây Hồ còn đọng sương, gói mộc mạc cùng lá sen xanh non và búp sen thơm ngát.",
    "price": 850000,
    "sale_price": null,
    "stock": 26,
    "sold_count": 67,
    "image": "/assets/img/b11-lotus.webp",
    "is_new": false,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 12,
    "category_id": 1,
    "brand_id": 4,
    "sku": "TF-DAF53A",
    "name": "Mật Ong",
    "slug": "b12-ranunculus-gold",
    "flowers": "Mao lương vàng · Cúc La Mã · Cỏ",
    "description": "Sắc vàng mật ong ngọt ngào của mao lương nhiều lớp cánh phối cúc trắng nhỏ và lá bạc tươi mát.",
    "price": 1150000,
    "sale_price": 990000,
    "stock": 20,
    "sold_count": 39,
    "image": "/assets/img/b12-ranunculus-gold.webp",
    "is_new": false,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 13,
    "category_id": 1,
    "brand_id": 1,
    "sku": "TF-6DE1CF",
    "name": "Bánh Kem Pastel",
    "slug": "o01-ranunculus",
    "flowers": "Mao lương mơ · Cát tường · Hoa sáp",
    "description": "Tông cam đào pastel trẻ trung từ mao lương, cát tường kép trắng và hoa thanh liễu hồng nhạt dành riêng cho dịp sinh nhật.",
    "price": 1150000,
    "sale_price": 1050000,
    "stock": 25,
    "sold_count": 44,
    "image": "/assets/img/o01-ranunculus.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 14,
    "category_id": 2,
    "brand_id": 3,
    "sku": "TF-22E0CA",
    "name": "Giỏ Đồng Tiền",
    "slug": "o02-gerbera-basket",
    "flowers": "Đồng tiền cam hồng · Lá xanh · Giỏ mây",
    "description": "Giỏ mây đan thủ công quai cao cắm đầy đồng tiền cam hồng, hồng phấn và baby trắng tươi tắn cho bàn tiệc hoặc mừng khai trương.",
    "price": 1250000,
    "sale_price": null,
    "stock": 19,
    "sold_count": 36,
    "image": "/assets/img/o02-gerbera-basket.webp",
    "is_new": false,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 15,
    "category_id": 4,
    "brand_id": 2,
    "sku": "TF-224EE5",
    "name": "Bó Cưới Ngọc Trai",
    "slug": "o03-bridal",
    "flowers": "Hồng trắng · Cát tường · Ghim ngọc",
    "description": "Bó cưới dáng tròn cổ điển gồm hồng trắng tinh khôi và cát tường trắng, tay cầm quấn lụa tơ tằm đính ghim ngọc trai.",
    "price": 2400000,
    "sale_price": 2190000,
    "stock": 12,
    "sold_count": 28,
    "image": "/assets/img/o03-bridal.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 16,
    "category_id": 3,
    "brand_id": 3,
    "sku": "TF-49EDBE",
    "name": "Lan Khai Trương",
    "slug": "o04-orchid-pot",
    "flowers": "Lan hồ điệp trắng vàng · Chậu men ngọc",
    "description": "Năm cành lan hồ điệp trắng nhụy vàng uốn vòm bề thế trong chậu sứ men ngọc phủ rêu xanh tươi, sang trọng và bền hoa suốt 4–6 tuần.",
    "price": 3200000,
    "sale_price": 2950000,
    "stock": 15,
    "sold_count": 41,
    "image": "/assets/img/o04-orchid-pot.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 17,
    "category_id": 1,
    "brand_id": 3,
    "sku": "TF-DC7705",
    "name": "Cẩm Chướng Phấn",
    "slug": "o05-carnation",
    "flowers": "Cẩm chướng hồng · Baby trắng",
    "description": "Cẩm chướng hồng phấn dịu dàng phối hoa thanh liễu và cát tường kem, thay lời cảm ơn chân thành gửi tặng mẹ và thầy cô.",
    "price": 750000,
    "sale_price": 690000,
    "stock": 35,
    "sold_count": 49,
    "image": "/assets/img/o05-carnation.webp",
    "is_new": false,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 18,
    "category_id": 5,
    "brand_id": 5,
    "sku": "TF-2DB499",
    "name": "Loa Kèn Tháng Tư",
    "slug": "o06-lily",
    "flowers": "Loa kèn trắng · Giấy kraft",
    "description": "Hoa loa kèn trắng tháng Tư thân thẳng thanh tao vừa chớm nở, gói giấy kraft mộc giữ trọn nét thanh lịch phố cổ.",
    "price": 650000,
    "sale_price": null,
    "stock": 28,
    "sold_count": 53,
    "image": "/assets/img/o06-lily.webp",
    "is_new": false,
    "on_rack": false,
    "active": false,
    "created_at": "2026-12-22 07:38:08"
  },
  {
    "id": 19,
    "category_id": 5,
    "brand_id": 5,
    "sku": "TF-D4CA3E",
    "name": "Đào Tết",
    "slug": "o07-peach",
    "flowers": "Cành đào Nhật Tân · Bình gốm",
    "description": "Những cành đào bích Nhật Tân dáng huyền tuyển chọn nhiều nụ và lộc non, cắm sẵn trong bình gốm Bát Tràng.",
    "price": 1800000,
    "sale_price": 1650000,
    "stock": 13,
    "sold_count": 35,
    "image": "/assets/img/o07-peach.webp",
    "is_new": false,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-22 07:38:08"
  },
  // Bài tập 1: 8 sản phẩm thêm để kiểm tra phân trang và bộ lọc.
  {
    "id": 20,
    "category_id": 1,
    "brand_id": 2,
    "sku": "TF-N20RED",
    "name": "Hồng Nhung Mini",
    "slug": "hong-nhung-mini",
    "flowers": "Hồng đỏ Ecuador · Lá bạc",
    "description": "Bó nhỏ mười cành hồng đỏ, gọn tay để tặng trong ngày thường.",
    "price": 690000,
    "sale_price": 590000,
    "stock": 20,
    "sold_count": 18,
    "image": "/assets/img/b08-red-rose.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  },
  {
    "id": 21,
    "category_id": 1,
    "brand_id": 4,
    "sku": "TF-N21TUL",
    "name": "Tulip Ban Mai Mini",
    "slug": "tulip-ban-mai-mini",
    "flowers": "Tulip trắng · Tulip hồng phấn",
    "description": "Bản mini của Tulip Sớm Mai, chín cành gói giấy lụa trắng.",
    "price": 790000,
    "sale_price": null,
    "stock": 16,
    "sold_count": 12,
    "image": "/assets/img/b02-tulip.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  },
  {
    "id": 22,
    "category_id": 2,
    "brand_id": 1,
    "sku": "TF-N22HAT",
    "name": "Hộp Hoa Paris Nhỏ",
    "slug": "hop-hoa-paris-nho",
    "flowers": "Hồng vườn · Cẩm chướng · Khuynh diệp",
    "description": "Hộp mũ cỡ nhỏ đặt vừa bàn làm việc, có sẵn xốp giữ ẩm.",
    "price": 980000,
    "sale_price": 880000,
    "stock": 14,
    "sold_count": 21,
    "image": "/assets/img/b10-hatbox.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  },
  {
    "id": 23,
    "category_id": 2,
    "brand_id": 3,
    "sku": "TF-N23GER",
    "name": "Giỏ Đồng Tiền Nắng",
    "slug": "gio-dong-tien-nang",
    "flowers": "Đồng tiền · Cúc nhỏ · Lá dương xỉ",
    "description": "Giỏ mây hoa đồng tiền nhiều màu, hợp mừng sinh nhật.",
    "price": 850000,
    "sale_price": null,
    "stock": 18,
    "sold_count": 9,
    "image": "/assets/img/o02-gerbera-basket.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  },
  {
    "id": 24,
    "category_id": 3,
    "brand_id": 3,
    "sku": "TF-N24ORC",
    "name": "Lan Hồ Điệp Để Bàn",
    "slug": "lan-ho-diep-de-ban",
    "flowers": "Lan hồ điệp trắng · Chậu sứ",
    "description": "Chậu lan nhỏ để bàn làm việc hoặc quầy lễ tân.",
    "price": 1350000,
    "sale_price": 1190000,
    "stock": 8,
    "sold_count": 15,
    "image": "/assets/img/o04-orchid-pot.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  },
  {
    "id": 25,
    "category_id": 4,
    "brand_id": 4,
    "sku": "TF-N25BRI",
    "name": "Bó Cưới Calla Trắng",
    "slug": "bo-cuoi-calla-trang",
    "flowers": "Calla trắng · Ruy băng lụa",
    "description": "Bó cưới dáng dài tối giản từ hoa calla trắng.",
    "price": 1550000,
    "sale_price": null,
    "stock": 6,
    "sold_count": 7,
    "image": "/assets/img/b06-calla.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  },
  {
    "id": 26,
    "category_id": 5,
    "brand_id": 5,
    "sku": "TF-N26DAI",
    "name": "Cúc Họa Mi Bó Nhỏ",
    "slug": "cuc-hoa-mi-bo-nho",
    "flowers": "Cúc họa mi · Giấy kraft",
    "description": "Bó cúc họa mi đầu đông gói giấy kraft.",
    "price": 350000,
    "sale_price": 290000,
    "stock": 0,
    "sold_count": 40,
    "image": "/assets/img/b05-daisy.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  },
  {
    "id": 27,
    "category_id": 1,
    "brand_id": 3,
    "sku": "TF-N27SUN",
    "name": "Hướng Dương Tốt Nghiệp",
    "slug": "huong-duong-tot-nghiep",
    "flowers": "Hướng dương · Cúc mắt biếc",
    "description": "Bó hướng dương ba bông cho ngày lễ tốt nghiệp.",
    "price": 450000,
    "sale_price": null,
    "stock": 32,
    "sold_count": 26,
    "image": "/assets/img/b07-sunflower.webp",
    "is_new": true,
    "on_rack": false,
    "active": true,
    "created_at": "2026-12-28 08:00:00"
  }
];

export const members = [
  {
    "id": 2,
    "name": "Nguyễn Minh Anh",
    "email": "khachhang@tungflower.vn",
    "phone": "0912345678",
    "address": "18 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
    "status": "active",
    "created_at": "2026-12-22 07:38:09"
  },
  {
    "id": 3,
    "name": "Trần Quang Đức",
    "email": "quangduc@tungflower.vn",
    "phone": "0987654321",
    "address": "42 Xuân Diệu, Tây Hồ, Hà Nội",
    "status": "active",
    "created_at": "2026-12-22 07:38:09"
  },
  {
    "id": 4,
    "name": "Lê Thu Hà",
    "email": "thuha.le@gmail.com",
    "phone": "0912888999",
    "address": "25 Hàng Bông, Hoàn Kiếm, Hà Nội",
    "status": "active",
    "created_at": "2026-11-03 09:15:00"
  },
  {
    "id": 5,
    "name": "Phạm Quốc Dũng",
    "email": "dung.pham@gmail.com",
    "phone": "0934567890",
    "address": "8 Trần Duy Hưng, Cầu Giấy, Hà Nội",
    "status": "active",
    "created_at": "2026-11-12 14:20:00"
  },
  {
    "id": 6,
    "name": "Hoàng Minh Châu",
    "email": "chau.hoang@gmail.com",
    "phone": "0987123456",
    "address": "102 Kim Mã, Ba Đình, Hà Nội",
    "status": "locked",
    "created_at": "2026-11-20 19:05:00"
  },
  {
    "id": 7,
    "name": "Đỗ Thị Lan",
    "email": "lan.do@gmail.com",
    "phone": "0978111222",
    "address": "36 Lạc Long Quân, Tây Hồ, Hà Nội",
    "status": "active",
    "created_at": "2026-12-01 08:40:00"
  }
];

// Trạng thái đơn hàng giống cột orders.status của Laravel; nhãn tiếng Việt lấy từ ORDER_STATUS.
export const ORDER_STATUS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  completed: "Hoàn tất",
  cancelled: "Đã hủy",
};

export const PAYMENT_METHODS = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank_transfer: "Chuyển khoản ngân hàng",
  momo: "Ví MoMo",
};

// Tiệm giao hoa miễn phí nội thành.
export const SHIPPING_FEE = 0;

export const orders = [
  {
    "id": 1,
    "user_id": 2,
    "code": "TF261202001",
    "customer_name": "Nguyễn Minh Anh",
    "customer_phone": "0912345678",
    "customer_email": "khachhang@tungflower.vn",
    "address": "18 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
    "payment_method": "cod",
    "subtotal": 3070000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 3070000,
    "status": "completed",
    "delivery_date": "2026-12-03",
    "delivery_slot": "10:00 – 12:00",
    "note": null,
    "cancel_reason": null,
    "created_at": "2026-12-02 10:12:00"
  },
  {
    "id": 2,
    "user_id": 4,
    "code": "TF261205002",
    "customer_name": "Lê Thu Hà",
    "customer_phone": "0912888999",
    "customer_email": "thuha.le@gmail.com",
    "address": "25 Hàng Bông, Hoàn Kiếm, Hà Nội",
    "payment_method": "bank_transfer",
    "subtotal": 1990000,
    "discount_amount": 199000,
    "promo_code": "CHAOHE10",
    "total": 1791000,
    "status": "completed",
    "delivery_date": "2026-12-06",
    "delivery_slot": "10:00 – 12:00",
    "note": "Giao trước 17h giúp mình.",
    "cancel_reason": null,
    "created_at": "2026-12-05 16:40:00"
  },
  {
    "id": 3,
    "user_id": 5,
    "code": "TF261218003",
    "customer_name": "Phạm Quốc Dũng",
    "customer_phone": "0934567890",
    "customer_email": "dung.pham@gmail.com",
    "address": "8 Trần Duy Hưng, Cầu Giấy, Hà Nội",
    "payment_method": "cod",
    "subtotal": 2950000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 2950000,
    "status": "shipping",
    "delivery_date": "2026-12-19",
    "delivery_slot": "10:00 – 12:00",
    "note": "Lan khai trương cho cửa hàng mới.",
    "cancel_reason": null,
    "created_at": "2026-12-18 09:05:00"
  },
  {
    "id": 4,
    "user_id": 3,
    "code": "TF261220004",
    "customer_name": "Trần Quang Đức",
    "customer_phone": "0987654321",
    "customer_email": "quangduc@tungflower.vn",
    "address": "42 Xuân Diệu, Tây Hồ, Hà Nội",
    "payment_method": "momo",
    "subtotal": 2780000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 2780000,
    "status": "confirmed",
    "delivery_date": "2026-12-22",
    "delivery_slot": "10:00 – 12:00",
    "note": null,
    "cancel_reason": null,
    "created_at": "2026-12-20 20:30:00"
  },
  {
    "id": 5,
    "user_id": 6,
    "code": "TF261221005",
    "customer_name": "Hoàng Minh Châu",
    "customer_phone": "0987123456",
    "customer_email": "chau.hoang@gmail.com",
    "address": "102 Kim Mã, Ba Đình, Hà Nội",
    "payment_method": "cod",
    "subtotal": 2190000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 2190000,
    "status": "pending",
    "delivery_date": "2026-12-24",
    "delivery_slot": "10:00 – 12:00",
    "note": "Bó cưới cầm tay cho cô dâu.",
    "cancel_reason": null,
    "created_at": "2026-12-21 11:00:00"
  },
  {
    "id": 6,
    "user_id": 7,
    "code": "TF261221006",
    "customer_name": "Đỗ Thị Lan",
    "customer_phone": "0978111222",
    "customer_email": "lan.do@gmail.com",
    "address": "36 Lạc Long Quân, Tây Hồ, Hà Nội",
    "payment_method": "bank_transfer",
    "subtotal": 2500000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 2500000,
    "status": "pending",
    "delivery_date": "2026-12-23",
    "delivery_slot": "10:00 – 12:00",
    "note": null,
    "cancel_reason": null,
    "created_at": "2026-12-21 15:45:00"
  },
  {
    "id": 7,
    "user_id": 2,
    "code": "TF261210007",
    "customer_name": "Nguyễn Minh Anh",
    "customer_phone": "0912345678",
    "customer_email": "khachhang@tungflower.vn",
    "address": "18 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
    "payment_method": "cod",
    "subtotal": 1650000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 1650000,
    "status": "cancelled",
    "delivery_date": "2026-12-12",
    "delivery_slot": "10:00 – 12:00",
    "note": "Khách đặt nhầm ngày.",
    "cancel_reason": "Khách đặt nhầm ngày.",
    "created_at": "2026-12-10 08:20:00"
  },
  {
    "id": 8,
    "user_id": 4,
    "code": "TF261128008",
    "customer_name": "Lê Thu Hà",
    "customer_phone": "0912888999",
    "customer_email": "thuha.le@gmail.com",
    "address": "25 Hàng Bông, Hoàn Kiếm, Hà Nội",
    "payment_method": "cod",
    "subtotal": 2760000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 2760000,
    "status": "completed",
    "delivery_date": "2026-11-29",
    "delivery_slot": "10:00 – 12:00",
    "note": null,
    "cancel_reason": null,
    "created_at": "2026-11-28 13:10:00"
  },
  {
    "id": 9,
    "user_id": 2,
    "code": "TF261228009",
    "customer_name": "Nguyễn Minh Anh",
    "customer_phone": "0912345678",
    "customer_email": "khachhang@tungflower.vn",
    "address": "18 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
    "payment_method": "cod",
    "subtotal": 1290000,
    "discount_amount": 0,
    "promo_code": null,
    "total": 1290000,
    "status": "pending",
    "delivery_date": "2026-12-30",
    "delivery_slot": "10:00 – 12:00",
    "note": null,
    "cancel_reason": null,
    "created_at": "2026-12-28 09:20:00"
  }
];

export const orderItems = [
  {
    "id": 1,
    "order_id": 1,
    "bouquet_id": 1,
    "product_name": "Juliet & Mẫu đơn",
    "product_image": "/assets/img/b01-rose-peony.webp",
    "unit_price": 1690000,
    "quantity": 1,
    "line_total": 1690000
  },
  {
    "id": 2,
    "order_id": 1,
    "bouquet_id": 17,
    "product_name": "Cẩm Chướng Phấn",
    "product_image": "/assets/img/o05-carnation.webp",
    "unit_price": 690000,
    "quantity": 2,
    "line_total": 1380000
  },
  {
    "id": 3,
    "order_id": 2,
    "bouquet_id": 9,
    "product_name": "Hồng Đỏ Ecuador",
    "product_image": "/assets/img/b08-red-rose.webp",
    "unit_price": 1990000,
    "quantity": 1,
    "line_total": 1990000
  },
  {
    "id": 4,
    "order_id": 3,
    "bouquet_id": 16,
    "product_name": "Lan Khai Trương",
    "product_image": "/assets/img/o04-orchid-pot.webp",
    "unit_price": 2950000,
    "quantity": 1,
    "line_total": 2950000
  },
  {
    "id": 5,
    "order_id": 4,
    "bouquet_id": 7,
    "product_name": "Hộp Mũ Hồng Kem",
    "product_image": "/assets/img/b10-hatbox.webp",
    "unit_price": 1790000,
    "quantity": 1,
    "line_total": 1790000
  },
  {
    "id": 6,
    "order_id": 4,
    "bouquet_id": 12,
    "product_name": "Mật Ong",
    "product_image": "/assets/img/b12-ranunculus-gold.webp",
    "unit_price": 990000,
    "quantity": 1,
    "line_total": 990000
  },
  {
    "id": 7,
    "order_id": 5,
    "bouquet_id": 15,
    "product_name": "Bó Cưới Ngọc Trai",
    "product_image": "/assets/img/o03-bridal.webp",
    "unit_price": 2190000,
    "quantity": 1,
    "line_total": 2190000
  },
  {
    "id": 8,
    "order_id": 6,
    "bouquet_id": 3,
    "product_name": "Cẩm Tú Mây",
    "product_image": "/assets/img/b03-hydrangea.webp",
    "unit_price": 1250000,
    "quantity": 2,
    "line_total": 2500000
  },
  {
    "id": 9,
    "order_id": 7,
    "bouquet_id": 19,
    "product_name": "Đào Tết",
    "product_image": "/assets/img/o07-peach.webp",
    "unit_price": 1650000,
    "quantity": 1,
    "line_total": 1650000
  },
  {
    "id": 10,
    "order_id": 8,
    "bouquet_id": 2,
    "product_name": "Tulip Sớm Mai",
    "product_image": "/assets/img/b02-tulip.webp",
    "unit_price": 1290000,
    "quantity": 1,
    "line_total": 1290000
  },
  {
    "id": 11,
    "order_id": 8,
    "bouquet_id": 6,
    "product_name": "Họa Mi Tháng Mười",
    "product_image": "/assets/img/b05-daisy.webp",
    "unit_price": 490000,
    "quantity": 3,
    "line_total": 1470000
  },
  {
    "id": 12,
    "order_id": 9,
    "bouquet_id": 2,
    "product_name": "Tulip Sớm Mai",
    "product_image": "/assets/img/b02-tulip.webp",
    "unit_price": 1290000,
    "quantity": 1,
    "line_total": 1290000
  }
];

// Giỏ hàng mẫu: mỗi dòng giống bảng cart_items (product_id, quantity, price).
export const cartItems = [
  {
    "product_id": 1,
    "quantity": 1,
    "price": 1690000
  },
  {
    "product_id": 17,
    "quantity": 2,
    "price": 690000
  }
];

// ---- Dữ liệu cho các trang phần B ----
export const settings = {
  "site_name": "Tùng Flower",
  "tagline": "Flower Atelier",
  "address": "Phố Phan Đình Phùng, Ba Đình, Hà Nội",
  "hotline": "0900000000",
  "email": "hello@tungflower.vn",
  "hours": "7:00 – 21:00 mỗi ngày",
  "zalo": "https://zalo.me/0900000000",
  "facebook": "https://facebook.com/tungflower"
};

export const postCategories = [
  {
    "id": 1,
    "name": "Bí quyết chăm hoa tươi lâu",
    "slug": "bi-quyet-cham-hoa",
    "description": "Mẹo dưỡng nước, cắt gốc và giữ hoa tươi bền suốt 7–10 ngày.",
    "sort": 0,
    "active": true
  },
  {
    "id": 2,
    "name": "Ngôn ngữ các loài hoa",
    "slug": "ngon-ngu-loai-hoa",
    "description": "Ý nghĩa tinh tế đằng sau từng sắc hoa để chọn quà đúng tâm ý.",
    "sort": 1,
    "active": true
  },
  {
    "id": 3,
    "name": "Chuyện từ Xưởng Tùng Flower",
    "slug": "chuyen-xuong-hoa",
    "description": "Nhật ký đón sương chợ hoa Quảng An và hậu trường bó hoa mỗi sáng.",
    "sort": 2,
    "active": true
  }
];

// published_at: null là bản nháp.
export const posts = [
  {
    "id": 1,
    "post_category_id": 1,
    "title": "5 bước dưỡng hoa cắt cành tươi rạng rỡ suốt cả tuần tại nhà",
    "slug": "nam-buoc-giu-hoa-cat-canh-tuoi-suot-tuan",
    "excerpt": "Chỉ với một chiếc kéo sắc, bình thủy tinh sạch và vài nguyên tắc thay nước buổi sáng, bó hoa của bạn sẽ nở trọn vẹn đến từng nụ cuối.",
    "content": "<p>Mỗi bó hoa rời xưởng Tùng Flower đều đã được ngậm nước dưỡng tối thiểu 3 giờ trong phòng mát. Khi đón hoa về nhà, bạn chỉ cần thực hiện 5 bước nhỏ sau để hoa giữ độ tươi lâu nhất:</p><p>1. Rửa thật sạch bình cắm bằng nước ấm để loại bỏ vi khuẩn làm đục nước.<br>2. Dùng dao hoặc kéo bén cắt vát gốc cành một góc 45 độ khoảng 1,5–2 cm dưới vòi nước chảy để mở rộng diện tích hút nước.<br>3. Tỉa bỏ toàn bộ lá nằm dưới mực nước trong bình nhằm tránh lá úng gây mùi.<br>4. Pha gói dưỡng hoa đi kèm theo đúng tỉ lệ và đặt bình ở nơi thoáng mát, tránh nắng gắt trực tiếp hoặc luồng gió điều hòa/quạt thổi thẳng vào cánh hoa.<br>5. Thay nước mới mỗi sáng và cắt lại gốc 0,5 cm sau mỗi 2 ngày.</p>",
    "thumbnail": "/assets/img/p02-conditioning.webp",
    "author": "Nghệ nhân Tùng Flower",
    "views": 123,
    "active": true,
    "created_at": "2026-12-22 07:38:09",
    "published_at": null
  },
  {
    "id": 2,
    "post_category_id": 2,
    "title": "Cách chọn hoa sinh nhật và kỷ niệm đúng gu người nhận",
    "slug": "chon-hoa-sinh-nhat-va-ky-niem-sao-cho-tinh-te",
    "excerpt": "Mỗi sắc hoa mang một nhịp cảm xúc riêng: hồng vườn Juliet ấm áp, cẩm tú cầu xanh dịu mát hay mao lương mật ong rạng rỡ.",
    "content": "<p>Khi tặng hoa, điều chạm tới người nhận đầu tiên chính là bảng màu gợi nhắc đến cá tính của họ:</p><p>• Với người yêu nét thanh lịch cổ điển: Bó hồng vườn Juliet phối mẫu đơn trắng kem hoặc cẩm tú cầu xanh phấn luôn tạo cảm giác dịu dàng, sang trọng.<br>• Với cột mốc kỷ niệm tình yêu sâu đậm: Hồng đỏ nhung Ecuador bông đại gói giấy ca cao trầm và nơ nhung rượu vang là tuyên ngôn nồng nàn nhất.<br>• Với bạn bè hoặc đồng nghiệp năng động: Hướng dương phối cúc mắt biếc hay mao lương vàng mật ong mang theo nguồn năng lượng tươi mới cho tuổi mới.<br>• Đừng quên vài dòng viết tay trên tấm thiệp giấy mỹ thuật của Tùng Flower — bởi đôi khi lời nhắn ngắn gọn lại được lưu giữ lâu hơn cả đóa hoa.</p>",
    "thumbnail": "/assets/img/p03-ribbon.webp",
    "author": "Nghệ nhân Tùng Flower",
    "views": 464,
    "active": true,
    "created_at": "2026-12-22 07:38:09",
    "published_at": "2026-12-22 07:38:09"
  },
  {
    "id": 3,
    "post_category_id": 3,
    "title": "4 giờ 30 sáng ở chợ hoa Quảng An: Hành trình của những đóa hoa đọng sương",
    "slug": "bon-gio-ruoi-sang-o-cho-hoa-quang-an",
    "excerpt": "Khi phố phường Hà Nội còn chìm trong giấc ngủ, những chuyến xe hoa từ Đà Lạt và vườn Nhật Tân đã thắp sáng cả góc đê Nghi Tàm.",
    "content": "<p>Bốn giờ rưỡi sáng, sương Tây Hồ còn bảng lảng trên mặt đê cũng là lúc người thợ hoa của Tùng Flower có mặt tại chợ đầu mối Quảng An.</p><p>Dưới ánh đèn vàng ấm, từng bó sen Bách Diệp, loa kèn tháng Tư hay cúc họa mi đầu mùa vẫn còn nguyên lớp sương đêm mát lạnh trên đài lá. Chúng tôi chỉ chọn những cành thân cứng cáp, độ hé nụ vừa đủ để khi trao tới tay người nhận vào buổi trưa, bông hoa mới bắt đầu độ nở đẹp và thơm nhất.</p><p>Đó là lý do Tùng Flower không trữ hoa cũ qua nhiều ngày — mỗi đơn hàng là một hành trình bắt đầu từ lúc bình minh.</p>",
    "thumbnail": "/assets/img/p01-market.webp",
    "author": "Nghệ nhân Tùng Flower",
    "views": 654,
    "active": true,
    "created_at": "2026-12-22 07:38:09",
    "published_at": "2026-12-22 07:38:09"
  },
  {
    "id": 4,
    "post_category_id": 2,
    "title": "Vì sao hộp hoa Hatbox kiểu Pháp ngày càng được ưa chuộng khi tặng đối tác?",
    "slug": "xu-huong-hop-hoa-hatbox-va-gio-hoa-hien-dai",
    "excerpt": "Tiện lợi khi trưng bày ngay trên bàn làm việc mà không cần tìm bình cắm, hộp mũ hoa tươi là lựa chọn tinh tế cho môi trường công sở.",
    "content": "<p>Không phải văn phòng hay bàn tiệc nào cũng sẵn một chiếc bình có kích thước vừa vặn cho một bó hoa lớn. Hộp hoa Hatbox ra đời từ các tiệm hoa Paris đã giải quyết trọn vẹn bài toán ấy:</p><p>Bên trong lớp hộp tròn bọc giấy mỹ thuật kem ngà là lớp xốp giữ ẩm chuyên dụng đã pha sẵn dưỡng chất, giúp hoa tự hút nước tươi suốt nhiều ngày. Người nhận chỉ cần đặt ngay lên bàn làm việc, quầy lễ tân hoặc bàn trà phòng khách là không gian đã bừng sáng.</p><p>Tại Tùng Flower, mỗi hộp hoa đều được phối dáng vòm tự nhiên bất đối xứng nhẹ cùng lá khuynh diệp rủ mềm để giữ trọn vẻ phóng khoáng của hoa tươi nghệ thuật.</p>",
    "thumbnail": "/assets/img/p04-delivery.webp",
    "author": "Nghệ nhân Tùng Flower",
    "views": 198,
    "active": true,
    "created_at": "2026-12-22 07:38:09",
    "published_at": "2026-12-22 07:38:09"
  }
];

export const pages = [
  {
    "id": 1,
    "title": "Giới thiệu Xưởng hoa Tùng Flower",
    "slug": "gioi-thieu",
    "content": "<p>Thành lập từ năm 2019 tại con phố rợp bóng cây Phan Đình Phùng (Ba Đình, Hà Nội), **Tùng Flower · Flower Atelier** là xưởng hoa tươi thủ công theo đuổi phong cách tự nhiên, tinh tế và giàu cảm xúc.</p><p>### Triết lý của chúng tôi<br>- **Hoa thật tuyển chọn lúc bình minh:** Kết hợp nguồn hoa bản địa bốn mùa Hà Nội (Quảng An, Tây Hồ, Nhật Tân) cùng hoa nhập khẩu chính ngạch từ Đà Lạt, Hà Lan và Ecuador.<br>- **Bó tay độc bản:** Mỗi bó hoa được phối màu giấy lụa, giấy kraft và ruy băng riêng biệt, kèm thiệp viết tay mực nhũ.<br>- **Cam kết ảnh thực tế trước khi giao:** Khách hàng luôn nhận được ảnh chụp sản phẩm hoàn thiện tại xưởng trước khi shipper lên đường giao trong vòng 2 giờ.</p>",
    "sort": 0,
    "active": true
  },
  {
    "id": 2,
    "title": "Chính sách đổi trả & Bảo hành độ tươi 72 giờ",
    "slug": "chinh-sach-doi-tra",
    "content": "<p>Tại **Tùng Flower**, trải nghiệm trọn vẹn của người tặng và người nhận luôn được đặt lên hàng đầu.</p><p>### 1. Cam kết chất lượng khi giao hoa<br>- Hoa giao đến đúng mẫu, đúng tông màu và định lượng hoa chính đạt từ 90–100% so với hình ảnh xác nhận trước giờ giao.<br>- Tặng kèm thiệp viết tay và hướng dẫn dưỡng hoa chi tiết.</p><p>### 2. Đổi mới miễn phí 100% trong các trường hợp<br>- Hoa bị dập nát, gãy cành hoặc héo rũ trong quá trình vận chuyển.<br>- Giao sai mẫu hoa, sai nội dung thiệp hoặc trễ quá khung giờ cam kết mà không có thông báo trước.<br>- Bảo hành độ tươi trong **72 giờ** đối với các dòng hồng nhập khẩu, mẫu đơn và **7 ngày** đối với chậu lan hồ điệp.</p><p>### 3. Quy trình hỗ trợ nhanh<br>Quý khách chỉ cần chụp ảnh tình trạng hoa và gửi qua hotline/Zalo **0901 234 567** hoặc biểu mẫu Liên hệ trên website trong vòng 4 giờ kể từ lúc nhận hoa để được đổi bó mới ngay trong ngày.</p>",
    "sort": 1,
    "active": true
  },
  {
    "id": 3,
    "title": "Hướng dẫn mua hàng, Áp mã ưu đãi & Thanh toán",
    "slug": "huong-dan-mua-hang",
    "content": "<p>Quý khách có thể đặt hoa trực tuyến dễ dàng tại **Tùng Flower** chỉ với 4 bước:</p><p>### Bước 1: Chọn mẫu hoa hoặc Tự phối bó riêng<br>- Duyệt danh sách tại mục **Cửa hàng** (hỗ trợ lọc theo danh mục, nguồn hoa, khoảng giá) hoặc tự tay chọn từng cành tại **Xưởng tự bó hoa**.</p><p>### Bước 2: Kiểm tra Giỏ hàng &amp; Mã khuyến mãi<br>- Mở **Giỏ hàng**, điều chỉnh số lượng (hệ thống tự động kiểm tra tồn kho thực tế tại xưởng) và nhập mã ưu đãi như `CHAOHE10` hoặc `TUNG100K`.</p><p>### Bước 3: Điền thông tin người nhận &amp; Lời chúc trên thiệp<br>- Chọn ngày giao, khung giờ giao, lời chúc viết tay và phương thức thanh toán phù hợp:<br>  - **COD:** Thanh toán tiền mặt khi nhận hoa.<br>  - **Chuyển khoản ngân hàng (VietQR):** Xác nhận tự động nhanh chóng cho đơn gửi tặng người thân.<br>  - **Ví điện tử MoMo / VNPay.**</p><p>### Bước 4: Theo dõi trạng thái đơn hàng<br>- Thành viên đăng nhập có thể xem toàn bộ lịch sử đơn hàng, chi tiết từng trạng thái (*Chờ xác nhận → Đã xác nhận → Đang giao → Hoàn tất*) và chủ động hủy đơn khi đơn còn ở trạng thái *Chờ xác nhận*.</p>",
    "sort": 2,
    "active": true
  }
];

// position: header | footer
export const menus = [
  {
    "id": 1,
    "name": "Trang chủ",
    "url": "/",
    "position": "header",
    "target": "_self",
    "sort": 0,
    "active": true
  },
  {
    "id": 2,
    "name": "Cửa hàng",
    "url": "/products",
    "position": "header",
    "target": "_self",
    "sort": 1,
    "active": true
  },
  {
    "id": 4,
    "name": "Bài viết",
    "url": "/posts",
    "position": "header",
    "target": "_self",
    "sort": 3,
    "active": true
  },
  {
    "id": 5,
    "name": "Giới thiệu",
    "url": "/pages/gioi-thieu",
    "position": "header",
    "target": "_self",
    "sort": 4,
    "active": true
  },
  {
    "id": 6,
    "name": "Liên hệ",
    "url": "/contact",
    "position": "header",
    "target": "_self",
    "sort": 5,
    "active": true
  },
  {
    "id": 7,
    "name": "Giới thiệu xưởng hoa",
    "url": "/pages/gioi-thieu",
    "position": "footer",
    "target": "_self",
    "sort": 0,
    "active": true
  },
  {
    "id": 8,
    "name": "Chính sách đổi trả & bảo hành",
    "url": "/pages/chinh-sach-doi-tra",
    "position": "footer",
    "target": "_self",
    "sort": 1,
    "active": true
  },
  {
    "id": 9,
    "name": "Hướng dẫn mua hàng & thanh toán",
    "url": "/pages/huong-dan-mua-hang",
    "position": "footer",
    "target": "_self",
    "sort": 2,
    "active": true
  }
];

export const banners = [
  {
    "id": 1,
    "title": "Mùa hoa Thu – Đông Hà Nội",
    "subtitle": "Tuyển tập cúc họa mi, mẫu đơn kem và hồng vườn Juliet cắt mới lúc 4:30 sáng.",
    "image": "/assets/img/hero-rose-desk.webp",
    "link_url": "/products",
    "button_text": "Khám phá cửa hàng",
    "position": "hero",
    "sort": 0,
    "active": true
  },
  {
    "id": 2,
    "title": "Bộ sưu tập Quà tặng & Hộp hoa Pháp",
    "subtitle": "Thiết kế hộp mũ lụa kem và giỏ mây đan giao hỏa tốc trong 2 giờ nội thành.",
    "image": "/assets/img/p04-delivery.webp",
    "link_url": "/products?category=hop-gio-hoa",
    "button_text": "Xem hộp & giỏ hoa",
    "position": "hero",
    "sort": 1,
    "active": true
  },
  {
    "id": 3,
    "title": "Tự tay phối bó hoa độc bản",
    "subtitle": "Chọn từng cành hoa yêu thích tại Xưởng tự bó hoa trực tuyến và gửi kèm thiệp viết tay.",
    "image": "/assets/img/p03-ribbon.webp",
    "link_url": "/#build",
    "button_text": "Vào xưởng tự bó",
    "position": "hero",
    "sort": 2,
    "active": true
  }
];

// type: percent (giảm theo %) | fixed (giảm số tiền cố định)
export const promotions = [
  {
    "id": 1,
    "code": "CHAOHE10",
    "name": "Ưu đãi 10% đơn hoa đầu tiên",
    "type": "percent",
    "value": 10,
    "min_order_amount": 500000,
    "max_discount": 250000,
    "usage_limit": 200,
    "used_count": 0,
    "starts_at": "2026-12-12 07:38:09",
    "expires_at": "2027-06-22 07:38:09",
    "active": true
  },
  {
    "id": 2,
    "code": "TUNG100K",
    "name": "Giảm ngay 100.000₫ cho đơn từ 1.200.000₫",
    "type": "fixed",
    "value": 100000,
    "min_order_amount": 1200000,
    "max_discount": null,
    "usage_limit": 100,
    "used_count": 0,
    "starts_at": "2026-12-12 07:38:09",
    "expires_at": "2027-06-22 07:38:09",
    "active": true
  },
  {
    "id": 3,
    "code": "VIP200K",
    "name": "Đặc quyền khách thân thiết giảm 200.000₫",
    "type": "fixed",
    "value": 200000,
    "min_order_amount": 2000000,
    "max_discount": null,
    "usage_limit": 50,
    "used_count": 0,
    "starts_at": "2026-12-12 07:38:09",
    "expires_at": "2027-06-22 07:38:09",
    "active": true
  }
];

export const contacts = [
  {
    "id": 1,
    "name": "Lê Thu Hà",
    "email": "thuha@example.com",
    "phone": "0934567890",
    "subject": "Đặt hoa sự kiện 25 bàn tiệc cuối tuần",
    "message": "Chào Tùng Flower, bên mình cần báo giá 25 bình hoa để bàn tông trắng kem - xanh lá bạc cho sự kiện tối thứ Bảy tại khách sạn Metropole.",
    "status": "new",
    "admin_reply": null,
    "created_at": "2026-12-22 07:38:10"
  },
  {
    "id": 2,
    "name": "Trần Bảo Ngọc",
    "email": "ngoc.tran@gmail.com",
    "phone": "0905123123",
    "subject": "Đặt hoa sự kiện",
    "message": "Mình cần 20 bó hoa nhỏ cho hội nghị ngày 28/12, shop báo giá giúp mình.",
    "status": "new",
    "admin_reply": null,
    "created_at": "2026-12-19 10:00:00"
  },
  {
    "id": 3,
    "name": "Vũ Hải Nam",
    "email": "nam.vu@gmail.com",
    "phone": "0913444555",
    "subject": "Hỏi về hoa cưới",
    "message": "Shop có nhận làm hoa cưới trọn gói không ạ?",
    "status": "replied",
    "admin_reply": "Dạ có ạ, tiệm sẽ gọi lại tư vấn trong hôm nay.",
    "created_at": "2026-12-15 08:30:00"
  }
];

// type: in (phiếu nhập PN...) | out (phiếu xuất PX...)
export const stockMovements = [
  {
    "id": 1,
    "code": "NK20261201A",
    "type": "in",
    "partner_name": "Đà Lạt Botanical Farm & Holland Flora",
    "reason": "Nhập hoa tươi đầu ngày",
    "note": "Lô hoa sáng sớm đạt chuẩn loại A.",
    "total_qty": 30,
    "total_value": 24000000,
    "created_at": "2026-12-22 07:38:09"
  },
  {
    "id": 2,
    "code": "PX2612150001",
    "type": "out",
    "partner_name": null,
    "reason": "Hoa dập hỏng khi vận chuyển",
    "note": "Hủy 6 cành hồng Ecuador",
    "total_qty": 6,
    "total_value": 0,
    "created_at": "2026-12-15 17:00:00"
  }
];

// ---- Các hàm tìm nhanh ----
export function getProductBySlug(slug) {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id) {
  return products.find((p) => p.id === Number(id));
}

export function getCategoryName(id) {
  return categories.find((c) => c.id === id)?.name ?? "";
}

export function getBrandName(id) {
  return brands.find((b) => b.id === id)?.name ?? "";
}

export function effectivePrice(product) {
  return product.sale_price ?? product.price;
}

// Ghép mỗi dòng giỏ hàng với thông tin sản phẩm và thành tiền.
export function getCartLines() {
  return cartItems.map((item) => ({
    ...item,
    product: getProductById(item.product_id),
    subtotal: item.price * item.quantity,
  }));
}

export function getOrderItems(orderId) {
  return orderItems.filter((i) => i.order_id === Number(orderId));
}
