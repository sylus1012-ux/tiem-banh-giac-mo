import type { InventoryItem } from '../types';

export type MagicItemCategoryId = 'potions' | 'artifacts' | 'sweets' | 'charms';

export interface MagicItemTabMeta {
  id: 'all' | MagicItemCategoryId;
  label: string;
  shortDesc: string;
}

export interface MagicItemProduct {
  id: string;
  number: number;
  code: string;
  category: MagicItemCategoryId;
  categoryLabel: string;
  name: string;
  subtitle: string;
  description: string;
  magicEffect: string;
  origin: string;
  image: string;
  price: number; // Strictly >= 2500, applies across ALL 3 currencies (Dream, Candy, Star)
  rarity: InventoryItem['rarity'];
  accentTint: string;
}

export const MAGIC_ITEM_TABS: MagicItemTabMeta[] = [
  {
    id: 'all',
    label: 'Tất cả',
    shortDesc: 'Toàn bộ 22 vật phẩm phép thuật trong suốt từ #01 đến #22, mua vĩnh viễn bằng Dream, Candy hoặc Star.',
  },
  {
    id: 'potions',
    label: 'Dược Phẩm & Lọ Phép',
    shortDesc: 'Hũ phép lưu giữ tinh linh, nước hoa trái tim và lọ thuốc pha lê hồi phục năng lượng.',
  },
  {
    id: 'artifacts',
    label: 'Bảo Vật Tinh Tú',
    shortDesc: 'Sổ phép nhật nguyệt, la bàn thiên hà, đồng hồ quả quýt, hộp nhạc đu quay và máy ảnh giấc mơ.',
  },
  {
    id: 'sweets',
    label: 'Kẹo & Thực Phẩm Phép',
    shortDesc: 'Kem que thạch gấu, kẹo mút thỏ đôi, bánh que ngân hà, soda dâu pha lê và sữa vũ trụ.',
  },
  {
    id: 'charms',
    label: 'Bùa Túi & Đồ Chơi Phép',
    shortDesc: 'Túi rút gấu kẹo ngọt, móc khóa gấu dâu, máy gashapon mây sao và máy game cầm tay ánh trăng.',
  },
];

