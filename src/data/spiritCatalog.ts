import type { SpiritPet } from '../types';

export const MAX_SPIRITS = 60;

export type SpiritCategory =
  | 'Thú Rừng & Thảo Nguyên'
  | 'Đại Dương & Sông Suối'
  | 'Bầu Trời & Cánh Chim'
  | 'Côn Trùng & Kỳ Bí';

export type SpiritRarity = 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';

export interface SpiritCatalogEntry {
  id: string;
  emoji: string;
  species: string;
  defaultName: string;
  category: SpiritCategory;
  element: string;
  rarity: SpiritRarity;
  color: string;
  personality: string;
  habitat: string;
  favoriteFood: string;
  bio: string;
  skills: string[];
  evolutionNames: [string, string, string];
}

export const SPIRIT_SPECIES_CATALOG: SpiritCatalogEntry[] = [
  {
    id: 'cat-mouse',
    emoji: '🐭',
    species: 'Chuột Nhắt Kem Bơ',
    defaultName: 'Mimi Bơ',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Ánh Sáng',
    rarity: 'Thường',
    color: '#e0ecff',
    personality: 'Nhanh nhẹn, tinh ranh, thích giấu vụn bánh quy dưới gối.',
    habitat: 'Hốc Cây Tiệm Bánh & Vườn Phô Mai',
    favoriteFood: 'Phô mai mật ong & vụn bánh sừng bò',
    bio: 'Bé chuột nhắt có đôi tai hồng phấn luôn rung rinh khi ngửi thấy mùi bánh nướng. Tuy nhỏ xíu nhưng cực kỳ thông minh, hay lén đi gom sao rơi tặng chủ nhân mỗi tối.',
    skills: ['Đánh Hơi Kho Báu', 'Chạy Nhanh Như Gió'],
    evolutionNames: ['Chuột Nhắt Nhỏ', 'Chuột Kem Tinh Nghịch', 'Thủ Lĩnh Chuột Sao'],
  },
  {
    id: 'cat-dolphin',
    emoji: '🐬',
    species: 'Cá Heo Sóng Bạc',
    defaultName: 'Sora Biển',
    category: 'Đại Dương & Sông Suối',
    element: 'Thủy Triều',
    rarity: 'Hiếm',
    color: '#cce7ff',
    personality: 'Vui vẻ, thông minh, hay ca hát bằng tiếng sóng ngân vang.',
    habitat: 'Vịnh Việt Quất & Biển Ánh Trăng',
    favoriteFood: 'Thạch sữa dừa & cá bạc lấp lánh',
    bio: 'Linh thú đại dương mang làn da xanh ngọc lấp lánh như mặt nước sớm mai. Mỗi cú nhảy khỏi mặt sóng của bé đều rắc những giọt cầu vồng giúp xua tan mệt mỏi.',
    skills: ['Vũ Điệu Sóng Bạc', 'Khúc Hát Chữa Lành'],
    evolutionNames: ['Cá Heo Non', 'Cá Heo Cầu Vồng', 'Thần Sóng Lam Ngọc'],
  },
  {
    id: 'cat-bunny',
    emoji: '🐰',
    species: 'Thỏ Kem Dâu Tuyết',
    defaultName: 'Bông Tai Dài',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Ngọt Ngào',
    rarity: 'Thường',
    color: '#ffdbe9',
    personality: 'Dịu dàng, hay ngại ngùng, thích rúc vào lòng mỗi khi trời se lạnh.',
    habitat: 'Đồi Cỏ Bông & Thung Lũng Dâu',
    favoriteFood: 'Cà rốt đường phèn & bánh kem dâu',
    bio: 'Bộ lông mềm mại như kẹo bông gòn cùng đôi tai dài luôn đung đưa theo nhịp nhạc. Bé thỏ thích nhất là chạy nhảy giữa những đám mây hồng và mang lại may mắn ngọt ngào.',
    skills: ['Bước Nhảy Mây Bông', 'Rắc Đường Ánh Sao'],
    evolutionNames: ['Thỏ Bông Nhỏ', 'Thỏ Kem Ánh Trăng', 'Nữ Hoàng Thỏ Ngọc'],
  },
  {
    id: 'cat-jellyfish',
    emoji: '🪼',
    species: 'Sứa Pha Lê Đại Dương',
    defaultName: 'Lumi Sứa',
    category: 'Đại Dương & Sông Suối',
    element: 'Tinh Tú',
    rarity: 'Sử Thi',
    color: '#d9d4ff',
    personality: 'Mơ màng, thanh thoát, tỏa ánh sáng xanh lam dịu mắt vào ban đêm.',
    habitat: 'Hồ Pha Lê Sâu & Rặng San Hô Đêm',
    favoriteFood: 'Giọt sương trăng & bọt biển ngọt',
    bio: 'Trong suốt như một chiếc đèn lồng thủy tinh biết bay lượn giữa không trung. Những xúc tu mềm mại của bé phát ra giai điệu chuông gió êm ái giúp chủ nhân ngủ ngon.',
    skills: ['Đèn Lồng Biển Sâu', 'Hào Quang Pha Lê'],
    evolutionNames: ['Sứa Bọt Biển', 'Sứa Đèn Lồng', 'Tinh Linh Sứa Thiên Hà'],
  },
  {
    id: 'cat-lion',
    emoji: '🦁',
    species: 'Sư Tử Hoàng Kim',
    defaultName: 'Leo Nắng',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Thái Dương',
    rarity: 'Sử Thi',
    color: '#ffe6b8',
    personality: 'Oai phong, trung thành tuyệt đối, nhưng trước chủ nhân lại như mèo lớn.',
    habitat: 'Thảo Nguyên Nắng Vàng',
    favoriteFood: 'Bánh mật ong nướng & thịt nướng thảo mộc',
    bio: 'Sở hữu chiếc bờm vàng rực như ánh mặt trời bình minh. Dù mang khí chất vương giả bảo vệ cả tiệm bánh, bé lại cực kỳ thích được gãi cằm và nằm phơi nắng.',
    skills: ['Tiếng Gầm Thái Dương', 'Khiên Bờm Hoàng Kim'],
    evolutionNames: ['Sư Tử Con', 'Sư Tử Ánh Dương', 'Vua Thảo Nguyên Vàng'],
  },
  {
    id: 'cat-tiger-face',
    emoji: '🐯',
    species: 'Hổ Con Mật Ong',
    defaultName: 'Béo Vằn',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Hỏa Diệm',
    rarity: 'Hiếm',
    color: '#ffe0c2',
    personality: 'Năng động, tò mò, thích rình bắt những chiếc lá bay.',
    habitat: 'Rừng Trúc Nắng Ấm',
    favoriteFood: 'Bánh bao sữa ấm & mật hoa rừng',
    bio: 'Chú hổ con có vệt vằn hình trái tim trên trán và đôi má phúng phính cực đáng yêu. Tuy hay giả vờ gầm gừ ra vẻ dữ tợn nhưng tiếng kêu lại nghe như mèo nhỏ.',
    skills: ['Vồ Mây Tinh Nghịch', 'Tia Lửa Ấm Áp'],
    evolutionNames: ['Hổ Sữa Nhỏ', 'Hổ Vằn Nhiệt Huyết', 'Chiến Hổ Mật Ong'],
  },
  {
    id: 'cat-dog',
    emoji: '🐶',
    species: 'Cún Con Bánh Quy',
    defaultName: 'Bơ Cún',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Ấm Áp',
    rarity: 'Thường',
    color: '#fae4cc',
    personality: 'Quấn chủ, trung thành, luôn vẫy đuôi chào đón mỗi khi bạn mở web.',
    habitat: 'Sân Vườn Tiệm Bánh',
    favoriteFood: 'Bánh quy bơ hình xương & sữa ấm',
    bio: 'Người bạn nhỏ luôn chạy lon ton bên cạnh với ánh mắt long lanh tràn ngập tin yêu. Chỉ cần nghe tiếng bước chân quen thuộc là bé đã vui mừng xoay vòng vòng.',
    skills: ['Vẫy Đuôi Hạnh Phúc', 'Hộ Vệ Trung Thành'],
    evolutionNames: ['Cún Sữa Nhỏ', 'Cún Bánh Quy', 'Khuyển Thần May Mắn'],
  },
  {
    id: 'cat-panda',
    emoji: '🐼',
    species: 'Gấu Trúc Mochi',
    defaultName: 'Pao Trúc',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Mộc',
    rarity: 'Hiếm',
    color: '#e6f2ea',
    personality: 'Lười biếng dễ thương, tròn ủng, thích lăn tròn hơn là đi bộ.',
    habitat: 'Rừng Trúc Sương Mờ',
    favoriteFood: 'Măng non hấp đường & bánh mochi trà xanh',
    bio: 'Bé gấu trúc mũm mĩm có sở thích ăn bánh mochi rồi ngủ trưa trên ngọn trúc. Đôi mắt tròn xoe đen láy của bé luôn khiến bất kỳ ai nhìn thấy cũng phải mỉm cười.',
    skills: ['Lăn Tròn Mochi', 'Giấc Ngủ Chữa Lành'],
    evolutionNames: ['Gấu Trúc Bông', 'Gấu Trúc Trà Xanh', 'Đại Sư Mochi Rừng Trúc'],
  },
  {
    id: 'cat-koala',
    emoji: '🐨',
    species: 'Gấu Túi Mây Xám',
    defaultName: 'Koko Mây',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Phong',
    rarity: 'Thường',
    color: '#e3e8f0',
    personality: 'Điềm tĩnh, mê ôm ấp, ngủ tới 18 tiếng mỗi ngày nhưng luôn lắng nghe bạn.',
    habitat: 'Rừng Bạch Đàn Bạc',
    favoriteFood: 'Lá bạch đàn mật & kẹo bạc hà',
    bio: 'Bé gấu túi luôn ôm chặt cành cây mềm và tỏa ra hương thơm thảo mộc dịu nhẹ. Khi bạn căng thẳng, chỉ cần bé ôm lấy cánh tay là mọi muộn phiền đều tan biến.',
    skills: ['Cái Ôm Bạch Đàn', 'Làn Gió Êm Dịu'],
    evolutionNames: ['Koala Nhỏ', 'Koala Gió Mây', 'Hiền Giả Rừng Bạc'],
  },
  {
    id: 'cat-polar-bear',
    emoji: '🐻‍❄️',
    species: 'Gấu Bắc Cực Tuyết Sữa',
    defaultName: 'Băng Bông',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Băng Tuyết',
    rarity: 'Sử Thi',
    color: '#d8f1ff',
    personality: 'Hiền lành, mát lạnh dễ chịu, thích làm kem tuyết tặng bạn bè.',
    habitat: 'Đảo Băng Pha Lê & Cực Quang',
    favoriteFood: 'Kem việt quất tuyết & cá hồi ngọt',
    bio: 'Bộ lông trắng tinh khiết lấp lánh ánh cực quang như tuyết đầu mùa. Tuy sống ở miền băng giá nhưng trái tim của bé lại vô cùng ấm áp và thích đắp người tuyết.',
    skills: ['Mưa Tuyết Kem Sữa', 'Ánh Cực Quang Dịu Dàng'],
    evolutionNames: ['Gấu Tuyết Con', 'Gấu Pha Lê Băng', 'Bắc Cực Thần Gấu'],
  },
  {
    id: 'cat-bear',
    emoji: '🐻',
    species: 'Gấu Nâu Socola',
    defaultName: 'Choco Gấu',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Thổ',
    rarity: 'Thường',
    color: '#ebd7c7',
    personality: 'Đáng tin cậy, ấm áp như chiếc gối bông khổng lồ, siêu mê mật ong.',
    habitat: 'Rừng Thông Mật Ngọt',
    favoriteFood: 'Bánh socola nóng & hũ mật ong rừng',
    bio: 'Bé gấu nâu có mùi thơm thoang thoảng của cacao và mật ong rừng. Bé luôn sẵn sàng che chở cho những linh thú nhỏ hơn và chia sẻ chiếc bánh cuối cùng với chủ nhân.',
    skills: ['Cái Ôm Socola', 'Hũ Mật Thần Kỳ'],
    evolutionNames: ['Gấu Nâu Nhỏ', 'Gấu Mật Ong', 'Hộ Vệ Rừng Thông'],
  },
  {
    id: 'cat-wolf',
    emoji: '🐺',
    species: 'Sói Bạc Ánh Trăng',
    defaultName: 'Luna Sói',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Nguyệt Quang',
    rarity: 'Sử Thi',
    color: '#dce3f7',
    personality: 'Lạnh lùng bên ngoài nhưng cực kỳ bảo vệ và dịu dàng với riêng chủ nhân.',
    habitat: 'Đỉnh Đồi Trăng Bạc',
    favoriteFood: 'Bánh việt quất đêm & súp ấm thảo mộc',
    bio: 'Sở hữu bộ lông xám bạc mềm mượt ánh lên sắc xanh dưới trăng tròn. Bé sói luôn âm thầm canh giấc ngủ cho bạn, chỉ cần một cái xoa đầu là chiếc đuôi lại khẽ đung đưa.',
    skills: ['Tiếng Hú Trăng Rằm', 'Bước Chân Ngân Hà'],
    evolutionNames: ['Sói Con Bạc', 'Sói Đêm Nguyệt Quang', 'Lang Vương Ánh Trăng'],
  },
  {
    id: 'cat-fox',
    emoji: '🦊',
    species: 'Cáo Đỏ Hoa Đào',
    defaultName: 'Kitsune Đào',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Gió Xuân',
    rarity: 'Hiếm',
    color: '#ffe0cc',
    personality: 'Lém lỉnh, khéo léo, thích làm trò ảo thuật bằng lá hoa rơi.',
    habitat: 'Đền Hoa Anh Đào & Rừng Lá Phong',
    favoriteFood: 'Đậu phụ chiên ngọt & bánh hoa đào',
    bio: 'Chiếc đuôi bông xù to gấp đôi thân người luôn quấn quanh để giữ ấm. Bé cáo nổi tiếng thông minh, hay nghĩ ra những trò đùa dễ thương khiến tiệm bánh rộn ràng tiếng cười.',
    skills: ['Vũ Điệu Cánh Hoa', 'Hồ Ly Chúc Phúc'],
    evolutionNames: ['Cáo Con Đuôi Bông', 'Cáo Hoa Đào', 'Cửu Vĩ Mùa Xuân'],
  },
  {
    id: 'cat-moose',
    emoji: '🫎',
    species: 'Nai Sừng Tấm Rừng Sương',
    defaultName: 'Lộc Rừng',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Rừng Xanh',
    rarity: 'Sử Thi',
    color: '#d9eadb',
    personality: 'Trầm tĩnh, điềm đạm, mang vẻ đẹp huyền bí của khu rừng cổ tích.',
    habitat: 'Thung Lũng Sương Mai & Hồ Băng Xanh',
    favoriteFood: 'Quả việt quất rừng & rêu ngọt phát sáng',
    bio: 'Đôi gạc lớn của bé đôi khi nở ra những bông hoa xanh li ti vào buổi sớm. Bé nai đi qua đâu là cỏ cây hoa lá lại tươi tốt, mang đến sự bình yên dịu dàng.',
    skills: ['Gạc Hoa Thần Rừng', 'Sương Mai Thanh Tịnh'],
    evolutionNames: ['Nai Rừng Non', 'Nai Gạc Hoa Xanh', 'Thần Lộc Rừng Cổ Tích'],
  },
  {
    id: 'cat-snake',
    emoji: '🐍',
    species: 'Rắn Ngọc Lục Bảo',
    defaultName: 'Jade Rắn',
    category: 'Côn Trùng & Kỳ Bí',
    element: 'Lục Bảo',
    rarity: 'Hiếm',
    color: '#ccf5dc',
    personality: 'Tinh tế, thích quấn nhẹ quanh cổ tay chủ nhân như chiếc vòng ngọc.',
    habitat: 'Vườn Thảo Dược Ngọc Bích',
    favoriteFood: 'Trái cây nhiệt đới ngọt & mật hoa lan',
    bio: 'Lớp vảy xanh ngọc bóng mịn óng ánh dưới nắng sớm, hoàn toàn hiền hòa và cực kỳ sạch sẽ. Bé rắn có khả năng cảm nhận thảo dược quý và xua đuổi điều không may.',
    skills: ['Vòng Ngọc Hộ Mệnh', 'Hương Thảo Dược'],
    evolutionNames: ['Rắn Ngọc Bé', 'Lục Bảo Linh Xà', 'Thánh Xà Vườn Ngọc'],
  },
  {
    id: 'cat-turtle',
    emoji: '🐢',
    species: 'Rùa Rêu Cổ Đại',
    defaultName: 'Cụ Rùa Xanh',
    category: 'Đại Dương & Sông Suối',
    element: 'Thổ & Thủy',
    rarity: 'Thường',
    color: '#d5f2df',
    personality: 'Chậm rãi, kiên nhẫn, luôn giữ bình tĩnh trong mọi tình huống.',
    habitat: 'Ao Sen Pha Lê & Suối Đá Rêu',
    favoriteFood: 'Rau diếp giòn & dâu tây chín mọng',
    bio: 'Trên chiếc mai xinh xắn của bé mọc một khu vườn hoa nhỏ li ti. Dù bước đi thong thả nhưng bé chưa bao giờ bỏ cuộc, luôn mang lại cảm giác an tâm vững chãi.',
    skills: ['Mai Ngọc Bất Hoại', 'Khu Vườn Di Động'],
    evolutionNames: ['Rùa Con Mai Xanh', 'Rùa Vườn Hoa', 'Huyền Vũ Cổ Đại'],
  },
  {
    id: 'cat-crocodile',
    emoji: '🐊',
    species: 'Cá Sấu Đầm Pha Lê',
    defaultName: 'Croco Xanh',
    category: 'Đại Dương & Sông Suối',
    element: 'Thủy',
    rarity: 'Hiếm',
    color: '#c9f0d6',
    personality: 'Nhìn có vẻ ngầu nhưng thực ra siêu thích được đánh răng và nằm phơi nắng.',
    habitat: 'Đầm Sen Ngọc & Sông Xanh',
    favoriteFood: 'Bánh cá nướng & dưa hấu mát lạnh',
    bio: 'Chú cá sấu nhỏ với nụ cười lộ răng cực kỳ thân thiện. Bé hay nằm nổi lềnh bềnh trên mặt hồ cho các chú chim nhỏ đậu lên mũi nghỉ chân.',
    skills: ['Cú Đớp Bọt Nước', 'Lớp Giáp Ngọc Bích'],
    evolutionNames: ['Cá Sấu Nhỏ', 'Cá Sấu Đầm Ngọc', 'Long Ngạc Pha Lê'],
  },
  {
    id: 'cat-ram',
    emoji: '🐏',
    species: 'Cừu Bông Mây Trắng',
    defaultName: 'Bông Cừu',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Mây Trời',
    rarity: 'Thường',
    color: '#f2efff',
    personality: 'Hiền hậu, mơ mộng, bộ lông mềm đến mức ai cũng muốn tựa đầu ngủ.',
    habitat: 'Đồi Cỏ Gió Mây',
    favoriteFood: 'Cỏ ba lá ngọt & bánh kem vani',
    bio: 'Linh thú cừu bông mang cặp sừng xoắn vàng nhạt cực kỳ quý phái. Mỗi đêm bé lại đếm sao cùng chủ nhân, rải bụi mây êm ái mang đến những giấc mơ đẹp nhất.',
    skills: ['Gối Mây Ru Ngủ', 'Vũ Điệu Cừu Bông'],
    evolutionNames: ['Cừu Non Bông', 'Cừu Sừng Vàng', 'Bạch Dương Tinh Tú'],
  },
  {
    id: 'cat-monkey',
    emoji: '🐒',
    species: 'Khỉ Nhỏ Tinh Nghịch',
    defaultName: 'Kiki Chuối',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Phong',
    rarity: 'Thường',
    color: '#fae3c6',
    personality: 'Hiếu động, hài hước, lúc nào cũng có trò vui để chọc bạn cười.',
    habitat: 'Khu Rừng Trái Cây Nhiệt Đới',
    favoriteFood: 'Bánh chuối nướng caramel & dừa tươi',
    bio: 'Đuôi dài khéo léo có thể vừa đu cành cây vừa tung hứng ba quả chuối cùng lúc. Bé khỉ nhỏ cực kỳ nhanh trí và là cây hài số một của cả Góc Linh Thú.',
    skills: ['Tung Hứng Vui Nhộn', 'Nhào Lộn Tán Cây'],
    evolutionNames: ['Khỉ Con Nhanh Nhẹn', 'Khỉ Xiếc Rừng Xanh', 'Mỹ Hầu Vương Nhí'],
  },
  {
    id: 'cat-elephant',
    emoji: '🐘',
    species: 'Voi Xanh Mây Trời',
    defaultName: 'Dumbo Xanh',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Thủy & Mây',
    rarity: 'Hiếm',
    color: '#d9ecff',
    personality: 'Hiền lành, trí nhớ siêu phàm, hay dùng vòi phun cầu vồng tưới hoa.',
    habitat: 'Thảo Nguyên Hoa Cẩm Tú Cầu',
    favoriteFood: 'Mía ngọt, táo đỏ & bánh việt quất',
    bio: 'Đôi tai to rộng của chú voi con vẫy vẫy như hai chiếc quạt gió mát rượi. Bé luôn ghi nhớ mọi ngày kỷ niệm của chủ nhân và rất thích giúp tưới nước cho vườn hoa.',
    skills: ['Vòi Phun Cầu Vồng', 'Bước Chân Kiên Cố'],
    evolutionNames: ['Voi Sữa Nhỏ', 'Voi Mây Cẩm Tú', 'Tượng Thần Hạnh Phúc'],
  },
  {
    id: 'cat-zebra',
    emoji: '🦓',
    species: 'Ngựa Vằn Sao Đêm',
    defaultName: 'Zebi Sọc',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Tốc Độ',
    rarity: 'Hiếm',
    color: '#e8e8f5',
    personality: 'Phóng khoáng, sành điệu, thích chạy đua cùng những cơn gió.',
    habitat: 'Đồng Cỏ Ánh Sao',
    favoriteFood: 'Cỏ ngọt sớm mai & đường viên',
    bio: 'Bộ lông sọc đen trắng độc đáo không trùng lặp với bất kỳ ai, điểm xuyết ánh sao lấp lánh mỗi khi phi nước đại. Bé ngựa vằn yêu thích tự do và luôn tràn đầy năng lượng.',
    skills: ['Phi Nước Đại Ánh Sao', 'Vằn Ảo Ảnh'],
    evolutionNames: ['Ngựa Vằn Nhỏ', 'Ngựa Vằn Gió Đêm', 'Chiến Mã Ngân Hà'],
  },
  {
    id: 'cat-giraffe',
    emoji: '🦒',
    species: 'Hươu Cao Cổ Nắng Mai',
    defaultName: 'Gigi Cao',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Ánh Dương',
    rarity: 'Hiếm',
    color: '#fff0c2',
    personality: 'Dịu dàng, thích ngắm cảnh từ trên cao và hái những trái ngọt nhất trên ngọn cây.',
    habitat: 'Rừng Keo Hoàng Hôn',
    favoriteFood: 'Lá non đỉnh cây & bánh mật ong',
    bio: 'Nhờ chiếc cổ cao thanh thoát, bé có thể với tới cả những đám mây thấp lững lờ trôi. Bé luôn là người đầu tiên nhìn thấy cầu vồng xuất hiện sau cơn mưa.',
    skills: ['Tầm Nhìn Chạm Mây', 'Hái Sao Trên Cao'],
    evolutionNames: ['Hươu Nhỏ Nắng Mai', 'Hươu Chạm Mây', 'Thiên Lộc Ánh Dương'],
  },
  {
    id: 'cat-leopard',
    emoji: '🐆',
    species: 'Báo Đốm Hoàng Hôn',
    defaultName: 'Pardi Vàng',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Lôi Điện',
    rarity: 'Sử Thi',
    color: '#ffe5bd',
    personality: 'Nhanh nhẹn, uyển chuyển, thích nằm vắt vẻo trên cành cây cao ngắm trời.',
    habitat: 'Đồi Hoàng Hôn & Rừng Vàng',
    favoriteFood: 'Bánh cá hồi & sữa tươi ấm',
    bio: 'Chuyển động nhẹ nhàng không phát ra một tiếng động với bộ lông đốm hoa mai tuyệt đẹp. Bé báo cực kỳ thanh lịch và có tốc độ chớp nhoáng khi đi tìm vật phẩm.',
    skills: ['Tia Chớp Hoàng Hôn', 'Bước Chân Lặng Lẽ'],
    evolutionNames: ['Báo Đốm Nhỏ', 'Báo Đốm Chớp Nhoáng', 'Ảnh Báo Hoàng Hôn'],
  },
  {
    id: 'cat-tiger',
    emoji: '🐅',
    species: 'Mãnh Hổ Rừng Xanh',
    defaultName: 'Hổ Phong',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Phong & Hỏa',
    rarity: 'Sử Thi',
    color: '#ffd9b3',
    personality: 'Dũng mãnh, hào hiệp, luôn bảo vệ cả khu vườn khỏi mọi cơn ác mộng.',
    habitat: 'Rừng Đại Ngàn Huyền Bí',
    favoriteFood: 'Bánh nướng thảo mộc & súp gừng mật',
    bio: 'Dáng đi oai vệ cùng những đường vằn đen tuyền sắc nét. Dù là chúa sơn lâm oai phong, trước mặt bạn bé vẫn ngoan ngoãn nằm cuộn tròn như một chú mèo khổng lồ.',
    skills: ['Hổ Khiếu Phong Vân', 'Uy Nghiêm Sơn Lâm'],
    evolutionNames: ['Hổ Rừng Non', 'Hổ Vằn Đại Ngàn', 'Bạch Hổ Hoàng Kim'],
  },
  {
    id: 'cat-badger',
    emoji: '🦡',
    species: 'Lửng Mật Rừng Sâu',
    defaultName: 'Baji Lửng',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Thổ',
    rarity: 'Hiếm',
    color: '#e5e7eb',
    personality: 'Can đảm không biết sợ là gì, chăm chỉ đào hang tìm khoáng thạch quý.',
    habitat: 'Đồi Đất Đỏ & Hang Đá Pha Lê',
    favoriteFood: 'Mật ong hoa dại & hạt dẻ rang',
    bio: 'Chú lửng nhỏ với vệt lông trắng đen cực cá tính và tinh thần quả cảm đáng nể. Bé rất giỏi tìm những viên đá lấp lánh ẩn sâu dưới lòng đất tặng cho chủ nhân.',
    skills: ['Đào Tìm Kho Báu', 'Tinh Thần Bất Khuất'],
    evolutionNames: ['Lửng Con Dũng Cảm', 'Lửng Mật Thợ Mỏ', 'Chiến Lửng Pha Lê'],
  },
  {
    id: 'cat-hedgehog',
    emoji: '🦔',
    species: 'Nhím Gai Hạt Dẻ',
    defaultName: 'Suni Nhím',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Mộc',
    rarity: 'Thường',
    color: '#f2decb',
    personality: 'Hơi rụt rè lúc mới gặp, nhưng khi quen rồi lại siêu tình cảm và thích cuộn tròn trong lòng bàn tay.',
    habitat: 'Thảm Lá Thu & Vườn Hạt Dẻ',
    favoriteFood: 'Táo giòn, hạt dẻ nướng & bánh quy quế',
    bio: 'Khi giật mình bé sẽ cuộn tròn thành quả bóng hạt dẻ bé xíu, nhưng với chủ nhân thì những chiếc gai lại mềm rũ xuống để bạn tha hồ vuốt ve.',
    skills: ['Quả Cầu Hạt Dẻ', 'Thu Thập Quả Rừng'],
    evolutionNames: ['Nhím Bé Xíu', 'Nhím Hạt Dẻ', 'Nhím Tinh Linh Mùa Thu'],
  },
  {
    id: 'cat-otter',
    emoji: '🦦',
    species: 'Rái Cá Suối Bạc',
    defaultName: 'Otti Sỏi',
    category: 'Đại Dương & Sông Suối',
    element: 'Thủy',
    rarity: 'Hiếm',
    color: '#d8eefa',
    personality: 'Siêu tình cảm, luôn cầm theo viên sỏi may mắn yêu thích và thích nắm tay khi ngủ.',
    habitat: 'Suối Bạc Trong Veo',
    favoriteFood: 'Bánh sò kem & cá nhỏ nướng muối',
    bio: 'Chú rái cá có chiếc túi da bí mật dưới cánh tay để cất viên đá đẹp nhất mình nhặt được. Bé thích nằm ngửa trôi trên dòng suối và nắm tay chủ nhân để không bị trôi mất.',
    skills: ['Viên Sỏi May Mắn', 'Bơi Ngửa Thư Giãn'],
    evolutionNames: ['Rái Cá Non', 'Rái Cá Suối Bạc', 'Thủy Linh Rái Cá'],
  },
  {
    id: 'cat-bat',
    emoji: '🦇',
    species: 'Dơi Nhỏ Đêm Tím',
    defaultName: 'Vampi Dâu',
    category: 'Côn Trùng & Kỳ Bí',
    element: 'Bóng Đêm',
    rarity: 'Hiếm',
    color: '#e5d9ff',
    personality: 'Thích ngủ ngược trên cành hoa, mê trái cây ngọt hơn bất cứ thứ gì.',
    habitat: 'Tháp Đồng Hồ Ánh Trăng',
    favoriteFood: 'Nho tím, việt quất & thạch mâm xôi',
    bio: 'Đôi cánh dơi bé xíu giống như chiếc áo choàng nhung tím đáng yêu. Bé chỉ thích uống nước ép việt quất và hay bay lượn quanh đèn lồng mỗi khi màn đêm buông xuống.',
    skills: ['Sóng Âm Dẫn Đường', 'Áo Choàng Đêm Sao'],
    evolutionNames: ['Dơi Trái Cây Nhỏ', 'Dơi Nhung Tím', 'Bá Tước Dơi Ánh Trăng'],
  },
  {
    id: 'cat-swan',
    emoji: '🦢',
    species: 'Thiên Nga Tuyết Trắng',
    defaultName: 'Bạch Nga',
    category: 'Bầu Trời & Cánh Chim',
    element: 'Băng & Thủy',
    rarity: 'Sử Thi',
    color: '#eaf4ff',
    personality: 'Thanh tao, kiêu kỳ nhẹ nhàng nhưng cực kỳ chung thủy và dịu dàng.',
    habitat: 'Hồ Thiên Nga Sương Lam',
    favoriteFood: 'Hạt sen ngọt & bánh kem thiên thần',
    bio: 'Bộ lông trắng muốt như mây trời cùng dáng lướt trên mặt hồ đẹp tựa một điệu múa ba-lê. Mỗi chiếc lông vũ bé để lại đều tỏa sáng lấp lánh mang theo lời chúc bình an.',
    skills: ['Vũ Điệu Hồ Băng', 'Lông Vũ Tuyết Trắng'],
    evolutionNames: ['Thiên Nga Nhỏ', 'Thiên Nga Sương Lam', 'Nữ Hoàng Hồ Tuyết'],
  },
  {
    id: 'cat-chick',
    emoji: '🐥',
    species: 'Gà Con Bông Vàng',
    defaultName: 'Chíp Bông',
    category: 'Bầu Trời & Cánh Chim',
    element: 'Nắng Sớm',
    rarity: 'Thường',
    color: '#fff6c4',
    personality: 'Líu lo suốt cả ngày, chạy lon ton theo sát gót chân bạn không rời.',
    habitat: 'Nông Trại Nắng Mai',
    favoriteFood: 'Hạt kê mật ong & bánh bông lan trứng',
    bio: 'Quả cầu lông vàng ươm mềm mịn luôn kêu “chíp chíp” cổ vũ bạn mỗi sáng thức dậy. Dù đôi cánh còn bé xíu nhưng bé luôn cố gắng đập cánh thật hăng say.',
    skills: ['Chíp Chíp Cổ Vũ', 'Tia Nắng Bình Minh'],
    evolutionNames: ['Gà Con Vỏ Trứng', 'Gà Bông Nắng Mai', 'Phượng Hoàng Vàng Nhí'],
  },
  {
    id: 'cat-eagle',
    emoji: '🦅',
    species: 'Đại Bàng Gió Trời',
    defaultName: 'Sky Phong',
    category: 'Bầu Trời & Cánh Chim',
    element: 'Phong',
    rarity: 'Sử Thi',
    color: '#dce8ff',
    personality: 'Kiêu hãnh, sắc sảo, đôi mắt nhìn thấu bầu trời xanh rộng lớn.',
    habitat: 'Đỉnh Núi Mây Bạc',
    favoriteFood: 'Bánh nướng thảo nguyên & cá suối',
    bio: 'Đôi cánh sải rộng lướt êm trên những tầng mây cao nhất. Bé đại bàng thích bay đi trinh sát khắp các vùng đất xa xôi rồi mang về những món quà bất ngờ cho bạn.',
    skills: ['Sải Cánh Xuyên Mây', 'Ánh Mắt Bầu Trời'],
    evolutionNames: ['Đại Bàng Non', 'Đại Bàng Phong Vân', 'Thiên Ưng Bầu Trời'],
  },
  {
    id: 'cat-owl',
    emoji: '🦉',
    species: 'Cú Mèo Tinh Tú',
    defaultName: 'Hoot Sao',
    category: 'Bầu Trời & Cánh Chim',
    element: 'Tri Thức',
    rarity: 'Hiếm',
    color: '#e5e0ff',
    personality: 'Thông thái, điềm đạm, thích đọc sách cùng bạn vào những đêm khuya.',
    habitat: 'Thư Viện Cây Cổ Thụ',
    favoriteFood: 'Bánh quy việt quất & trà hoa cúc',
    bio: 'Đôi mắt tròn to sáng như hai viên hổ phách chứa đựng bầu trời sao. Bé cú mèo rất thích đưa thư phép thuật và là bạn đồng hành tuyệt vời cho những giờ sáng tác.',
    skills: ['Đôi Mắt Tri Thức', 'Thư Tín Ánh Sao'],
    evolutionNames: ['Cú Mèo Nhỏ', 'Cú Mèo Thư Viện', 'Hiền Triết Cú Tinh Tú'],
  },
  {
    id: 'cat-raccoon',
    emoji: '🦝',
    species: 'Gấu Mèo Lém Lỉnh',
    defaultName: 'Roco Sạch',
    category: 'Thú Rừng & Thảo Nguyên',
    element: 'Tinh Nghịch',
    rarity: 'Thường',
    color: '#e3e7ed',
    personality: 'Tò mò, siêu sạch sẽ, món gì cũng phải rửa qua nước rồi mới chịu ăn.',
    habitat: 'Bờ Suối Rừng Phong',
    favoriteFood: 'Kẹo bông gòn, nho tươi & bánh táo',
    bio: 'Đeo chiếc “mặt nạ” đen cực ngầu quanh mắt cùng chiếc đuôi vằn siêu bông. Bé gấu mèo hay lén sưu tầm các món đồ lấp lánh như cúc áo, thìa bạc để khoe với bạn.',
    skills: ['Bàn Tay Khéo Léo', 'Sưu Tầm Đồ Lấp Lánh'],
    evolutionNames: ['Gấu Mèo Bé', 'Gấu Mèo Thám Tử', 'Siêu Trộm Kẹo Ngọt'],
  },
  {
    id: 'cat-penguin',
    emoji: '🐧',
    species: 'Chim Cánh Cụt Băng Kem',
    defaultName: 'Pingu Kem',
    category: 'Đại Dương & Sông Suối',
    element: 'Băng',
    rarity: 'Hiếm',
    color: '#d6f0ff',
    personality: 'Lạch bạch đáng yêu, lịch lãm như mặc vest nhỏ, thích trượt bụng trên tuyết.',
    habitat: 'Làng Tuyết Kem Việt Quất',
    favoriteFood: 'Cá tuyết nhỏ & kem đá bào việt quất',
    bio: 'Dáng đi lắc lư đầy duyên dáng trong bộ lễ phục đen trắng tự nhiên. Mỗi khi vui, bé lại nằm sấp trượt vèo một đường dài trên băng rồi vỗ cánh ăn mừng.',
    skills: ['Trượt Bụng Siêu Tốc', 'Lễ Phục Băng Giá'],
    evolutionNames: ['Cánh Cụt Bông', 'Cánh Cụt Trượt Tuyết', 'Hoàng Đế Băng Kem'],
  },
  {
    id: 'cat-seal',
    emoji: '🦭',
    species: 'Hải Cẩu Bọt Biển',
    defaultName: 'Mochi Biển',
    category: 'Đại Dương & Sông Suối',
    element: 'Thủy & Băng',
    rarity: 'Hiếm',
    color: '#dceeff',
    personality: 'Tròn trĩnh, hiền khô, thích vỗ bụng bồm bộp và tung bóng nước.',
    habitat: 'Bãi Đá Bọt Biển',
    favoriteFood: 'Bánh cá kem lạnh & thạch biển xanh',
    bio: 'Trông hệt như một chiếc bánh mochi xám trắng biết bơi lội. Đôi mắt to tròn ướt át của bé khiến ai cũng chỉ muốn thưởng thêm thật nhiều bánh ngon.',
    skills: ['Tung Bóng Bong Bóng', 'Cú Lăn Mochi Biển'],
    evolutionNames: ['Hải Cẩu Bông', 'Hải Cẩu Bong Bóng', 'Linh Thú Biển Sương'],
  },
  {
    id: 'cat-shark',
    emoji: '🦈',
    species: 'Cá Mập Lam Ngọc',
    defaultName: 'Fin Xanh',
    category: 'Đại Dương & Sông Suối',
    element: 'Đại Dương',
    rarity: 'Sử Thi',
    color: '#cce4ff',
    personality: 'Bề ngoài mạnh mẽ nhưng thực chất là bé cá mập bông siêu bám người.',
    habitat: 'Vịnh Lam Ngọc Sâu',
    favoriteFood: 'Bánh việt quất đại dương & cá hồi',
    bio: 'Lướt đi êm ru như mũi tên xanh giữa đại dương sâu thẳm. Dù nổi tiếng là vệ sĩ của biển cả, bé lại thích nhất là được quấn trong chăn ấm và nghe nhạc du dương.',
    skills: ['Xé Sóng Lam Ngọc', 'Vệ Sĩ Đại Dương'],
    evolutionNames: ['Cá Mập Nhỏ', 'Cá Mập Lam Ngọc', 'Hải Vương Lam Kình'],
  },
  {
    id: 'cat-whale',
    emoji: '🐳',
    species: 'Cá Voi Đại Dương Sao',
    defaultName: 'Whaley Sao',
    category: 'Đại Dương & Sông Suối',
    element: 'Thiên Hà & Thủy',
    rarity: 'Huyền Thoại',
    color: '#c7e2ff',
    personality: 'Bao dung, dịu êm, mang cả bầu trời sao và đại dương trong tiếng hát.',
    habitat: 'Biển Mây Ngân Hà',
    favoriteFood: 'Sương sao biển & bánh bông lan xanh',
    bio: 'Linh thú huyền thoại có thể bơi giữa biển xanh lẫn lướt trên bầu trời đêm. Mỗi lần bé phun cột nước nhỏ là hàng trăm ngôi sao xanh lấp lánh rơi xuống ban phước lành.',
    skills: ['Cột Nước Cầu Vồng', 'Khúc Ca Ngân Hà'],
    evolutionNames: ['Cá Voi Bé Xanh', 'Cá Voi Biển Mây', 'Côn Bằng Tinh Hà'],
  },
  {
    id: 'cat-octopus',
    emoji: '🐙',
    species: 'Bạch Tuộc Mực Tím',
    defaultName: 'Tako Tím',
    category: 'Đại Dương & Sông Suối',
    element: 'Thủy & Ma Pháp',
    rarity: 'Hiếm',
    color: '#ebd9ff',
    personality: 'Đa tài, làm được tám việc cùng một lúc, cực khéo tay trang trí bánh.',
    habitat: 'Rặng San Hô Tím',
    favoriteFood: 'Bánh takoyaki ngọt & thạch nho',
    bio: 'Với tám chiếc xúc tu mềm mại, bé có thể vừa vẽ tranh, vừa rót trà, vừa vẫy tay chào bạn. Khi ngại ngùng, bé sẽ đổi màu hồng phấn siêu đáng yêu.',
    skills: ['Tám Tay Đa Năng', 'Màn Sương Mực Sao'],
    evolutionNames: ['Bạch Tuộc Nhỏ', 'Bạch Tuộc Nghệ Sĩ', 'Kraken Ma Pháp Nhí'],
  },
  {
    id: 'cat-squid',
    emoji: '🦑',
    species: 'Mực Ống Phát Sáng',
    defaultName: 'Ika Sáng',
    category: 'Đại Dương & Sông Suối',
    element: 'Ánh Sáng Biển',
    rarity: 'Hiếm',
    color: '#ffdff0',
    personality: 'Nhanh trí, thích bơi lượn thành vòng xoáy ánh sáng vào ban đêm.',
    habitat: 'Hẻm Biển Đom Đóm',
    favoriteFood: 'Tảo phát sáng & kẹo thạch biển',
    bio: 'Cơ thể bé có thể phát sáng nhiều màu pastel như dải đèn neon dưới lòng đại dương. Bé rất thích tổ chức tiệc ánh sáng nho nhỏ cùng bạn bè biển cả.',
    skills: ['Tia Sáng Đáy Biển', 'Phản Lực Bong Bóng'],
    evolutionNames: ['Mực Nhỏ Hồng', 'Mực Đèn Sao', 'Quang Linh Đại Dương'],
  },
  {
    id: 'cat-crab',
    emoji: '🦀',
    species: 'Cua Đỏ San Hô',
    defaultName: 'Kani Đỏ',
    category: 'Đại Dương & Sông Suối',
    element: 'Hỏa & Thủy',
    rarity: 'Thường',
    color: '#ffd8d8',
    personality: 'Nhiệt tình, hay đi ngang lạch cạch và thích xây lâu đài cát.',
    habitat: 'Bãi Biển Vỏ Sò Hồng',
    favoriteFood: 'Bánh dừa nướng & rong biển giòn',
    bio: 'Đôi càng đỏ tươi luôn giơ cao chào mừng mỗi khi thấy bạn ghé thăm. Bé là kiến trúc sư tài ba chuyên đắp những lâu đài cát có gắn vỏ sò lấp lánh.',
    skills: ['Kẹp Bọt Biển', 'Lâu Đài San Hô'],
    evolutionNames: ['Cua Con San Hô', 'Cua Kiến Trúc Sư', 'Cự Giải Hoàng Kim'],
  },
  {
    id: 'cat-scorpion',
    emoji: '🦂',
    species: 'Bọ Cạp Sa Mạc Vàng',
    defaultName: 'Scorpi Cát',
    category: 'Côn Trùng & Kỳ Bí',
    element: 'Sa Mạc & Tinh Tú',
    rarity: 'Sử Thi',
    color: '#fce2c4',
    personality: 'Sắc bén, kiên cường, ngoài lạnh trong nóng và cực kỳ trọng lời hứa.',
    habitat: 'Ốc Đảo Ánh Trăng',
    favoriteFood: 'Chà là mật ong & trà thảo mộc ấm',
    bio: 'Chiếc đuôi cong ánh lên sắc vàng hổ phách như chòm sao Thiên Yết trên bầu trời đêm. Tuy mang dáng vẻ bí ẩn nhưng bé lại rất biết bảo vệ người mình yêu quý.',
    skills: ['Hào Quang Thiên Yết', 'Bão Cát Vàng Nhỏ'],
    evolutionNames: ['Bọ Cạp Cát Nhỏ', 'Bọ Cạp Hổ Phách', 'Thiên Yết Tinh Linh'],
  },
  {
    id: 'cat-spider',
    emoji: '🕷️',
    species: 'Nhện Tơ Ánh Trăng',
    defaultName: 'Lace Tơ',
    category: 'Côn Trùng & Kỳ Bí',
    element: 'Tơ Ma Pháp',
    rarity: 'Hiếm',
    color: '#e5e0f7',
    personality: 'Khéo léo, tỉ mỉ, chuyên dệt những tấm ren lấp lánh sương sớm.',
    habitat: 'Vườn Hồng Đêm & Ban Công Ren',
    favoriteFood: 'Giọt mật sương & kẹo bông kéo chỉ',
    bio: 'Không hề đáng sợ mà cực kỳ nghệ sĩ với tám chân nhỏ xíu thoăn thoắt dệt nên những tấm lưới hình bông tuyết và trái tim óng ánh dưới ánh trăng.',
    skills: ['Dệt Ren Ánh Trăng', 'Bẫy Mộng Đẹp'],
    evolutionNames: ['Nhện Tơ Nhỏ', 'Nghệ Nhân Dệt Ren', 'Linh Nhện Nguyệt Tơ'],
  },
  {
    id: 'cat-bee',
    emoji: '🐝',
    species: 'Ong Mật Hoa Cúc',
    defaultName: 'Bibi Mật',
    category: 'Côn Trùng & Kỳ Bí',
    element: 'Mật Ngọt',
    rarity: 'Thường',
    color: '#fff2b8',
    personality: 'Chăm chỉ, vui tính, lúc nào cũng vo ve hát ca giữa vườn hoa.',
    habitat: 'Cánh Đồng Hoa Cúc & Tiệm Mật Ong',
    favoriteFood: 'Phấn hoa xuân & bánh mật ong ấm',
    bio: 'Bé ong béo tròn có bộ lông sọc vàng đen xù bông cực dễ thương. Bé là nguồn cung cấp thứ mật hoa thơm ngọt nhất cho mọi chiếc bánh trong tiệm.',
    skills: ['Mật Hoa Hảo Hạng', 'Vũ Điệu Số Tám'],
    evolutionNames: ['Ong Mật Nhỏ', 'Ong Chăm Chỉ', 'Nữ Hoàng Mật Hoa'],
  },
  {
    id: 'cat-butterfly',
    emoji: '🦋',
    species: 'Bướm Xanh Việt Quất',
    defaultName: 'Bluey Cánh',
    category: 'Côn Trùng & Kỳ Bí',
    element: 'Mộng Mơ',
    rarity: 'Huyền Thoại',
    color: '#cde4ff',
    personality: 'Nhẹ nhàng, lãng mạn, mang sắc xanh việt quất và phép màu giấc mơ.',
    habitat: 'Vườn Hoa Cẩm Tú Cầu Xanh',
    favoriteFood: 'Mật hoa cẩm tú cầu & nước ép việt quất',
    bio: 'Đôi cánh xanh lam biếc lấp lánh bụi sao mỗi lần khẽ vỗ. Truyền thuyết Tiệm Bánh kể rằng ai được bé bướm xanh đậu lên vai sẽ gặp toàn điều ngọt ngào suốt cả tuần.',
    skills: ['Bụi Cánh Việt Quất', 'Điệp Vũ Giấc Mơ'],
    evolutionNames: ['Bướm Non Xanh', 'Bướm Cẩm Tú Cầu', 'Nữ Thần Bướm Ngân Hà'],
  },
];