export const MAGIC_ITEMS: MagicItemProduct[] = [
  // =========================================================================
  // TAB 1: Dược Phẩm & Lọ Phép (#01 - #06)
  // =========================================================================
  {
    id: 'magic-01-hamster-jar',
    number: 1,
    code: '#01',
    category: 'potions',
    categoryLabel: 'Dược Phẩm & Lọ Phép',
    name: 'Hũ Phép Hamster Cầu Vồng',
    subtitle: 'Bình thủy tinh nắp sọc pastel kèm thẻ sao N & kẹo mút xoáy',
    description:
      'Chiếc hũ thủy tinh nắp vải sọc cầu vồng thắt nơ cam ngọt ngào, bên trong là bé hamster trắng ú na ú nần cưỡi mây cầu vồng cùng những giọt kẹo dẻo phát sáng.',
    magicEffect: 'Lan tỏa aura cầu vồng may mắn, giúp tinh thần thư thái và ngọt ngào suốt cả ngày.',
    origin: 'Xưởng Thủy Tinh Cầu Vồng',
    image: '/assets/magic-items/magic-01-hamster-jar.webp',
    price: 2500,
    rarity: 'Hiếm',
    accentTint: '#fef3c7',
  },
  {
    id: 'magic-02-strawberry-jar',
    number: 2,
    code: '#02',
    category: 'potions',
    categoryLabel: 'Dược Phẩm & Lọ Phép',
    name: 'Hũ Phép Gấu Dâu Trái Tim',
    subtitle: 'Bình nắp chấm bi đỏ thắt nơ hồng, thẻ tim E & dâu tây chín mọng',
    description:
      'Hũ phép thuật nắp chấm bi dâu tây đỏ rực, cất giữ bé gấu hồng ôm trái tim phát sáng lấp lánh giữa lớp thạch đào trong veo và những quả dâu chín mọng.',
    magicEffect: 'Khuếch đại duyên ngọt ngào và giữ trọn cảm giác ấm áp như vườn dâu ban mai.',
    origin: 'Vườn Dâu Pha Lê',
    image: '/assets/magic-items/magic-02-strawberry-jar.webp',
    price: 2650,
    rarity: 'Hiếm',
    accentTint: '#ffe4e6',
  },
  {
    id: 'magic-03-cat-music-jar',
    number: 3,
    code: '#03',
    category: 'potions',
    categoryLabel: 'Dược Phẩm & Lọ Phép',
    name: 'Hũ Phép Mèo Tai Nghe Bướm Lam',
    subtitle: 'Bình nắp caro tím oải hương thắt nơ xanh & bướm ký tự I',
    description:
      'Bình phép sắc xanh tím dịu mắt với bé mèo trắng đeo tai nghe nốt nhạc đang ngân nga giai điệu giữa những viên kẹo sữa trắng và cánh bướm pha lê.',
    magicEffect: 'Phát ra sóng âm êm dịu xua tan mệt mỏi, tăng cảm hứng sáng tạo và thư giãn.',
    origin: 'Gác Mây Giai Điệu',
    image: '/assets/magic-items/magic-03-cat-music-jar.webp',
    price: 2800,
    rarity: 'Hiếm',
    accentTint: '#e0e7ff',
  },
  {
    id: 'magic-04-selflove-potion',
    number: 4,
    code: '#04',
    category: 'potions',
    categoryLabel: 'Dược Phẩm & Lọ Phép',
    name: 'Lọ Thuốc Tự Yêu Pha Lê Hồng',
    subtitle: 'Chai dược phẩm nắp tinh thể hồng gắn thẻ Self Love & bọt tim',
    description:
      'Lọ thuốc phép màu hồng phấn tinh khiết với nút pha lê cắt giác, cổ chai đính hoa hồng nhỏ và những bọt trái tim lơ lửng mang thông điệp yêu thương bản thân.',
    magicEffect: 'Hồi phục năng lượng tích cực, củng cố sự tự tin và bình yên từ bên trong.',
    origin: 'Hiệu Dược Phẩm Hoa Hồng',
    image: '/assets/magic-items/magic-04-selflove-potion.webp',
    price: 3100,
    rarity: 'Sử Thi',
    accentTint: '#fce7f3',
  },
  {
    id: 'magic-05-rose-perfume',
    number: 5,
    code: '#05',
    category: 'potions',
    categoryLabel: 'Dược Phẩm & Lọ Phép',
    name: 'Lọ Nước Hoa Hoa Hồng Nơ Tim',
    subtitle: 'Chai nước hoa cổ điển vòi xịt bóp hơi, nơ hồng & huy hiệu hoa vàng',
    description:
      'Chiếc lọ nước hoa quý tộc với vòi xịt bóng hơi màu pastel, chiếc nơ hồng thắt tim vàng ở cổ chai cùng đóa hồng tươi nở rộ tỏa ánh sao vàng lấp lánh.',
    magicEffect: 'Lưu hương hoa hồng phép thuật kéo dài, thu hút thiện cảm và vận may bất ngờ.',
    origin: 'Lâu Đài Hương Hoa',
    image: '/assets/magic-items/magic-05-rose-perfume.webp',
    price: 3400,
    rarity: 'Sử Thi',
    accentTint: '#ffe4e6',
  },
  {
    id: 'magic-06-heart-elixir',
    number: 6,
    code: '#06',
    category: 'potions',
    categoryLabel: 'Dược Phẩm & Lọ Phép',
    name: 'Bình Dược Phẩm Trái Tim Pha Lê',
    subtitle: 'Bình hình trái tim viền pha lê hồng, nút đá quý & sóng tiên dược',
    description:
      'Bình tiên dược chế tác hoàn toàn bằng pha lê hình trái tim trong suốt, đỉnh nắp nạm viên hồng ngọc tỏa sáng, chứa làn sóng tinh chất trái tim sóng sánh.',
    magicEffect: 'Bồi bổ sức sống kỳ diệu, nhân đôi niềm vui cho mọi chuyến phiêu lưu trong thị trấn.',
    origin: 'Thánh Điện Pha Lê Hồng',
    image: '/assets/magic-items/magic-06-heart-elixir.webp',
    price: 3900,
    rarity: 'Huyền Thoại',
    accentTint: '#fbcfe8',
  },

  // =========================================================================
  // TAB 2: Bảo Vật Tinh Tú (#07 - #12)
  // =========================================================================
  {
    id: 'magic-07-lavender-teacup',
    number: 7,
    code: '#07',
    category: 'artifacts',
    categoryLabel: 'Bảo Vật Tinh Tú',
    name: 'Tách Trà Phù Thủy Oải Hương',
    subtitle: 'Tách trà pha lê tím đội mũ phù thủy, vầng trăng vàng & bé mèo tím',
    description:
      'Chiếc tách trà phép thuật sắc tím oải hương tỏa ánh trăng tròn ấm áp, vắt mũ phù thủy thắt thẻ Lavender bên vành tách cùng cặp mèo tím đáng yêu giữ sách phép.',
    magicEffect: 'Ủ hương oải hương đưa tâm trí vào giấc ngủ êm ái và khơi nguồn mộng đẹp.',
    origin: 'Trà Quán Nguyệt Tím',
    image: '/assets/magic-items/magic-07-lavender-teacup.webp',
    price: 3300,
    rarity: 'Sử Thi',
    accentTint: '#ede9fe',
  },
  {
    id: 'magic-08-moon-spellbook',
    number: 8,
    code: '#08',
    category: 'artifacts',
    categoryLabel: 'Bảo Vật Tinh Tú',
    name: 'Cuốn Sổ Phép Thuật Nhật Nguyệt',
    subtitle: 'Sổ bìa xanh lam bầu trời đêm đính trăng lưỡi liềm, sao & dây cài xanh',
    description:
      'Cuốn nhật ký ma pháp bìa lam tím huyền bí phủ đầy chòm sao, trăng khuyết, nhãn Adventure và dây đánh dấu ruy-băng tím lưu giữ mọi bí kíp cổ xưa.',
    magicEffect: 'Ghi chép tự động những khoảnh khắc kỳ diệu và khai mở tri thức chiêm tinh.',
    origin: 'Thư Viện Ngân Hà',
    image: '/assets/magic-items/magic-08-moon-spellbook.webp',
    price: 3600,
    rarity: 'Sử Thi',
    accentTint: '#dbeafe',
  },
  {
    id: 'magic-09-star-musicbox',
    number: 9,
    code: '#09',
    category: 'artifacts',
    categoryLabel: 'Bảo Vật Tinh Tú',
    name: 'Hộp Nhạc Đu Quay Tinh Tú',
    subtitle: 'Vòng xoay đu quay mái vòm xanh tím, khóa Sol vàng & bé hamster mây sao',
    description:
      'Hộp nhạc đu quay tinh xảo đính khóa nhạc vàng rực trên mái vòm đêm sao, nơi bé hamster trắng ngồi giữa vòng xoáy mây ngân hà phát ra bản giao hưởng êm đềm.',
    magicEffect: 'Ngân vang khúc nhạc tinh tú giúp không gian xung quanh bừng sáng dịu nhẹ.',
    origin: 'Gánh Xiếc Ánh Sao',
    image: '/assets/magic-items/magic-09-star-musicbox.webp',
    price: 4200,
    rarity: 'Huyền Thoại',
    accentTint: '#e0e7ff',
  },
  {
    id: 'magic-10-galaxy-compass',
    number: 10,
    code: '#10',
    category: 'artifacts',
    categoryLabel: 'Bảo Vật Tinh Tú',
    name: 'La Bàn Thiên Hà Ánh Sao',
    subtitle: 'La bàn nắp gập xanh tím chứa bầu trời sao & kim hoa thị pha lê',
    description:
      'Chiếc la bàn bỏ túi vỏ xanh lam ánh tím có nắp gập in dải ngân hà lấp lánh, mặt số khắc 4 hướng cổ điển cùng mũi kim tinh tú xoay theo ánh trăng.',
    magicEffect: 'Dẫn lối chính xác đến kho báu ẩn giấu và những địa điểm kỳ diệu chưa từng thấy.',
    origin: 'Đài Thiên Văn Hoàng Gia',
    image: '/assets/magic-items/magic-10-galaxy-compass.webp',
    price: 3800,
    rarity: 'Sử Thi',
    accentTint: '#e0e7ff',
  },
  {
    id: 'magic-11-sunmoon-watch',
    number: 11,
    code: '#11',
    category: 'artifacts',
    categoryLabel: 'Bảo Vật Tinh Tú',
    name: 'Đồng Hồ Quả Quýt Nhật Nguyệt',
    subtitle: 'Đồng hồ viền vàng cổ điển chia đôi bầu trời Mặt Trời & Mặt Trăng',
    description:
      'Bảo vật đồng hồ quả quýt vỏ vàng ấm áp mang mặt số La Mã tuyệt mỹ, nửa trên là mặt trời ban mai rực rỡ, nửa dưới là vầng trăng khuyết giữa biển sao đêm.',
    magicEffect: 'Điều hòa nhịp thời gian ngọt ngào, lưu giữ mãi những khoảnh khắc đáng nhớ.',
    origin: 'Tháp Đồng Hồ Hoàng Hôn',
    image: '/assets/magic-items/magic-11-sunmoon-watch.webp',
    price: 4500,
    rarity: 'Huyền Thoại',
    accentTint: '#fef3c7',
  },
  {
    id: 'magic-12-dream-polaroid',
    number: 12,
    code: '#12',
    category: 'artifacts',
    categoryLabel: 'Bảo Vật Tinh Tú',
    name: 'Máy Ảnh Polaroid Giấc Mơ',
    subtitle: 'Máy ảnh chụp lấy liền hồng tím pastel in ngay tấm ảnh gấu ngắm trăng',
    description:
      'Chiếc máy ảnh Polaroid phối màu hồng phấn và xanh tím pastel đính nút tim sao đáng yêu, vừa bấm máy đã in ra bức ảnh bé gấu nhỏ ngắm trăng sao lung linh.',
    magicEffect: 'Chụp lại được cả hình bóng giấc mơ đẹp và biến kỷ niệm thành bưu ảnh phép thuật.',
    origin: 'Tiệm Ảnh Ký Ức Pastel',
    image: '/assets/magic-items/magic-12-dream-polaroid.webp',
    price: 3500,
    rarity: 'Sử Thi',
    accentTint: '#fae8ff',
  },

  // =========================================================================
  // TAB 3: Kẹo & Thực Phẩm Phép (#13 - #17)
  // =========================================================================
  {
    id: 'magic-13-bear-popsicle',
    number: 13,
    code: '#13',
    category: 'sweets',
    categoryLabel: 'Kẹo & Thực Phẩm Phép',
    name: 'Kem Que Thạch Gấu Hồng',
    subtitle: 'Kem que hình mặt gấu thạch hồng trong veo kèm que chân gấu & kẹo đá',
    description:
      'Cây kem thạch vị dâu đào trong suốt long lanh hình khuôn mặt gấu hồng, gắn que gỗ in dấu chân gấu xinh xắn cùng viên đá thạch mỉm cười và kẹo cầu vồng.',
    magicEffect: 'Giải nhiệt tức thì bằng làn gió dâu mát lạnh, không bao giờ tan chảy trong túi đồ.',
    origin: 'Xưởng Kem Pha Lê',
    image: '/assets/magic-items/magic-13-bear-popsicle.webp',
    price: 2550,
    rarity: 'Hiếm',
    accentTint: '#ffe4e6',
  },
  {
    id: 'magic-14-bunny-lollipops',
    number: 14,
    code: '#14',
    category: 'sweets',
    categoryLabel: 'Kẹo & Thực Phẩm Phép',
    name: 'Cặp Kẹo Mút Thỏ Hồng Tím',
    subtitle: 'Bộ đôi kẹo mút thỏ tai dài thắt nơ vị dâu tây & việt quất sữa',
    description:
      'Hai cây kẹo mút tạo hình thỏ bông sinh đôi màu hồng dâu và tím oải hương, cổ thắt nơ xinh xắn với hương vị trái cây ngọt thanh tan nhẹ nơi đầu lưỡi.',
    magicEffect: 'Nhân đôi niềm vui khi chia sẻ cùng bạn đồng hành và tăng độ thân thiện.',
    origin: 'Phố Kẹo Mút Thỏ Ngọc',
    image: '/assets/magic-items/magic-14-bunny-lollipops.webp',
    price: 2500,
    rarity: 'Hiếm',
    accentTint: '#f3e8ff',
  },
  {
    id: 'magic-15-galactic-pokki',
    number: 15,
    code: '#15',
    category: 'sweets',
    categoryLabel: 'Kẹo & Thực Phẩm Phép',
    name: 'Hộp Bánh Que Ngân Hà Pokki',
    subtitle: 'Hộp bánh quy que phủ kem dâu sao băng Galactic Pokki siêu giòn',
    description:
      'Hộp bánh que phiên bản thiên hà rực rỡ sắc xanh hồng cùng những que bánh giòn rụm nhúng kem dâu ngọt lịm, điểm xuyết hạt cốm sao băng phát sáng.',
    magicEffect: 'Mỗi que bánh tiếp thêm năng lượng tinh nghịch và khơi dậy cảm giác háo hức.',
    origin: 'Cửa Tiệm Tạp Hóa Vũ Trụ',
    image: '/assets/magic-items/magic-15-galactic-pokki.webp',
    price: 2700,
    rarity: 'Hiếm',
    accentTint: '#dbeafe',
  },
  {
    id: 'magic-16-strawberry-soda',
    number: 16,
    code: '#16',
    category: 'sweets',
    categoryLabel: 'Kẹo & Thực Phẩm Phép',
    name: 'Lon Soda Dâu Tây Pha Lê',
    subtitle: 'Lon thủy tinh trong suốt đầy ắp lát dâu tây tươi & bọt ga lấp lánh',
    description:
      'Lon soda trong veo nắp bật đỏ rực chứa đầy nước ép dâu tây hồng ngọc, những trái dâu tươi cắt đôi nổi bồng bềnh cùng hàng trăm bọt ga sảng khoái.',
    magicEffect: 'Bật nắp tạo nên âm thanh giòn tan đánh thức sự tỉnh táo và hứng khởi ngay lập tức.',
    origin: 'Quầy Nước Giải Khát Dâu Đỏ',
    image: '/assets/magic-items/magic-16-strawberry-soda.webp',
    price: 2600,
    rarity: 'Hiếm',
    accentTint: '#fee2e2',
  },
  {
    id: 'magic-17-galaxy-milk',
    number: 17,
    code: '#17',
    category: 'sweets',
    categoryLabel: 'Kẹo & Thực Phẩm Phép',
    name: 'Hộp Sữa Ngân Hà & Nova Bun',
    subtitle: 'Combo hộp sữa mây trăng ống hút hồng kèm gói bánh thỏ Nova Bun',
    description:
      'Bộ đôi ăn vặt phép thuật gồm hộp sữa tươi in bầu trời mây trăng hành tinh kèm ống hút hồng cong xinh, đi cùng gói bánh thỏ Nova Bun mềm mịn.',
    magicEffect: 'Bồi bổ năng lượng trọn vẹn như một bữa xế giữa dải ngân hà êm đềm.',
    origin: 'Trạm Sữa Thiên Hà',
    image: '/assets/magic-items/magic-17-galaxy-milk.webp',
    price: 2950,
    rarity: 'Sử Thi',
    accentTint: '#e0f2fe',
  },

  // =========================================================================
  // TAB 4: Bùa Túi & Đồ Chơi Phép (#18 - #22)
  // =========================================================================
  {
    id: 'magic-18-choco-pouch',
    number: 18,
    code: '#18',
    category: 'charms',
    categoryLabel: 'Bùa Túi & Đồ Chơi Phép',
    name: 'Túi Rút Gấu Sô-cô-la Kem Ốc Quế',
    subtitle: 'Túi bùa voan nâu nơ ca-cao đính thẻ sô-cô-la & gấu ôm kem 2 viên',
    description:
      'Chiếc túi rút voan trong suốt thắt nơ nâu ngọt ngào đính thẻ gấu sô-cô-la, bên trong chứa bé gấu trắng ôm kem ốc quế giữa bánh waffle, pudding và kẹo hoa.',
    magicEffect: 'Chiếc túi bùa hút tài lộc ngọt ngào, giữ cho kho kẹo bánh luôn đầy ắp.',
    origin: 'Tiệm Bùa Kẹo Ca-Cao',
    image: '/assets/magic-items/magic-18-choco-pouch.webp',
    price: 3000,
    rarity: 'Sử Thi',
    accentTint: '#fef3c7',
  },
  {
    id: 'magic-19-grape-pouch',
    number: 19,
    code: '#19',
    category: 'charms',
    categoryLabel: 'Bùa Túi & Đồ Chơi Phép',
    name: 'Túi Rút Gấu Thiên Thần Nho Tím',
    subtitle: 'Túi bùa voan tím nơ pastel đính thẻ chùm nho & gấu nháy mắt ôm nho',
    description:
      'Túi bùa phép màu tím oải hương thắt nơ xinh đính thẻ nho tím, cất giữ bé gấu trắng nháy mắt ôm chùm nho mọng nước cùng bánh macaron và cánh tiên nhỏ.',
    magicEffect: 'Che chở bình an nhẹ nhàng và mang tới hương nho thanh mát suốt hành trình.',
    origin: 'Vườn Nho Thiên Thần',
    image: '/assets/magic-items/magic-19-grape-pouch.webp',
    price: 3050,
    rarity: 'Sử Thi',
    accentTint: '#f3e8ff',
  },
  {
    id: 'magic-20-berry-keychain',
    number: 20,
    code: '#20',
    category: 'charms',
    categoryLabel: 'Bùa Túi & Đồ Chơi Phép',
    name: 'Móc Khóa Gấu Dâu Nơ Kẻ Hồng',
    subtitle: 'Móc khóa chuỗi hạt chữ PINKY, nơ caro chân mèo & charm gấu dâu đỏ',
    description:
      'Chiếc móc khóa thủ công nổi bật với móc cài tim hồng, nơ caro đính chân mèo, vòng hạt pastel ghép chữ PINKY kèm charm dâu tây và bé gấu dâu hồng mọng.',
    magicEffect: 'Gắn lên túi đồ tạo tiếng leng keng vui tai và tăng điểm phong cách đáng yêu.',
    origin: 'Xưởng Phụ Kiện Pinky',
    image: '/assets/magic-items/magic-20-berry-keychain.webp',
    price: 3250,
    rarity: 'Sử Thi',
    accentTint: '#fce7f3',
  },
  {
    id: 'magic-21-kirby-gashapon',
    number: 21,
    code: '#21',
    category: 'charms',
    categoryLabel: 'Bùa Túi & Đồ Chơi Phép',
    name: 'Máy Gashapon Kirby Mây Sao',
    subtitle: 'Máy xoay trứng màu hồng pastel chứa đầy bóng mây & gấu hồng mini',
    description:
      'Chiếc máy xoay gashapon thu nhỏ sơn hồng ngọt ngào với tay vặn ngôi sao vàng, khoang kính trong suốt chứa đầy các viên cầu mây sao và bé hồng tròn xoe.',
    magicEffect: 'Mỗi lần xoay nút ngôi sao lại mang tới một niềm bất ngờ nho nhỏ đầy tiếng cười.',
    origin: 'Khu Vui Chơi Mây Hồng',
    image: '/assets/magic-items/magic-21-kirby-gashapon.webp',
    price: 3750,
    rarity: 'Huyền Thoại',
    accentTint: '#fce7f3',
  },
  {
    id: 'magic-22-moon-console',
    number: 22,
    code: '#22',
    category: 'charms',
    categoryLabel: 'Bùa Túi & Đồ Chơi Phép',
    name: 'Máy Game Cầm Tay Trăng Mây',
    subtitle: 'Máy chơi game gập xanh pastel đính trăng vàng, mây hồng & bút cảm ứng',
    description:
      'Máy chơi game cầm tay hai màn hình màu xanh bầu trời mộng mơ, màn hình phát sáng cầu vồng sao băng, điểm vầng trăng khuyết ôm mây hồng cùng bút stylus phép thuật.',
    magicEffect: 'Mở ra thế giới trò chơi không giới hạn, lưu giữ niềm vui tuổi thơ vĩnh cửu.',
    origin: 'Học Viện Trò Chơi Ánh Trăng',
    image: '/assets/magic-items/magic-22-moon-console.webp',
    price: 4100,
    rarity: 'Huyền Thoại',
    accentTint: '#e0f2fe',
  },
];

export const MAGIC_ITEMS_BY_ID = new Map<string, MagicItemProduct>(
  MAGIC_ITEMS.map((item) => [item.id, item])
);