const STARTER_PROFILES: Record<string, Partial<SpiritCatalogEntry>> = {
  'Mèo Mây Ánh Trăng': {
    category: 'Thú Rừng & Thảo Nguyên',
    rarity: 'Hiếm',
    personality: 'Dịu dàng, êm ái, thích cuộn tròn trên kệ sách nghe nhạc hộp.',
    habitat: 'Ban Công Ánh Trăng — Tiệm Bánh Giấc Mơ',
    favoriteFood: 'Bánh mochi sữa & trà hoa oải hương',
    bio: 'Bé mèo mây mềm mại có tiếng gừ gừ êm như nhạc ru. Khi đêm xuống, bộ lông của bé ánh lên sắc tím pastel dịu nhẹ của những vì sao.',
    evolutionNames: ['Mèo Mây Nhỏ', 'Mèo Ánh Trăng', 'Nguyệt Miêu Tinh Tú'],
  },
};

export const PERMANENTLY_REMOVED_SPIRIT_IDS = new Set(['spirit-starter-1']);
export const PERMANENTLY_REMOVED_SPIRIT_SPECIES = new Set(['cupcake sprite']);

export interface ResolvedSpiritProfile {
  category: string;
  rarity: SpiritRarity;
  personality: string;
  habitat: string;
  favoriteFood: string;
  bio: string;
  evolutionNames: [string, string, string];
}

export function normalizeSpiritSpeciesKey(species: string): string {
  return (species || '').trim().toLowerCase();
}

export function isPermanentlyRemovedSpirit(
  sp: Pick<SpiritPet, 'id' | 'species' | 'emoji'>
): boolean {
  if (sp.id && PERMANENTLY_REMOVED_SPIRIT_IDS.has(sp.id)) return true;
  const key = normalizeSpiritSpeciesKey(sp.species);
  if (key && PERMANENTLY_REMOVED_SPIRIT_SPECIES.has(key)) return true;
  if (sp.emoji === '🧁') return true;
  return false;
}

export function hasAdoptedSpiritSpecies(
  spirits: SpiritPet[] | undefined,
  species: string
): boolean {
  const key = normalizeSpiritSpeciesKey(species);
  if (!key || !Array.isArray(spirits)) return false;
  return spirits.some((sp) => normalizeSpiritSpeciesKey(sp.species) === key);
}

export function findAdoptedSpiritBySpecies(
  spirits: SpiritPet[] | undefined,
  species: string
): SpiritPet | undefined {
  const key = normalizeSpiritSpeciesKey(species);
  if (!key || !Array.isArray(spirits)) return undefined;
  return spirits.find((sp) => normalizeSpiritSpeciesKey(sp.species) === key);
}

export function deduplicateSpirits(spirits: SpiritPet[]): SpiritPet[] {
  if (!Array.isArray(spirits)) return [];
  const filtered = spirits.filter((sp) => !isPermanentlyRemovedSpirit(sp));
  if (filtered.length <= 1) {
    return filtered;
  }
  const bySpecies = new Map<string, SpiritPet>();
  const order: string[] = [];

  for (const sp of filtered) {
    const key = normalizeSpiritSpeciesKey(sp.species) || sp.id;
    const existing = bySpecies.get(key);
    if (!existing) {
      bySpecies.set(key, sp);
      order.push(key);
      continue;
    }
    const replaceExisting =
      (sp.favorite && !existing.favorite) ||
      (sp.favorite === existing.favorite &&
        (sp.level > existing.level ||
          (sp.level === existing.level &&
            (sp.exp > existing.exp ||
              (sp.exp === existing.exp &&
                (sp.affection > existing.affection ||
                  (sp.affection === existing.affection &&
                    sp.adoptedAt < existing.adoptedAt)))))));
    if (replaceExisting) {
      bySpecies.set(key, sp);
    }
  }

  return order.map((key) => bySpecies.get(key)!);
}

export function getSpiritProfile(sp: SpiritPet): ResolvedSpiritProfile {
  const speciesKey = normalizeSpiritSpeciesKey(sp.species);
  const catalogMatch =
    SPIRIT_SPECIES_CATALOG.find(
      (c) => normalizeSpiritSpeciesKey(c.species) === speciesKey
    ) ||
    SPIRIT_SPECIES_CATALOG.find((c) => c.emoji === sp.emoji) ||
    null;
  const starterMatch = STARTER_PROFILES[sp.species] || null;

  return {
    category: sp.category || catalogMatch?.category || starterMatch?.category || 'Linh Thú Tiệm Bánh',
    rarity: sp.rarity || catalogMatch?.rarity || starterMatch?.rarity || 'Hiếm',
    personality:
      sp.personality ||
      catalogMatch?.personality ||
      starterMatch?.personality ||
      'Đáng yêu, thân thiện và luôn quấn quýt bên chủ nhân.',
    habitat:
      sp.habitat ||
      catalogMatch?.habitat ||
      starterMatch?.habitat ||
      'Khu Vườn Phép Thuật — Tiệm Bánh Giấc Mơ',
    favoriteFood:
      sp.favoriteFood ||
      catalogMatch?.favoriteFood ||
      starterMatch?.favoriteFood ||
      'Bánh kem việt quất & kẹo sao ngọt',
    bio:
      sp.bio ||
      catalogMatch?.bio ||
      starterMatch?.bio ||
      `${sp.name} là một bé ${sp.species} mang sức mạnh hệ ${sp.element}, luôn đồng hành và mang lại may mắn cho Tiệm Bánh Giấc Mơ.`,
    evolutionNames:
      sp.evolutionNames ||
      catalogMatch?.evolutionNames ||
      starterMatch?.evolutionNames || [
        `${sp.species} Nhí`,
        `${sp.species} Trưởng Thành`,
        `${sp.species} Huyền Thoại`,
      ],
  };
}
