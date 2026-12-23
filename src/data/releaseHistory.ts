export interface AppReleaseNote {
  version: string;
  date: string;
  title: string;
  badge?: string;
  highlights: string[];
}

export const CURRENT_RELEASE_VERSION = 'v4.33.1';

export const APP_RELEASE_HISTORY: AppReleaseNote[] = [
  {
    version: 'v4.33.1',
    date: '22/12/2026',
    title: 'Tách Riêng Trọn Bộ 2 Bộ Nền: Bộ Ngọt Ngào (Sáng/Tối) & Bộ 2D Anime Ma Ám (Riêng Chế Độ Đêm)',
    badge: 'Mới nhất',
    highlights: [
      'Khôi phục toàn bộ ảnh nền Ngọt Ngào Pastel & tông chữ gốc dễ đọc cho 2 chế độ Sáng và Tối trên tất cả khu vực Web & App (Trang chủ, Thanh đầu trang, Menu, Kho Nhân Vật, Tiệc Trà, Tiệm Gà Rán Pha Lê, Hòm Thư, Nhật Ký Kẹo Ngọt, Candy Land, Thị Trấn Thú Nhồi Bông, Góc Giải Trí & Máy Nghe Nhạc).',
      'Cô lập trọn bộ 10 bức họa 2D Anime Ma Ám/Gothic và hệ thống khung kính tím chữ trắng sang hoạt động ĐỘC QUYỀN chỉ khi bật Chế độ Đêm.',
      'Giữ nguyên kho 185 ảnh 2D Anime Ma Ám/Gothic tách tab riêng trong giao diện Ghé Tiệm Mua Bánh.',
    ],
  },
  {
    version: 'v4.33.0',
    date: '22/12/2026',
    title: 'Bộ Ảnh Nền 2D Anime Ma Ám Riêng Cho Từng Khu Web & App + Kho 185 Ảnh 2D Ma Ám/Gothic Mới',
    highlights: [
      'Áp dụng trọn bộ 10 bức họa 2D Anime Ma Ám/Gothic làm ảnh nền riêng biệt cho từng khu vực tính năng trên toàn bộ Web & App (Trang chủ, Thanh đầu trang, Menu, Kho Nhân Vật, Góc Trà Ngọt, Tiệm Gà Rán Pha Lê, Sách Công Thức, Góc Giải Trí, Hòm Thư, Khu Kinh Dị & Máy Nghe Nhạc).',
      'Bổ sung kho 185 ảnh vẽ tay 2D Anime Ma Ám/Gothic hoàn toàn mới tách tab riêng (2D Ngọt 120 · 2D Ma Ám 185 · Nền Động 62) trong giao diện Ghé Tiệm Mua Bánh, đồng bộ Web & App kèm đổi ngẫu nhiên và tự đổi 8 giây.',
      'Cân chỉnh độ tương phản chữ trắng/tối tự động trên từng lớp nền và khung kính nổi để toàn bộ nội dung đều sắc nét dễ đọc ở cả chế độ thường lẫn Chế độ Đêm.',
    ],
  },
  {
    version: 'v4.32.99',
    date: '22/12/2026',
    title: 'Sửa Triệt Để Lỗi Cắt Đầu Ảnh Nhân Vật & Khung Phủ Tím Che Mặt Trên Thẻ Nhân Vật',
    highlights: [
      'Chuyển khung ảnh đại diện thẻ nhân vật sang tỷ lệ vuông 1:1 kèm căn chuẩn từ trên xuống (center top) để hiển thị trọn vẹn khuôn mặt và mái tóc nhân vật không còn bị cắt đầu.',
      'Gỡ bỏ dải phủ tím cứng ngang mặt trên ảnh nhân vật trong Chế độ Đêm, thay bằng dải mờ mềm sát mép dưới với chữ trắng nổi bật dễ đọc.',
    ],
  },
  {
    version: 'v4.32.98',
    date: '21/12/2026',
    title: 'Khôi Phục Đúng Kích Thước Rộng Lớn Của Khung Nền Hero Trang Chủ (Hết Bị Thu Nhỏ)',
    highlights: [
      'Khắc phục lỗi khung ảnh nền Hero trang chủ bị co lùn chiều dọc trên điện thoại khi bật Chế độ Đêm, giữ nguyên chiều cao 600px–660px đầy đủ tiêu đề và toàn bộ nút bấm ở cả Web & App.',
    ],
  },
  {
    version: 'v4.32.97',
    date: '21/12/2026',
    title: 'Tăng Độ Sáng Bộ Ảnh Nền 2D Anime Kinh Dị Ma Ám & Khung Kính Tím Chế Độ Đêm',
    highlights: [
      'Nâng độ sáng và làm trong veo toàn bộ 5 bức ảnh nền 2D Anime kinh dị ma ám trên nền trang, Hero trang chủ, thanh đầu trang, menu và từng thẻ tính năng (giảm lớp phủ tối, tăng độ rực nét vẽ & ánh sáng trăng tím).',
      'Làm sáng các khung kính và viền màn hình trong Chế độ Đêm trên cả Web lẫn App để mọi chi tiết ma ám nổi bật rõ ràng mà chữ vẫn dễ đọc.',
    ],
  },
  {
    version: 'v4.32.96',
    date: '21/12/2026',
    title: 'Bộ Ảnh Nền 2D Anime Kinh Dị Ma Ám Toàn Giao Diện & Nút Tím Tương Phản Cao',
    highlights: [
      'Thiết kế & áp dụng trọn bộ 5 bức ảnh nền 2D Anime kinh dị ma ám cho toàn bộ Web & App khi bật Chế độ Đêm (toàn cảnh biệt thự ma ám, tiệm bánh cổ điển trăng tím, hành lang kính màu nhà thờ, phòng trà phù thủy & hành lang gương vỡ).',
      'Chuyển toàn bộ nút bấm và khung gradient sáng (như Ghé Tiệm Gà Rán Ngay và các nút chức năng) sang tông tím hoàng gia nổi bật với chữ trắng dễ đọc trên nền tối.',
    ],
  },
  {
    version: 'v4.32.95',
    date: '21/12/2026',
    title: 'Thu Gọn Nút Chế Độ Đêm (Xoá 00:00) & Giao Diện Tối Hoàn Toàn Web/App',
    highlights: [
      'Thu gọn khung nút thông báo Chế độ Đêm thành pill siêu gọn nhẹ và xoá ký tự 00:00 khỏi nút đêm & bảng chọn chế độ.',
      'Kích hoạt Chế độ Đêm tự động chuyển toàn bộ giao diện Web & App (nền, thanh đầu trang, menu, thẻ tính năng, hộp thoại và chữ) sang tông tối hoàn toàn dịu mắt.',
    ],
  },
  {
    version: 'v4.32.94',
    date: '21/12/2026',
    title: 'Sửa Triệt Để Lỗi Hiện Lại Thông Báo Update Web Cũ & Bật Tự Động Xoá Sau 5 Giây',
    highlights: [
      'Khắc phục triệt để lỗi thông báo update web cũ bị hiển thị lại sau khi đã xoá khi đồng bộ Web, App và Cloud/Server (giữ trọn danh sách đã xoá vĩnh viễn).',
      'Bổ sung tính năng Tự động xoá thông báo update web cũ sau 5 giây (kèm đếm ngược trực tiếp và nút Bật/Tắt đồng bộ Web & App).',
    ],
  },
  {
    version: 'v4.32.93',
    date: '21/12/2026',
    title: 'Nâng Cấp Trọn Bộ 120 Ảnh 2D Ngọt Ngào Đáng Yêu Vẽ Tay Thuần Anime (Xóa Sạch Hình Vector)',
    highlights: [
      'Thay thế toàn bộ các ảnh dựng khối vector bằng trọn bộ 120 tác phẩm vẽ tay 2D Anime ngọt ngào đáng yêu sắc nét cho giao diện Ghé Tiệm Mua Bánh, đồng bộ Web & App.',
    ],
  },
  {
    version: 'v4.32.92',
    date: '20/12/2026',
    title: 'Ra Mắt Sách Công Thức Ẩn & Kho 120 Ảnh Nền 2D Ngọt Ngào Đáng Yêu (Tách Tab Riêng)',
    highlights: [
      'Ra mắt Sách Công Thức Ẩn trong Góc Giải Trí (Phố Ẩm Thực): kết hợp 18 nguyên liệu kẹo ngọt trong Bát Trộn Phép Thuật để mở khóa 16 công thức ẩn, nhận kỷ vật và đọc câu chuyện nhân vật độc quyền đồng bộ Web & App.',
      'Bổ sung Kho 120 Ảnh 2D Ngọt Ngào Đáng Yêu cho giao diện Ghé Tiệm Mua Bánh, tách thành 2 tab riêng biệt rõ ràng với Kho 62 Ảnh Nền Động & phân loại theo 6 chủ đề.',
    ],
  },
  {
    version: 'v4.32.91',
    date: '20/12/2026',
    title: 'Pháo Hoa Kẹo Ngọt Lấp Lánh Khi Hoàn Thành Nhiệm Vụ, Làm Gọn Trang Chủ & Sửa Kẹt Version 90 Web/App',
    highlights: [
      'Tích hợp hiệu ứng Pháo Hoa Kẹo Ngọt Lấp Lánh (canvas-confetti) trên toàn bộ luồng hoàn thành & nhận thưởng nhiệm vụ trong tiệm (Daily Mission, Xưởng Đơn Bánh, Nhiệm Vụ Cày Xu, Scarlet & Starlight).',
      'Gỡ bỏ 3 mục Hồ Sơ Chủ Tiệm, Chuỗi Giáng Sinh & Ném Bóng Tuyết và Tủ Trang Bị Nhanh khỏi giao diện Trang Chủ cho gọn đẹp hơn.',
      'Nâng cấp cơ chế đồng bộ phiên bản & dọn Service Worker/cache tự động, sửa triệt để lỗi kẹt ở mốc v4.32.90 trên cả Web và App PWA.',
    ],
  },
  {
    version: 'v4.32.90',
    date: '11/12/2026',
    title: 'Mở Rộng 100 Idea Góc Riêng & Khu Ma Ám, Mini-Game Làm Bánh Ngọt & Nút Xoá Thông Báo Cũ',
    badge: 'Mới nhất',
    highlights: [
      'Bổ sung thêm 100 tính năng & ý tưởng mới (50 mục cho Góc Riêng Chủ Tiệm và 50 mục cho Khu Ma Ám) kèm đồng bộ đầy đủ Web & App.',
      'Ra mắt Mini-Game mới Tiệm Nướng Bánh Ngọt Thần Kỳ ngay trong Góc Giải Trí (3 độ khó, canh nhiệt lò nướng 60fps, phủ kem & trang trí bánh, nhận trọn Dream · Candy · Star · EXP).',
      'Khắc phục triệt để tình trạng thông báo nhật ký bị kẹt ở mốc 89 và bổ sung nút Xoá thông báo cũ trên cả 3 tab thông báo.',
    ],
  },
  {
    version: 'v4.32.89',
    date: '09/12/2026',
    title: 'Ra Mắt 13 Hoạt Ảnh Ghế Tiệm Cổ Tích Mới (Xoá Nền & Watermark + Chuyển Động) & Nút Bật/Tắt Lời Chúc',
    highlights: [
      'Bổ sung 13 hoạt ảnh ghé tiệm chuyển động mới đã được tách nền trong suốt & xoá sạch watermark: Hộp Bánh Quy Thỏ Đầu Bếp, Quả Cầu Tuyết Thỏ Ánh Trăng, Đu Quay Kỳ Lân Twin Stars, Lâu Đài Thác Mây Cổ Tích, Đu Quay Hoa Hồng Ngọc Trai, Đảo Lễ Hội Vòng Quay Pháo Hoa, Hộp Quà Gấu Phù Thủy Nhỏ, Bánh Kem Đu Quay Macaron, Quả Cầu Tuyết Thỏ Mùa Đông, Đu Quay Thỏ Cưỡi Kỳ Lân, Hộp Nhạc Bé Ma Váy Xòe, Đu Quay Gấu Công Chúa Vương Miện & Đảo Bánh Ngọt Croissant Trên Mây.',
      'Thêm nút Bật / Tắt hiển thị Lời chúc ngay trong Nhật ký hiệu ứng và tab Hoạt ảnh (đồng bộ Web & App).',
    ],
  },
  {
    version: 'v4.32.88',
    date: '08/12/2026',
    title: 'Đổi Tên Siêu Trung Tâm Pokémon · Tách Riêng Từng Khu & Ra Mắt 15 Bản Đồ Pokémon Độc Lập',
    highlights: [
      'Đổi tên tính năng tổng hợp gốc thành Siêu Trung Tâm Pokémon (giữ trọn hệ thống 5 trong 1), đồng thời tách riêng lẻ 10 khu vực (Bản Đồ 24 Vùng, 14 Shop, Khu Vui Chơi, Nhà Hàng, Công Viên, 750+ Minigame, 18 Vùng Hoang Dã, Kho 29 Pokéball, Sổ Tay, Bách Khoa 1.025 Loài) thành từng khu mở trực tiếp trên Góc Giải Trí.',
      'Ra mắt thêm 15 Bản Đồ Pokémon Mới tách riêng lẻ hoàn toàn ngay trong mục Pokemon World (từ Kanto Cầu Vồng, Johto Pha Lê, Hoenn San Hô, Sinnoh Đỉnh Tuyết, Unova Ánh Đèn, Kalos Vườn Hồng, Alola, Galar, Paldea tới Đảo Kẹo Bông Alcremie, Rừng Đom Đóm, Vương Quốc Bầu Trời, Thành Phố Pha Lê, Đấu Trường Quán Quân & Ngân Hà Ultra Space), mỗi map có bản đồ 2D 8 tọa độ, săn Pokémon bản địa & 3 Báu Vật riêng.',
    ],
  },
  {
    version: 'v4.32.87',
    date: '08/12/2026',
    title: 'Nâng Cấp Lên 750+ Minigame Ngọt Ngào Đa Sắc Màu (785 Minigame Pokémon + Toàn Sảnh Góc Giải Trí)',
    highlights: [
      'Cập nhật toàn bộ sảnh Góc Giải Trí, nút Tra Cứu 750+ Minigame, bảng Quy Định Chung, Hộp Tìm Kiếm, Hướng Dẫn Cày Cấp và bé mèo Luna sang đúng chuẩn 750+ minigame ngọt ngào đa sắc màu.',
      'Bổ sung thêm 100 Minigame Ngọt Ngào Đa Sắc Màu (#686–#785) trải đều cho cả 25 Nhóm Hệ Thống Pokémon World theo 4 chủ đề pastel cầu vồng, nâng tổng số lên 785 Minigame (750+).',
    ],
  },
  {
    version: 'v4.32.86',
    date: '07/12/2026',
    title: 'Mở Rộng Siêu Rộng Pokémon World: Bản Đồ 24 Vùng, 14 Shop, Khu Vui Chơi, Nhà Hàng & Công Viên Pokémon',
    highlights: [
      'Ra mắt Bản Đồ Thế Giới Mở 2D Tương Tác gồm 6 Đại Lục & 24 Vùng Đất nối liền bằng tuyến tàu Magnet Train, có hoạt động khám phá riêng, Pokémon đặc trưng và nút di chuyển thẳng tới các khu chức năng.',
      'Mở cửa trọn bộ 14 Cửa Hàng Pokémon (70 vật phẩm chuyên biệt từ Poké Mart, Lò Rèn Apricorn, Chợ Berry, Đá Tiến Hóa, TM Lab, Mega/Tera, Thời Trang, Thẻ Bài TCG Holo, Gấu Bông Poké-Plush, Hóa Thạch, Câu Cá, Cắm Trại, Căn Cứ Bí Mật cho tới Hầm Báu Vật Huyền Thoại số 14) sử dụng đủ 7 loại tiền tệ & có Túi Đồ Đã Mua.',
      'Bổ sung 3 khu phức hợp lớn hoạt động đầy đủ: Khu Vui Chơi Pokémon (12 trò chơi Carnival, tàu lượn, gắp gấu, pháo hoa), Nhà Hàng Pokémon (8 nhà hàng · 24 món vừa Thưởng Thức vừa Đứng Bếp Phục Vụ) và Đại Công Viên Pokémon (8 khu sinh thái gắn kết & kết bạn Pokémon vào Pokédex), đồng bộ trọn vẹn Web ↔ App.',
    ],
  },
  {
    version: 'v4.32.85',
    date: '07/12/2026',
    title: 'Ra Mắt Pokémon World Ultimate Open World Adventure System (685 Minigame · 25 Nhóm + 35 Idea Của Bé)',
    highlights: [
      'Nâng cấp toàn diện Pokemon World với Hệ Thống Phiêu Lưu Thế Giới Mở (POKÉMON WORLD ULTIMATE OPEN WORLD ADVENTURE SYSTEM) gồm 685 Minigame chia làm 25 Nhóm Hệ Thống (tích hợp đầy đủ 250 Minigame cốt lõi #001–#250, gộp chung 35 Idea kẹo ngọt & phiêu lưu của Bé #251–#285, cùng 400 chặng mở rộng 16 vùng đất #286–#685).',
      'Tích hợp Hệ Thống 7 Tiền Tệ (PokéCoins, Battle Points, Safari Coins, Contest Points, Festival Tickets, Research Points, Treasure Tokens), 5 Nhánh EXP, 6 Cấp Độ Hiếm (Common → Mythical), 8 Thành Tựu Huyền Thoại, 10 Bảng Xếp Hạng, Sổ Nhật Ký Minigame & 8 Bộ Sưu Tập đồng bộ toàn diện giữa Web và App.',
    ],
  },
  {
    version: 'v4.32.84',
    date: '07/12/2026',
    title: 'Trang Bị Ảnh Nền 2D Cổ Tích Riêng Cho Hòm Thư Kẹo Ngọt',
    highlights: [
      'Thiết kế và trang bị hình ảnh nền 2D hòm thư kẹo ngọt pastel cổ tích (hòm thư kem dâu đính nơ ruy băng, bánh macaron và những phong thư gắn tem sáp trái tim bay lấp lánh) làm background riêng cho toàn bộ trang Hòm Thư Kẹo Ngọt.',
      'Tối ưu bố cục mục viết thư (Nhân vật, Góc Giải Trí, Tính Năng Khác), thu gọn khung lọc Nhân Vật và đẩy vị trí Hòm Thư Kẹo Ngọt lên phía trên Khám Phá Nhân Vật & Kệ Thể Loại.',
    ],
  },
  {
    version: 'v4.32.83',
    date: '07/12/2026',
    title: 'Ra Mắt Hòm Thư Kẹo Ngọt: 2 Mục Đóng Góp Idea & Feedback Char Ngay Dưới Mục Khám Phá Nhân Vật',
    highlights: [
      'Thêm tính năng Hòm Thư Kẹo Ngọt (💌) xếp ngay bên dưới mục Khám Phá Nhân Vật ở Trang Chủ và thanh điều hướng Tiệm Bánh Nhân Vật.',
      'Chia làm 2 mục riêng biệt: (1) 💡 Đóng Góp Idea (gửi ý tưởng Pokemon World, Minigame, Nhân vật & Tính năng mới, lọc chủ đề, sao chép danh sách Idea, ghim & phản hồi của Chủ Tiệm) và (2) 🧁 Feedback Char (chọn nhân vật từ kệ bánh, đánh giá 1–5 sao, góp ý tính cách/lore/kịch bản/trang phục và mở nhanh hồ sơ Char).',
      'Mỗi bức thư Idea hoặc Feedback Char gửi đi nhận thưởng +450 Xu & +360 EXP, đồng bộ tức thì không mất dữ liệu giữa Web và App.',
    ],
  },
  {
    version: 'v4.32.82',
    date: '07/12/2026',
    title: 'Thêm Ảnh Nền 2D Cổ Tích Cho Thông Báo Hoạt Ảnh Lò Nướng Phép Thuật',
    highlights: [
      'Trang bị hình ảnh 2D căn bếp bánh cổ tích pastel (lò nướng hồng ánh kim ấm áp, nàng tiên bánh ngọt và khay bánh mới ra lò) làm nền background cho toàn bộ thông báo hoạt ảnh Lò Nướng Phép Thuật và Lò Nướng Sổ Tay Công Thức.',
      'Tối ưu khung chữ trong trẻo sắc nét trên nền ảnh 2D cho cả chế độ ban ngày lẫn chế độ Lò Nướng Bóng Đêm 00:00.',
    ],
  },
  {
    version: 'v4.32.81',
    date: '07/12/2026',
    title: 'Thêm Tab Nhiệm Vụ Câu Cá & Farm Tự Động Xoay Vòng Sau 5 Giây',
    highlights: [
      'Bổ sung tab Nhiệm Vụ Câu Cá & Farm (🎣🌾) vào bảng Nhiệm Vụ Mỗi Ngày với bộ 20+ nhiệm vụ chuyên biệt cho 40 địa điểm Hồ Câu Cá (25 cần câu, 35 mồi trái cây & rau củ, cá Sử Thi/Huyền Thoại/Vĩ Đại) và Trang Trại 6 ô đất.',
      'Tích hợp bộ đếm tự động random nhiệm vụ Câu Cá & Farm sau mỗi 5 giây (tự động chỉ chạy khi đang mở tab, mượt 60fps tuyệt đối và bảo vệ các nhiệm vụ đã hoàn thành chờ nhận thưởng).',
    ],
  },
  {
    version: 'v4.32.80',
    date: '06/12/2026',
    title: 'Thêm Ảnh Nền 2D Cổ Tích Cho Thẻ Candy Wonderland & Thị Trấn Thú Nhồi Bông Ngoài Sảnh Giải Trí',
    highlights: [
      'Trang bị ảnh nền 2D công viên kẹo ngọt cổ tích (vòng xoay ngựa gỗ pastel, đu quay macaron & cầu vồng kẹo bông) cho thẻ Candy Wonderland (Candy Land) ngoài giao diện sảnh.',
      'Trang bị ảnh nền 2D ngôi làng gấu bông & thỏ bông pastel ấm áp cho thẻ Thị Trấn Thú Nhồi Bông ngoài giao diện sảnh.',
      'Tối ưu độ tương phản chữ đen sắc nét kèm viền sáng và nút bấm chữ trắng rõ ràng trên cả chế độ Sáng/Tối.',
    ],
  },
  {
    version: 'v4.32.79',
    date: '06/12/2026',
    title: 'Cập Nhật Mô Tả Hơn 700 Minigame Ngọt Ngào Sắc Màu, Tối Ưu Chống Lag Vĩnh Viễn & Đồng Bộ Toàn Diện Web ↔ App',
    highlights: [
      'Cập nhật toàn bộ mô tả sảnh Góc Giải Trí, bảng Quy Định Chung, cổng Tra Cứu và bảng Hướng Dẫn Cày Cấp thành đúng hơn 700 minigame ngọt ngào sắc màu.',
      'Loại bỏ triệt để hiện tượng giật lag định kỳ: chỉ chạy bộ đếm tự động 5 giây ở đúng tab nhiệm vụ đang mở, tự tạm dừng khi đang cuộn trang hoặc mở bảng cửa sổ, và tối ưu đường dẫn cập nhật trạng thái O(1) tức thì không quét lại kho đồ hay huy hiệu khi xoay vòng nhiệm vụ.',
      'Đồng bộ toàn diện không mất dữ liệu giữa Web và App cho toàn bộ 150 minigame & 15 bản đồ trong các góc khóa riêng của Chủ Tiệm, 456 minigame Starlight Kingdom và Sổ Tay Công Thức.',
    ],
  },
  {
    version: 'v4.32.78',
    date: '06/12/2026',
    title: 'Gộp Candy Land, Thị Trấn Thú Nhồi Bông & Rừng Nấm Pha Lê Vào Mục Nhật Ký Kẹo Ngọt, Khóa Bảo Mật & Đẩy Lên Đầu Tiên',
    highlights: [
      'Gộp trọn bộ 5 góc riêng của Chủ Tiệm vào chung thư mục Nhật Ký Kẹo Ngọt: (1) Nhật Ký Kẹo Ngọt — Sổ Tay Chủ Tiệm, (2) Đế Quốc Kẹo Cầu Vồng, (3) Candy Wonderland (Candy Land), (4) Thị Trấn Thú Nhồi Bông và (5) Rừng Nấm Pha Lê Cầu Vồng.',
      'Đẩy thư mục Nhật Ký Kẹo Ngọt lên vị trí đầu tiên trên cùng của sảnh Góc Giải Trí, đồng thời xếp thẻ Nhật Ký Kẹo Ngọt — Sổ Tay Chủ Tiệm đứng đầu tiên trong thư mục.',
      'Khóa bảo mật hoàn toàn cả 5 tính năng trong thư mục Nhật Ký Kẹo Ngọt để chỉ mình Chủ Tiệm mới nhìn thấy và mở được.',
    ],
  },
  {
    version: 'v4.32.77',
    date: '06/12/2026',
    title: 'Gộp & Khóa Bảo Mật Đế Quốc Kẹo Cầu Vồng Vào Mục Nhật Ký Kẹo Ngọt, Thêm 50 Minigame Ngọt Ngào Cho Cả 3 Góc Riêng & 15 Map Nhỏ Đế Quốc',
    highlights: [
      'Đưa Đế Quốc Kẹo Cầu Vồng vào chung thư mục Nhật Ký Kẹo Ngọt và khóa bảo mật hoàn toàn cho riêng Chủ Tiệm trên toàn hệ thống (sảnh Góc Giải Trí, bộ lọc tra cứu và cổng khóa mật mã riêng).',
      'Bổ sung trọn bộ 50 Minigame Siêu Đáng Yêu Ngọt Ngào riêng biệt cho từng góc trong cả 3 góc riêng của Chủ Tiệm (tổng cộng 150 minigame mới tại Nhật Ký Kẹo Ngọt, Đế Quốc Kẹo Cầu Vồng và Rừng Nấm Pha Lê Cầu Vồng) kèm 3 bước tương tác đáng yêu và thưởng Dream · Candy · Star · EXP.',
      'Mở rộng Đế Quốc Kẹo Cầu Vồng với Bản Đồ 15 Map Nhỏ cổ tích (Cung Điện Macaron, Thị Trấn Kẹo Bông Mây Hồng, Vịnh Sữa Dâu, Đồi Marshmallow Rồng Con, Đài Quan Sát Sao Băng Konpeito, Đảo Kho Báu Vương Miện Đường...) có điểm check-in thắng cảnh, đặc sản riêng và liên kết trực tiếp tới các minigame của từng vùng.',
    ],
  },
  {
    version: 'v4.32.76',
    date: '06/12/2026',
    title: 'Thêm Tab Nhiệm Vụ Quỷ Ám & Nhiệm Vụ Pokemon Tự Động Random Sau 5 Giây Trong Daily Mission',
    highlights: [
      'Bổ sung 2 tab nhiệm vụ mới ngay trong khu Daily Mission của Góc Giải Trí: 👻 Nhiệm Vụ Quỷ Ám (Phố Kinh Dị — Rạp Xiếc Quỷ Ám, Góc Kinh Dị & Trinh Thám, Đêm Halloween Ma Quái, Scarlet Kingdom) và ⚡ Nhiệm Vụ Pokemon (18 vùng hoang dã Pokemon, Kho Pokeball & Sổ Tay Pokemon).',
      'Cả 2 tab đều tự động random nhiệm vụ mới liên tục sau mỗi 5 giây kèm đồng hồ đếm ngược trực tiếp và nút đổi nhiệm vụ tức thì, giữ nguyên các nhiệm vụ đã xong chờ nhận quà.',
      'Hoàn thành minigame trong Scarlet Kingdom, các địa điểm Phố Kinh Dị hoặc bắt/khám phá Pokemon sẽ tự động cộng tiến độ thẳng vào đúng tab nhiệm vụ tương ứng.',
    ],
  },
  {
    version: 'v4.32.75',
    date: '06/12/2026',
    title: 'Sửa Dứt Điểm Lỗi Bấm Điểm Danh Bị Tối Màn Hình Nhưng Không Hiện Bảng Lịch Trên Điện Thoại & Web',
    highlights: [
      'Gỡ bỏ contain: layout khỏi vùng khung chính <main> và thẻ .bakery-card vốn khiến cửa sổ Điểm Danh (cùng các cửa sổ con trong app) bị kẹt giữa trang dài hàng nghìn pixel thay vì hiện ngay giữa màn hình.',
      'Đưa cửa sổ Điểm Danh, Hộp Quà và Túi Đồ qua React Portal gắn trực tiếp lên gốc trang để luôn nổi rõ trên thanh đầu trang và các bong bóng nổi.',
      'Hiển thị rõ chữ nút Điểm Danh trên màn hình điện thoại hẹp thay vì bị cắt thành "Điểm... Hôm nay".',
    ],
  },
  {
    version: 'v4.32.74',
    date: '06/12/2026',
    title: 'Sửa Triệt Để Toàn Bộ Lỗi Tính Năng Điểm Danh (Điểm Danh Tháng, Qua Ngày, Kho Quà & Đồng Bộ)',
    highlights: [
      'Khắc phục lỗi bấm Điểm Danh hoặc Điểm Danh Full các tháng đã qua không tự đồng bộ kho vĩnh viễn và thông báo huy hiệu ký ức trên React 19, đồng thời chống bấm đúp làm cộng/chặn nhầm.',
      'Tách riêng định danh hộp quà Vương Miện Giấc Mơ cuối tháng khỏi các mốc ngày 28/30 để không bị đè tên quà giữa tháng 2, tháng 30 ngày và tháng 31 ngày, tương thích trọn vẹn với hộp quà cũ trong kho.',
      'Tự động mở khóa đúng 00:00:00 mỗi ngày, giữ chuẩn số ngày đã điểm danh trên nút Góc Giải Trí khi sang tháng mới, khắc phục bộ nhớ đệm bỏ qua khi điểm danh bù tháng cũ và sửa lỗi điểm danh hằng ngày Scarlet Kingdom.',
    ],
  },
  {
    version: 'v4.32.73',
    date: '06/12/2026',
    title: 'Sửa Triệt Để Lỗi Trắng / Xám Màn Hình Preview Trên Samsung Browser & Tối Ưu Chunks Starlight 456 Minigame',
    highlights: [
      'Ngừng chặn yêu cầu điều hướng trang (navigate) trong Service Worker và tự dọn Service Worker cũ khi chạy trong khung Preview trên Samsung Browser để không bao giờ bị kẹt trắng hoặc xám màn hình.',
      'Trì hoãn kiểm tra phiên bản nền sau khi giao diện đã hiển thị đầy đủ, trả mã 404 chuẩn cho tệp mô-đun thiếu thay vì trả HTML, và chỉ đánh dấu đã tải xong sau khi React gắn xong giao diện.',
      'Gom gọn cửa hàng & dữ liệu Starlight Kingdom 456 minigame vào chunk độc lập và bảo vệ toàn bộ Sổ Nhật Ký Chưa Mở Khóa khi đọc dữ liệu cũ.',
    ],
  },
  {
    version: 'v4.32.72',
    date: '06/12/2026',
    title: 'Nâng Cấp STARLIGHT KINGDOM Lên 456 Minigame, Thêm Sổ Nhật Ký Minigame Chưa Mở Khóa & Chống Trắng Màn Hình Samsung Browser',
    highlights: [
      'Mở rộng trọn bộ kho trò chơi STARLIGHT KINGDOM từ 120 lên đầy đủ 456 minigame chơi trực tiếp (#001–#456, chia đều 76 game mỗi khu cho 6 chuyên ngành Nấu Ăn, Làm Bánh, Pha Chế, Nhà Hàng, Đấu Trường, Sáng Tạo).',
      'Bổ sung hệ thống mở khóa theo mốc lượt chơi từng khu kết hợp mở khóa sớm bằng tiền tệ, cùng tab mới Sổ Nhật Ký Chưa Mở theo dõi riêng 456 minigame (lọc Chưa Mở Khóa / Đã Mở Chưa Chơi / Đã Ghim / Đã Hoàn Thành / Lịch Sử Mở Khóa, mở nhanh 5 game đủ tiền và lưu ghi chú cá nhân).',
      'Tách chunk dữ liệu riêng, bổ sung lớp bảo vệ lỗi + tự tải lại mô-đun và phân trang 24 minigame mỗi trang để Samsung Browser / WebAPK di động hiển thị mượt mà, không bị trắng hay xám màn hình.',
    ],
  },
  {
    version: 'v4.32.71',
    date: '06/12/2026',
    title: 'Ra Mắt STARLIGHT KINGDOM — Cooking & Baking World: 120 Minigame, 8 Tiền Tệ, 15 Rương, Nhiệm Vụ Vô Hạn, Siêu Cửa Hàng 23 Khu & BXH 10 Hạng Mục',
    highlights: [
      'Tích hợp trọn bộ STARLIGHT KINGDOM — Cooking & Baking World ngay đầu Góc Giải Trí với 120 minigame có thể chơi trực tiếp chia đều 6 khu (Nấu Ăn, Làm Bánh, Pha Chế, Nhà Hàng, Đấu Trường, Sáng Tạo) cùng 7 độ khó, chấm điểm 5 tiêu chí (0–1.000 điểm), xếp hạng D → SSS và 7 chuỗi Combo.',
      'Xây dựng đầy đủ hệ thống phần thưởng & kinh tế: 8 loại tiền tệ, 5 nhánh EXP chuyên ngành, 6 cấp độ hiếm, 15 loại Rương mở trực tiếp, Kho vật phẩm không giới hạn và Lịch sử nhận thưởng mã định danh riêng.',
      'Bổ sung Hệ Thống Nhiệm Vụ Vô Hạn (Hàng ngày/Tuần/Tháng/Chuyên ngành/15 Đặc biệt + máy tạo QUEST #001+ không giới hạn), Siêu Cửa Hàng 23 Khu & 10 Cấp Độ (giỏ hàng xác nhận số dư trước/sau, mua nhanh, so sánh, quy đổi tiền/vật phẩm trùng, hoàn tiền, bộ sưu tập), Bảng Xếp Hạng 10 loại × 10 hạng mục, 7 Mùa Giải, 8 Lễ Hội và 65 Thành Tựu.',
    ],
  },
  {
    version: 'v4.32.70',
    date: '06/12/2026',
    title: 'Thêm Sổ Tay Công Thức Làm Bánh & Hiệu Ứng Hoạt Hình Lò Nướng Ra Lò Nóng Hổi Trong Góc Giải Trí',
    highlights: [
      'Thêm mục Sổ Tay Công Thức ngay trong khu Phố Ẩm Thực của Góc Giải Trí, cho phép tạo, chỉnh sửa, tìm kiếm, đánh dấu yêu thích và lưu vĩnh viễn các ý tưởng công thức làm bánh với đầy đủ trường: Tên món, Nguyên liệu, Các bước thực hiện, thời gian, nhiệt độ nướng và bí quyết riêng.',
      'Thiết kế hiệu ứng hoạt hình nhỏ Lò Nướng khi mở bất kỳ ý tưởng làm bánh nào: lò rung nhẹ kèm lửa ấm, tiếng chuông "Ting!" mở cửa lò tỏa tia sáng và trang công thức bật ra kèm làn khói ấm như vừa nướng chín nóng hổi.',
      'Hỗ trợ đánh dấu tick từng nguyên liệu, thanh tiến độ các bước làm bánh, nút nướng lại hiệu ứng và đồng bộ dữ liệu sổ tay tự động giữa Web và App PWA.',
    ],
  },
  {
    version: 'v4.32.69',
    date: '06/12/2026',
    title: 'Sắp Xếp Gọn Thanh Menu: Đẩy Kệ Thể Loại & Tag Lên Trên Kho Nhân Vật, Giữ Riêng Góc Giải Trí',
    highlights: [
      'Đưa mục Kệ Thể Loại & Tag lên ngay phía trên mục Kho Nhân Vật trên cả thanh menu Web và App di động.',
      'Xóa vĩnh viễn các nút minigame phụ khỏi thanh menu (Board Game, Uno, Tiệc Trà, Vườn Ngọt Ngào, Gà Rán Pha Lê Xanh), chỉ giữ lại duy nhất mục Góc Giải Trí cho gọn đẹp.',
    ],
  },
  {
    version: 'v4.32.68',
    date: '06/12/2026',
    title: 'Đổi Ảnh Nền Mới Bên Ngoài & Bên Trong Scarlet Kingdom (Khung Trong Suốt, Chữ Trắng Nổi Bật)',
    highlights: [
      'Thay nền mới (ảnh nến & sách cổ huyền bí) cho toàn bộ thẻ cổng giao diện bên ngoài của Scarlet Kingdom tại sảnh Góc Giải Trí và Góc Kinh Dị.',
      'Áp dụng riêng ảnh nền lâu đài trăng máu cho toàn bộ không gian bên trong Scarlet Kingdom cùng các cửa sổ trò chơi và bảng phụ.',
      'Chuyển toàn bộ khung, thẻ và hộp thoại bên trong Scarlet Kingdom sang nền trong suốt tinh tế kèm chữ màu trắng sáng rõ dễ đọc trên cả Web và App PWA.',
    ],
  },
  {
    version: 'v4.32.67',
    date: '06/12/2026',
    title: 'Thêm 28 Nền Hoạt Ảnh Ghé Tiệm Mới (Tổng 62 Nền), Tăng Tốc Chuyển Động Nhanh & Tối Ưu Siêu Mượt',
    highlights: [
      'Cập nhật trọn bộ 28 ảnh nền mới vào kho nền hoạt ảnh ghé tiệm (nâng tổng lên 62 nền sống động) kèm ảnh xem trước siêu nhẹ tải tức thì và hiệu ứng riêng theo từng chủ đề (cánh hoa đào, sao băng, lông vũ thiên thần, đàn cá san hô, vòng phép tinh vân).',
      'Tăng tốc toàn bộ chuyển động nền ghé tiệm lên nhanh và rõ nét hơn gấp 2.5–3.5 lần cho cả 34 nền cũ lẫn 28 nền mới, kích hoạt chuyển động sống động trên 100% nền trong kho.',
      'Gỡ bỏ các lớp hòa trộn toàn màn hình và bóng mờ tính lại mỗi khung hình gây giật lag, đồng thời tạm ngưng lớp thời tiết ẩn phía sau khi mở cổng chào giúp cả Web và App PWA chạy siêu mượt 60fps.',
    ],
  },
  {
    version: 'v4.32.66',
    date: '06/12/2026',
    title: 'Tối Ưu Hiệu Năng Siêu Mượt Vĩnh Viễn Cho Cả Web & App PWA (60fps, Không Giật Lag)',
    highlights: [
      'Tối ưu tầng đồ họa GPU & cuộn trang siêu mượt: tạm dừng hiệu ứng trang trí khi đang lướt, nén hình nền dung lượng lớn sang WebP nhẹ hơn 5–8 lần, thay thế hoạt ảnh nặng bằng GPU transform/opacity thuần và trì hoãn tải các lớp trang trí phụ để mở app tức thì.',
      'Gom gọn nhịp lưu dữ liệu & đồng bộ nền khi thao tác nhanh (kết hợp tự xả dữ liệu tức thì khi ẩn/đóng app để không bao giờ mất tiến độ), đồng thời giảm tối đa các bộ đếm ngầm và giới hạn hạt lấp lánh khi chạm liên tục trên điện thoại.',
      'Nâng cấp Service Worker Web & PWA: lưu đệm tốc độ cao cho mã nguồn đóng gói theo phiên bản và hình nền/biểu tượng tĩnh trong khi vẫn giữ cơ chế chống kẹt cache tự cập nhật bản mới nhất trên Vercel.',
    ],
  },
  {
    version: 'v4.32.65',
    date: '06/12/2026',
    title: 'Nâng Cấp Hồ Câu Cá: 40 Địa Điểm, 25 Cần Câu, 35 Mồi Trái Cây & Rau Củ, Đổi Màu Hồ Vô Hạn Tự Động',
    highlights: [
      'Mở rộng khu vực câu cá lên 40 địa điểm độc đáo chia theo 4 vùng (Hồ Sương, Suối Rừng, Biển Đêm, Đảo Huyền Bí), có nút chuyển nhanh, tìm kiếm và cộng thưởng % tiền $, tăng tỉ lệ hiếm riêng cho từng điểm.',
      'Nâng cấp Shop lên 25 loại cần câu từ cấp #1 đến #25 và 35 loại mồi câu hoàn toàn bằng trái cây (20 loại) và rau củ (15 loại), hỗ trợ lọc theo nhóm và chọn nhanh mồi đang có ngay tại mặt hồ.',
      'Bổ sung tính năng đổi màu hồ câu không giới hạn (bảng chọn màu toàn phổ, thanh trượt 0°–359°, độ rực màu) kết hợp chế độ tự động đổi màu ngẫu nhiên liên tục (tùy chỉnh tốc độ Nhanh · Vừa · Chậm hoặc tạm dừng bất cứ lúc nào).',
    ],
  },
  {
    version: 'v4.32.64',
    date: '05/12/2026',
    title: 'Thu Gọn Giao Diện Ghé Tiệm Vào “Nhật Ký Hiệu Ứng” & Chống Kẹt Cache Web/PWA Trên Vercel',
    highlights: [
      'Ẩn toàn bộ các ô nút tính năng, bộ tùy chỉnh tên/chuyển động Linh Thú và thanh chuyển đổi 7 hiệu ứng bên dưới vào gọn trong mục “Nhật ký hiệu ứng” đặt xếp ngay bên dưới “Hoạt ảnh & Màu”.',
      'Màn hình chào mừng lúc ghé tiệm nay chỉ giữ lại hình hoạt ảnh, ô lời chúc và nút “GHÉ TIỆM MUA BÁNH” cho thật tinh gọn, thoáng mắt trên cả điện thoại lẫn máy tính.',
      'Cấu hình cơ chế chống kẹt cache bản cũ trên Vercel & PWA cài ngoài màn hình chính: đóng dấu mã build tự động vào sw.js với skipWaiting() + clients.claim() + tự tải lại khi có bản deploy mới, và đặt Cache-Control: no-cache, no-store, must-revalidate cho index.html, sw.js và tệp phiên bản trong vercel.json mà vẫn giữ nguyên toàn bộ dữ liệu người dùng.',
    ],
  },
  {
    version: 'v4.32.63',
    date: '05/12/2026',
    title: 'Mini Game Câu Cá Hồ Tím Khói — 4 Bậc Hiếm + Rác, Shop Cần & Mồi, Balo Yêu Thích',
    highlights: [
      'Ra mắt Mini Game Câu Cá chạy mượt trong phiên tại Hồ Câu Cá với bảng màu tím khói · bạc · xanh ngọc nhạt, hiệu ứng loang màu, nền mờ ~20% và viền rắn uốn lượn thanh mảnh, không tràn ngang trên điện thoại và giữ nguyên nhạc nền tự động.',
      'Thiết kế mặt hồ cùng phao câu nhịp Thả cần → Chờ cắn → Kéo cá, hiển thị số dư tiền $ ở góc trên và chia 4 độ hiếm (Thường, Epic, Huyền Thoại, Vĩ Đại) kèm Rác giá trị $0–$3.',
      'Bổ sung Shop 2 tab Mua Cần Câu (nâng cấp & trang bị tăng tỉ lệ hiếm/thưởng $) và Mua Mồi Câu (mua theo lượt dùng), cùng Balo cá gắn Yêu thích (♥), bán lẻ từng con và nút Bán tất cả cá trong giỏ luôn bảo vệ giữ lại toàn bộ cá đã đánh dấu Yêu thích.',
    ],
  },
  {
    version: 'v4.32.62',
    date: '05/12/2026',
    title: 'SCARLET KINGDOM: Hệ Thống Phần Thưởng Thống Nhất, Item Shop 10 Phân Khu & Kho Vô Hạn (Infinite Inventory)',
    highlights: [
      'Ra mắt Hệ Thống Phần Thưởng thống nhất cho toàn bộ 120 minigame Scarlet Kingdom: First Clear, Replay, Perfect Clear, Secret Reward, điểm danh 7/14/30 ngày, 6 Nhiệm Vụ Ngày + Daily Completion Chest, 4 Nhiệm Vụ Tuần, 7 Thành Tựu Kinh Tế, Lịch Sử Lên Cấp, 5 Sự Kiện Limited giữ vĩnh viễn và 8 loại Rương Kho Báu có bảng xem trước tỷ lệ rơi.',
      'Xây dựng Item Shop 10 phân khu (Royal Market, Dark Item Shop, Cosmetic, Outfit kèm xem trước, Accessory, Collection, Treasure, Event, Rotating có đếm ngược, Secret Shop mở theo điều kiện) kèm Mua xác nhận, Giỏ Mua Hàng Loạt, Bán/Bán Hàng Loạt bảo vệ đồ khóa & Key Item, Quy Đổi (Item Exchange), Gửi Tặng (Gift) và Lịch Sử Giao Dịch.',
      'Tích hợp Kho Lưu Trữ Vô Hạn (Infinite Inventory) không giới hạn ô chứa, giữ nguyên bản sao trùng lặp, 12 danh mục, Grid/List, 10 chế độ sắp xếp, bộ lọc tùy chỉnh, Loadout Presets, Collection Book 6 bộ, Phòng Trưng Bày Cá Nhân, Trung Tâm Thông Báo và đồng bộ Web ↔ App ↔ Cloud không mất đồ.',
    ],
  },
  {
    version: 'v4.32.61',
    date: '05/12/2026',
    title: 'Gỡ Bỏ Bảng Pop-It & Máy Đo Độ Hợp Đôi, Đồng Bộ Tổng 345 Tính Năng Trên Web & App',
    highlights: [
      'Gỡ bỏ vĩnh viễn 2 mục Bảng Pop-It & Mochi Núng Nính và Máy Đo Độ Hợp Đôi khỏi Xứ Sở Kẹo Que và Góc Giải Trí.',
      'Cập nhật đồng bộ toàn bộ mô tả số lượng tính năng trên cả Web và App (Manifest, Tra Cứu Tính Năng, Bảng Cày Cấp, Quy Định Chung & Luna) từ 347 xuống 345 tính năng (200 địa điểm & góc tương tác).',
    ],
  },
  {
    version: 'v4.32.60',
    date: '05/12/2026',
    title: 'Thu Gọn Gói Build Chống Kẹt Phiên Bản App & Tăng Tốc Đồng Bộ Cloud Không Treo',
    highlights: [
      'Loại bỏ tình trạng nhân bản hàng chục MB thư mục ảnh vào gói build dist/ (và dọn ảnh chụp lỗi thừa), giúp gói cập nhật App nhẹ gấp nhiều lần để không bị kẹt lại ở v4.32.57.',
      'Chặn triệt để mã 304/ETag trên toàn bộ ES module /src/* và nâng cấp Service Worker dự phòng để Samsung Browser / WebAPK luôn nạp code mới nhất ngay khi mở app.',
      'Tăng tốc đồng bộ Cloud Firestore: bỏ qua bước nén/tải lại các nhân vật chưa đổi khi bấm Đồng bộ ngay, đẩy song song 4 nhân vật/lượt và ghi đồng thời các cụm dữ liệu Chủ Tiệm để App ↔ Web khớp tức thì không bị timeout.',
    ],
  },
  {
    version: 'v4.32.59',
    date: '05/12/2026',
    title: 'Bộ Hoạt Họa Hover Vô Hạn Cho Nhân Vật, Phá Kẹt Phiên Bản App & Chống Treo Đồng Bộ',
    highlights: [
      'Thêm Bộ Hiệu Ứng Hoạt Họa Không Giới Hạn khi di chuột qua các nhân vật trong danh sách tại Kệ Bánh Nhân Vật: 12 vũ đạo GPU 60fps (Holo 7 sắc, 3D Parallax nghiêng theo chuột, Bụi tiên & Sao băng, Hào quang Aurora, Spotlight nhung, Nhún kem ngọt...) phối màu ngẫu nhiên 360° vô hạn mỗi lần lướt và đồng bộ Web ↔ App.',
      'Khắc phục triệt để lỗi kẹt đồng bộ Cloud/Máy chủ sau khi Web cập nhật: thêm lá chắn timeout chống treo hàng đợi Firestore, tự chuyển cầu đồng bộ trực tiếp máy chủ & nhạc hai chiều ais-dev ↔ ais-pre.',
      'Nâng cấp Service Worker chặn cache HTML/phiên bản cho WebAPK/Samsung Browser và tự động đối chiếu phiên bản ais-dev ↔ ais-pre để nhận diện ngay bản mới v4.32.59.',
    ],
  },
  {
    version: 'v4.32.58',
    date: '05/12/2026',
    title: 'SCARLET KINGDOM 120 Minigame Kinh Dị, Nén Góc Giải Trí < 2MB Siêu Mượt & Đồng Bộ App',
    highlights: [
      'Ra mắt thế giới kinh dị tương tác SCARLET KINGDOM gồm 120 minigame chia thành 12 khu vực chủ đề, 10 cơ chế chơi, AI thực thể đồng hành, 135 huy hiệu và lưu ván tự động.',
      'Gỡ bỏ vĩnh viễn 3 mục Đếm Cừu 00:00, Quán Trà Hoa Chữa Lành và Cửa Hàng Kẹp Tóc & Nơ Bướm Kawaii khỏi Góc Giải Trí.',
      'Nén & tách nhỏ toàn bộ minigame Góc Giải Trí xuống siêu nhẹ (< 2MB), thêm thanh lọc khu vực 1 chạm và đồng bộ hai chiều Web ↔ App ↔ Cloud chạy mượt không lag.',
    ],
  },
  {
    version: 'v4.32.57',
    date: '05/12/2026',
    title: 'Candy Wonderland — Công Viên Giải Trí Pastel 45 Minigame, 5 Tiền Thưởng & Sweet Shop 9 Gian Hàng',
    highlights: [
      'Ra mắt khu vui chơi hoàn toàn mới Candy Wonderland – A Little World of Happiness theo phong cách Cute · Sweet · Pastel · Dreamy · Cozy.',
      'Tích hợp trọn vẹn 45 minigame tương tác chia thành 9 khu công viên: Daily Activities (01–05), Lucky Games (06–10), Creative Studio (11–15), Pet World (16–20), Puzzle Wonderland (21–25), Community (26–30), Chatbot World (31–35), Seasonal Events (36–40) và Collection & Achievements (41–45).',
      'Xây dựng hệ thống 5 loại tiền thưởng (Sweet Coins, Love Hearts, Lucky Tickets, Star Points, Event Points) cộng thưởng song song với Xu Dream/Candy/Star/EXP và đồng bộ hai chiều Web ↔ App ↔ Cloud.',
      'Mở cửa Sweet Shop 9 danh mục vật phẩm (Khung Avatar, Nền Hồ Sơ, Sticker, Bảng Tên, Thú Cưng, Gấu Bông, Decor, Bưu Thiếp, Vật Phẩm Mùa) với độ hiếm Common → Legendary và nút Mua / Trang Bị trực tiếp.',
    ],
  },
  {
    version: 'v4.32.56',
    date: '05/12/2026',
    title: '102 Ý Tưởng Kinh Dị, Kho 56 Hiệu Ứng Hoạt Ảnh GPU 60fps, Tủ Huy Hiệu Kinh Dị & Tối Ưu Siêu Mượt',
    highlights: [
      'Cập nhật trọn bộ 25 đề xuất ý tưởng kinh dị mới nhất vào Góc Kinh Dị / Trinh Thám (nâng tổng lên 102 ô khung cốt truyện rùng rợn, ma ám 03:33 & creepy-cute).',
      'Mở rộng Kho Hiệu Ứng Hoạt Ảnh Rùng Rợn từ 16 lên 56 hiệu ứng kinh dị đa phong cách với 16 chuyển động GPU 60fps mượt mà, tìm kiếm/lọc danh mục và đồng bộ trực tiếp vào Sổ Tay Ma Ám.',
      'Ra mắt Tủ Lưu Trữ Huy Hiệu Kinh Dị gồm 24 huy hiệu danh dự & 3 khay trưng bày ghim nổi, tự động tích lũy tiến trình từ phá án, minigame, nghi thức và đồng bộ toàn diện Web ↔ App ↔ Cloud.',
      'Tối ưu hiệu năng 60fps vĩnh viễn: tự động đóng băng hoạt ảnh khi ẩn tab/ứng dụng, rút gọn bóng chữ đa tầng gây nặng cuộn và cô lập render từng ô khung.',
    ],
  },
  {
    version: 'v4.32.55',
    date: '05/12/2026',
    title: 'Thêm 25 Ý Tưởng Góc Kinh Dị Mới (77 Idea) & Sắp Xếp Nhật Ký Kẹo Ngọt Dưới Rừng Nấm Pha Lê',
    highlights: [
      'Bổ sung 25 idea cốt truyện kinh dị, ma ám 03:33 & creepy-cute mới vào Góc Kinh Dị / Trinh Thám (nâng tổng lên 77 ô khung ý tưởng hoàn chỉnh với 24 Kỳ Án Cổ Điển, 27 Kinh Dị 03:33 và 26 Ngọt Ngào Ma Mị).',
      'Di chuyển mục Nhật Ký Kẹo Ngọt xuống xếp ngay phía dưới Rừng Nấm Pha Lê Cầu Vồng trong Góc Giải Trí theo đúng vị trí mong muốn của Chủ Tiệm.',
    ],
  },
  {
    version: 'v4.32.54',
    date: '05/12/2026',
    title: 'Đồng Bộ Cloud Toàn Diện Hai Chiều: 20 Bài Hát, 4 Phim, 69 Tags, Nhân Vật & Kho Xu',
    highlights: [
      'Nâng cấp Đồng Bộ Cloud (Kết Nối Google & Đồng Bộ Ngay) kéo và hợp nhất đầy đủ đồng thời 4 luồng dữ liệu: Nhân vật (/shared_characters), Rạp Chiếu Phim Mini (/shared_movies), Máy Nghe Nhạc (/shared_music) và Hồ sơ/Tags/Kho xu (/owner_cloud_sync) trước khi ghi ngược lại.',
      'Bảo vệ hai chiều chống thiết bị cài mới làm sống lại bài hát/phim mẫu đã xoá, đồng thời tự động đồng bộ lại danh sách nhạc & phim về máy chủ Tiệm Bánh và tái sử dụng bộ nhớ đệm Cloud để tiết kiệm tối đa lượt đọc Firestore.',
      'Hiển thị rõ thời điểm mở lại hạn mức đọc miễn phí Cloud Firestore (15:00 chiều VN / 00:00 PST) nếu chạm giới hạn ngày.',
    ],
  },
  {
    version: 'v4.32.53',
    date: '05/12/2026',
    title: 'Lá Chắn Bảo Vệ & Khôi Phục Trọn Vẹn 1 Tỷ 258 Triệu Xu Dream, Candy & Star',
    highlights: [
      'Thêm lá chắn bảo vệ kho xu lớn hai chiều trên cả máy chủ (/api/owner/full-sync) và Cloud Firestore: ngăn chặn tuyệt đối bản sao lưu cũ/lệch múi giờ (512.889) ghi đè kho xu Chủ Tiệm (1.258.912.209 Dream, 16.050.746 Candy & 212.791 Star).',
      'Ưu tiên hợp nhất & khôi phục dữ liệu Chủ Tiệm từ máy chủ trước khi đẩy đồng bộ lên Cloud Firestore ở cả lúc mở web lẫn khi bấm Đồng Bộ Ngay.',
    ],
  },
  {
    version: 'v4.32.52',
    date: '05/12/2026',
    title: 'Đóng Gói Nguyên Trạng Dữ Liệu Công Khai Cho Web Vercel & Mở Khóa Chủ Tiệm Bằng Google',
    highlights: [
      'Tự động đóng gói sẵn bản sao lưu tĩnh (static-catalog.json, static-music.json, static-progress.json) khi build để triển khai lên Vercel vẫn hiển thị đủ nhân vật, thế giới, tag, prompt, nhạc & giao diện nguyên trạng như bản Web chính.',
      'Hỗ trợ mở khóa Chủ Tiệm trực tiếp bằng Google (sylus1012@gmail.com) ngay trên bản web tĩnh Vercel (không cần máy chủ Express) để tự đồng bộ hai chiều với Cloud Firestore.',
    ],
  },
  {
    version: 'v4.32.51',
    date: '05/12/2026',
    title: 'Tiết Kiệm 70%+ Hạn Mức Đọc Cloud Firestore & Chống Chạm Giới Hạn Ngày',
    highlights: [
      'Ngưng mở listener Firestore dư thừa ở chế độ Khách khi máy chủ Tiệm Bánh đang hoạt động, đồng thời tăng thời gian chờ khôi phục phiên Google để tránh đọc trùng 2 lần khi tải lại trang.',
      'Tái sử dụng metadata Cloud vừa kéo trong vòng 15 giây khi bấm Đồng bộ hoặc kết nối Cloud Sync, cắt giảm một nửa số lượt quét bộ sưu tập nhân vật, phim, nhạc và hồ sơ Chủ Tiệm.',
      'Nâng thời gian chờ cầu nối App ↔ Web lên 12 giây, tự động lưu lại nhân vật kéo được từ peer sang máy chủ hiện tại và tự kiểm tra mở lại Cloud ngay khi qua mốc reset hạn mức.',
    ],
  },
  {
    version: 'v4.32.50',
    date: '05/12/2026',
    title: 'Lá Chắn Chống Ghi Đè & Khôi Phục An Toàn Dữ Liệu Chủ Tiệm Sau Khi Xoá / Cài Lại App',
    highlights: [
      'Ngăn chặn tuyệt đối trình duyệt mới/vừa xoá app ở chế độ Khách (hoặc mới tạo nhật ký ngày mới) tự đóng dấu thời gian làm ghi đè số dư xu, hồ sơ, linh thú hay 19 module dữ liệu đang lưu trên máy chủ & Google Cloud Firestore.',
      'Bảo vệ hai tầng trên cả Express (/api/owner/full-sync) và Firestore: khi Chủ Tiệm đăng nhập lại trên thiết bị vừa xoá app, toàn bộ dữ liệu Chủ Tiệm (nhân vật, xu, cấp độ, linh thú, nhật ký, cài đặt) tự động khôi phục nguyên vẹn.',
      'Bổ sung hướng dẫn & nút mở nhanh cổng khôi phục Chủ Tiệm ngay trong hộp thoại chào mừng khi thiết bị chưa có hồ sơ lưu cục bộ.',
    ],
  },
  {
    version: 'v4.32.49',
    date: '05/12/2026',
    title: 'Tắt ETag Máy Chủ & Dọn Sạch Cache Gốc Cho WebAPK Samsung Browser',
    highlights: [
      'Tắt hoàn toàn ETag mặc định trên Express và chặn mọi header điều kiện (304) trước khi phục vụ HTML, Service Worker, manifest và tệp kiểm tra phiên bản.',
      'Nâng cấp trình dọn cache tự động ép tải mới đồng thời cả "/" và "/index.html" (cache: reload), xoá cờ khóa tải lại khi bấm Làm mới thủ công.',
    ],
  },
  {
    version: 'v4.32.48',
    date: '05/12/2026',
    title: 'Thanh Trượt Điều Chỉnh Tốc Độ Đổi Màu (Phong Thư · Đồng Hồ Cát · Chuông Gió) & Nâng Cấp Chống Cache CDN',
    highlights: [
      'Bổ sung 3 thanh trượt điều chỉnh tốc độ tự đổi màu vô hạn (0,6 giây siêu nhanh tới 10,0 giây êm dịu) riêng cho Phong Thư Phép Thuật, Đồng Hồ Cát Ngân Hà và Chuông Gió ngay trong Cài đặt Tiệm Bánh (Giao diện & Màu chủ đạo).',
      'Đồng bộ tức thì tốc độ đổi màu hai chiều giữa Web (ais-dev), App (ais-pre) và biểu tượng góc dưới bên phải, tự điều chỉnh độ mượt chuyển sắc theo nhịp đã chọn.',
      'Tăng cường header chống cache CDN/Surrogate cho kiểm tra phiên bản PWA, sửa lỗi cắt gọn thẻ Build và hiển thị rõ nguồn đang mở (ais-dev / ais-pre).',
    ],
  },
  {
    version: 'v4.32.47',
    date: '04/12/2026',
    title: 'Tự Động Đổi Màu Vô Hạn 360° Cho Phong Thư, Đồng Hồ Cát & Chuông Gió (Đồng Bộ Web & App)',
    highlights: [
      'Bổ sung cơ chế tự động random màu sắc không giới hạn xuyên suốt toàn dải 360° mỗi 2,3 giây với chuyển sắc mượt 1 giây cho Phong Thư Phép Thuật, Đồng Hồ Cát Ngân Hà và Chuông Gió (cùng Hộp Nhạc Đu Quay).',
      'Thêm nút bật/tắt "Tự đổi màu" riêng cho từng hoạt ảnh ngay trên màn hình Ghé Tiệm Mua Bánh và bảng Màu Sắc, tự động đồng bộ hai chiều giữa Web (ais-dev) và App (ais-pre) cũng như biểu tượng góc dưới bên phải.',
    ],
  },
  {
    version: 'v4.32.46',
    date: '04/12/2026',
    title: 'Đặt Tên & Chọn Chuyển Động (Float · Bounce · Idle) Cho Linh Thú Melody & Phá Kẹt Phiên Bản App (Hết Kẹt v4.32.42)',
    highlights: [
      'Thêm tính năng đặt tên tự do cho Linh Thú Melody ngay trên giao diện Ghé Tiệm Mua Bánh, đồng bộ hiển thị lên thiệp chúc phúc và biểu tượng góc dưới bên phải trên cả Web & App.',
      'Thêm bộ chọn 3 kiểu chuyển động mượt 60fps cho linh thú ngay trong giao diện: Float (Lơ lửng), Bounce (Nhún nhảy) và Idle (Thư giãn), đồng bộ tức thì Web ↔ App.',
      'Khắc phục triệt để lỗi App PWA/WebAPK & bản Vercel bị kẹt ở v4.32.42: bổ sung kho kiểm tra phiên bản tĩnh /version.json & /build-version.json không cache (no-store), tự động gỡ đăng ký Service Worker cũ, xóa sạch bộ nhớ đệm HTML trước khi nạp lại và sửa nút Làm mới Sidebar để ép đồng bộ tức thì lên v4.32.46.',
    ],
  },
  {
    version: 'v4.32.45',
    date: '04/12/2026',
    title: 'Tự Động Random Màu Sắc Không Giới Hạn Cho Hộp Nhạc Đu Quay (Web & App)',
    highlights: [
      'Kích hoạt cơ chế tự động random màu sắc không giới hạn xuyên suốt toàn dải 360° mỗi ~2,3 giây với chuyển sắc mượt mà cho toàn bộ Hộp Nhạc Đu Quay (mái lều, trục xoắn, 6 dây sao treo, khoang thuyền, tay quay, nốt nhạc và quầng sáng).',
      'Thêm nút bật/tắt "Tự đổi màu" riêng cho Hộp Nhạc, khắc phục lỗi bị kẹt màu sau khi bấm "Lên dây cót · Đổi màu" và đồng bộ tự động đổi màu cho cả biểu tượng hộp nhạc góc dưới trên Web & App.',
    ],
  },
  {
    version: 'v4.32.44',
    date: '04/12/2026',
    title: 'Xoá Viền Tròn Nét Đứt Bên Ngoài Hộp Nhạc Đu Quay & Linh Thú Melody',
    highlights: [
      'Gỡ bỏ hoàn toàn viền tròn nét đứt xoay bên ngoài cả Linh Thú ban điều ước và Hộp Nhạc Đu Quay để nền và hoạt ảnh 3D nổi bật thoáng đẹp hơn, đồng bộ Web & App.',
    ],
  },
  {
    version: 'v4.32.43',
    date: '04/12/2026',
    title: 'Sửa Triệt Để Lỗi Menu Trượt Trong Suốt, Đè Nhãn 00:00 & Lỗi Không Tải Ảnh Trên Bản Build Vercel/Web',
    highlights: [
      'Bật copyPublicDir khi build (npm run build) và chuyển 4 ảnh đại diện mẫu sang import tĩnh để toàn bộ ảnh nền, ảnh bìa Trang chủ, ảnh nền menu, biểu tượng con dấu và hoạt ảnh Ghé tiệm hiển thị đầy đủ 100% khi deploy lên Vercel/Web tĩnh.',
      'Thêm nền màu đặc dự phòng cho menu trượt điện thoại (.menu-bg-surface) kết hợp nâng lớp hiển thị menu (z-70) và hạ lớp nhãn 00:00 · Đêm (z-38) để menu luôn rõ nét, không bao giờ bị trong suốt hay bị đè chữ.',
    ],
  },
  {
    version: 'v4.32.42',
    date: '04/12/2026',
    title: 'Hộp Nhạc Đu Quay 3D Quay Tròn 360° Giống Hệt Đu Quay Thật (Web & App)',
    highlights: [
      'Tách lớp hộp nhạc thành mái lều đu quay, trục xoắn vàng, 6 dây sao pha lê lơ lửng, khoang thuyền chuột hamster và tay quay lên cót thật.',
      'Hoạt ảnh quay tròn 360° như đu quay thật: 6 ngôi sao treo chạy vòng tròn trước–sau qua trục giữa kèm nhịp nhấp nhô lên xuống, mái lều sọc tím & đèn viền xoay liên tục, trụ vàng xoắn xoay, ngọc sáng chạy quanh thuyền và tay quay cót xoay mượt 60fps, tăng tốc khi bấm lên dây cót và đổi màu không giới hạn đồng bộ Web & App.',
    ],
  },
  {
    version: 'v4.32.41',
    date: '04/12/2026',
    title: 'Bướm Pha Lê Lớn Bay Đi Hẳn Rồi Quay Lại & Thêm Đàn Bướm Pha Lê Nhỏ Vỗ Cánh 3D',
    highlights: [
      'Nâng cấp đường bay cho chú bướm pha lê tím lớn: vỗ cánh 3D lượn giữa trời, bay vút đi hẳn ra ngoài khung hình rồi lượn vòng quay trở lại siêu mượt.',
      'Bổ sung đàn 5 chú bướm pha lê nhỏ phát sáng cũng vỗ cánh 3D bay lượn đan xen khắp bầu trời đêm và nền mây bướm, đồng bộ tức thì Web & App.',
    ],
  },
  {
    version: 'v4.32.40',
    date: '04/12/2026',
    title: 'Hoạt Ảnh Nền Live Wallpaper Thật: Bướm Lớn Vỗ Cánh Bay 3D, Mây Thật Trôi Liền Mạch, Sao Lớn Bay Xoay & Mạch Công Nghệ Chạy Sóng',
    highlights: [
      'Tách lớp trực tiếp từ ảnh nền thật thay vì dán hiệu ứng phụ: chú bướm pha lê tím lớn vỗ 2 cánh 3D bay lượn thật trên nền đêm, 2 tầng mây nền trời đêm sao băng trôi cuộn liên tục, 3 ngôi sao lớn nền sóng hồng bay xoay lấp lánh và bầu trời sao pha lê trôi nổi chiều sâu 3D.',
      'Thủy cung cổng ánh sáng xoay thật vòng tròn ánh sáng thánh tích cùng tia nước & đàn cá bóng mờ bơi qua; các nền công nghệ Cyber chạy sóng năng lượng theo đúng hướng mũi tên lên/xuống/chéo cùng vòng radar sáng đồng bộ mượt 60fps trên cả Web & App.',
    ],
  },
  {
    version: 'v4.32.39',
    date: '04/12/2026',
    title: 'Làm Lại Hoạt Ảnh Cát Thật Chảy Bên Trong Kính Đồng Hồ Cát Ngân Hà (Gỡ Thanh Màu & Giọt Giả)',
    highlights: [
      'Gỡ bỏ hoàn toàn thanh màu dọc và các giọt vẽ giả đè bên ngoài đồng hồ cát; tách lớp kính rỗng trong suốt giữ nguyên ánh trăng phản chiếu ở mặt trước.',
      'Hoạt ảnh cát ngân hà thật bên trong bầu kính trên tụt xuống mượt mà, giọt ngân hà vẽ gốc nhỏ rơi dọc cổ kính cùng bụi sao mịn, và bầu kính dưới dâng đầy đồng bộ đổi màu vô hạn trên cả Web & App.',
    ],
  },
  {
    version: 'v4.32.38',
    date: '04/12/2026',
    title: 'Thêm 17 Nền Động Lung Linh (34 Nền · Xoá Tai Nghe), Đồng Hồ Cát Nhỏ Giọt Mới, Hộp Nhạc Đu Quay & Tối Ưu Chống Lag 60fps Vĩnh Viễn',
    highlights: [
      'Bổ sung 17 nền ghé tiệm mới (nâng tổng 34 nền, đã xoá sạch tai nghe trên nền công nghệ ánh trăng) kèm hoạt ảnh chuyển động GPU lung linh cho bướm bay, sao lấp lánh, cá bơi & bong bóng, mưa sao băng, giao diện công nghệ, lửa xanh, lông vũ & cánh hoa đào.',
      'Thay mới hoàn toàn Đồng hồ cát vũ trụ chảy nhỏ giọt nhiều màu không giới hạn và bổ sung hoạt ảnh thứ 5 Hộp Nhạc Đu Quay xoá nền lung linh, đổi màu vô hạn & tự random điều ước/giai điệu.',
      'Đồng bộ trọn bộ 5 hoạt ảnh + 34 nền + biểu tượng góc dưới phải giữa App cài máy ↔ Web, đồng thời tối ưu chống lag triệt để (thumbnail nhẹ cho tab Background, xoá blur nặng, cô lập GPU) cho Web và App chạy mượt vĩnh viễn.',
    ],
  },
  {
    version: 'v4.32.37',
    date: '04/12/2026',
    title: 'Đồng Bộ Biểu Tượng Góc Dưới Phải Theo Hoạt Ảnh Ghé Tiệm Đang Chọn & Đổi Màu Vô Hạn',
    highlights: [
      'Biểu tượng nổi góc dưới bên phải tự động biến đổi khớp hoàn toàn với hoạt ảnh ghé tiệm đang chọn (Phong thư, Linh thú, Đồng hồ cát, Chuông gió, Con dấu hoặc tự random luân phiên cả 4 biểu tượng khi bật chế độ Ngẫu nhiên).',
      'Giữ nguyên ảnh xoá nền trong suốt, đồng bộ đổi màu không giới hạn và đồng bộ tức thì giữa App cài máy ↔ Web.',
    ],
  },
  {
    version: 'v4.32.36',
    date: '04/12/2026',
    title: 'Bộ 17 Nền Ghé Tiệm Pastel Mới, Tab Background Trong Bảng Màu & Tự Động Random Lời Chúc',
    highlights: [
      'Cập nhật trọn bộ 17 nền pastel mới làm nền giao diện ghé tiệm (tự động đổi ngẫu nhiên hoặc chọn cố định tuỳ thích) và bổ sung riêng tab Background trong bảng tuỳ chỉnh Hoạt ảnh & Màu.',
      'Thêm cơ chế tự động random lời chúc ngọt ngào / điều ước ngẫu nhiên liên tục cho cả 4 hoạt ảnh chào mừng và đồng bộ ngay giữa App cài máy ↔ Web.',
    ],
  },
  {
    version: 'v4.32.35',
    date: '04/12/2026',
    title: 'Chỉnh Thẳng Hoàn Toàn Phong Thư & Hoạt Ảnh Mở Nắp 3D Trồi Giấy Thư Từ Bên Trong',
    highlights: [
      'Cân phẳng phối cảnh 4 góc cho phong thư thẳng tắp hoàn toàn (không còn nghiêng lệch) và tách riêng lớp nắp mèo + dấu sáp 3D với thân phong thư.',
      'Nâng cấp hoạt ảnh tự động mở nắp phong thư gập lên thật 3D để tờ giấy thư viết tay mang thông điệp ngọt ngào ngẫu nhiên trồi thẳng từ bên trong túi thư lên, đồng bộ ngay App & Web.',
    ],
  },
  {
    version: 'v4.32.34',
    date: '04/12/2026',
    title: '4 Hoạt Ảnh Ghé Tiệm Mua Bánh Tự Do Chuyển Đổi (Xoá Nền · Đổi Màu Không Giới Hạn) & Đồng Bộ App ↔ Web',
    highlights: [
      'Bổ sung cơ chế chuyển đổi tự do 4 hoạt ảnh chào mừng mới xoá nền hoàn toàn (không còn cố định Con Dấu): Phong thư để thẳng tự động mở kèm 165+ thông điệp ngọt ngào ngẫu nhiên, Linh thú ban điều ước / lời chúc phúc ngẫu nhiên, Đồng hồ cát giữ nguyên góc chảy cát đa sắc không giới hạn và Chuông gió đổi màu vô hạn kèm hiệu ứng ngọt ngào ngẫu nhiên.',
      'Hỗ trợ random màu sắc không giới hạn, chọn màu tự do và đồng bộ trực tiếp lựa chọn hoạt ảnh ghé tiệm giữa cả App cài máy lẫn Web.',
    ],
  },
  {
    version: 'v4.32.33',
    date: '04/12/2026',
    title: 'Đồng Bộ Chính Xác Toàn Bộ Nhân Vật & Thư Viện Thể Loại/Tag Giữa App Cài Máy ↔ Web',
    highlights: [
      'Sửa triệt để lỗi bỏ qua lệnh đẩy Cloud khi lưu nhân vật mới (useKeepalive) và nâng cấp cơ chế nén thông minh để mọi nhân vật mới trên App luôn đẩy ngay lên Cloud Firestore không sót chiếc bánh nào.',
      'Đồng bộ trực tiếp toàn bộ danh sách Thể loại/Tag & Bộ sưu tập qua Cloud Firestore, tự động kéo (Pull) trước khi đẩy (Push) khi bấm Đồng Bộ Ngay và tự ghi đầy đủ sang máy chủ Web.',
    ],
  },
  {
    version: 'v4.32.32',
    date: '04/12/2026',
    title: 'Làm Gọn Khung Chào Mừng Ghé Tiệm & Đưa Nút Nướng Nhân Vật Mới Lên Trên Khám Phá Nhân Vật',
    highlights: [
      'Gỡ bỏ 3 nút Tiệc Trà & Tiên Tri, Vườn Ngọt Ngào và Tiệm Gà Rán Pha Lê Xanh khỏi khung chào mừng đầu trang cho thoáng đẹp.',
      'Đẩy nút Nướng nhân vật mới lên ngay phía trên Khám phá nhân vật và đồng bộ bản mới v4.32.32 cho cả Web lẫn App cài máy.',
    ],
  },
  {
    version: 'v4.32.31',
    date: '04/12/2026',
    title: 'Đưa Love Dream Outfit Card System Ra Mục Riêng Ngay Dưới Đế Quốc Kẹo Cầu Vồng & Ảnh Nền Collection Book Trong Suốt Chữ Đen',
    highlights: [
      'Tách riêng Love Dream Outfit Card System thành mục độc lập nằm ngay bên dưới Đế Quốc Kẹo Cầu Vồng trong Góc Giải Trí.',
      'Áp dụng ảnh nền Love Dream Card Collection Book trong suốt với chữ đen sắc nét cho cả thẻ mục bên ngoài lẫn toàn bộ không gian 16 tính năng bên trong, đồng bộ trọn vẹn Web & App.',
    ],
  },
  {
    version: 'v4.32.30',
    date: '04/12/2026',
    title: 'Xoá Sạch Toàn Bộ Phụ Kiện Outfit Trong Love Dream (Chuẩn Bị Ảnh Mới) & Đồng Bộ App ↔ Web',
    highlights: [
      'Xoá bỏ hoàn toàn toàn bộ thẻ phụ kiện Outfit (cả 8 thẻ phụ kiện mặc định lẫn 8 thẻ phụ kiện ô thứ 4), bộ lọc Phụ kiện và khay chọn phụ kiện trong Love Dream Outfit Card System để chờ bộ ảnh phụ kiện mới của anh.',
      'Chuyển Phòng Thay Đồ, My Lookbook, Bìa Tạp Chí, Xưởng Chế Tác DR, Đấu Trường Style và Full Coord Bonus (+450 AP) sang chuẩn trọn bộ 3 món TOPS · BOTTOMS · SHOES sắc nét, đồng bộ App ↔ Web.',
    ],
  },
  {
    version: 'v4.32.29',
    date: '04/12/2026',
    title: 'Đẩy Cập Nhật Tức Thì Cho App (Hết Kẹt v4.32.27) & Đồng Bộ Trọn Bộ 16 Mục Love Dream',
    highlights: [
      'Khắc phục triệt để lỗi App cài máy (PWA) bị kẹt bản v4.32.27 do trình duyệt giữ cache 304 cho index.html: gỡ bỏ hoàn toàn ETag/304 cho khung HTML, gắn mã phiên bản trực tiếp vào URL module và khôi phục tín hiệu cập nhật an toàn từ Service Worker.',
      'Rút ngắn chu kỳ tự kiểm tra bản mới xuống 10 giây để App và Web luôn khớp ngay bản v4.32.29 cùng trọn bộ 16 mục Love Dream Outfit Card System.',
    ],
  },
  {
    version: 'v4.32.28',
    date: '04/12/2026',
    title: 'Siêu Bản Cập Nhật Love Dream Outfit Card System (16 Mục Toàn Diện) & Đồng Bộ App ↔ Web',
    highlights: [
      'Bổ sung trọn bộ 12 nâng cấp mới cho Love Dream: Ô Phụ Kiện Thứ 4 (Full 4-Piece +450 AP), Gacha Booster x1/x10 & Album %, Sổ Tay My Lookbook gắn Nhân Vật, Đấu Trường Style (S/SS/SSS), Thẻ Hologram 3D & Nâng Sao ★1→★5.',
      'Thêm 7 khu vực mới: Xưởng Chế Tác Dream Rare (DR), Giải Đấu 4 Mùa (Huy Chương & Khung Sân Khấu), Studio Bìa Tạp Chí (tải ảnh PNG), Nhóm Idol Duo/Trio, Phòng Bói Phong Cách (+30% Bonus), Bảng Xếp Hạng Brand & Hào Quang, và Quầy Đơn Thiết Kế.',
      'Nâng cấp thanh tab lướt ngang 1 hàng mượt mà, bộ lọc Đã sưu tầm / Yêu thích, cập nhật đầy đủ mô tả tính năng và đồng bộ toàn bộ tiến trình Love Dream hai chiều App ↔ Web.',
    ],
  },
  {
    version: 'v4.32.27',
    date: '04/12/2026',
    title: 'Chống Trắng Trang Tuyệt Đối Trên Samsung Browser, Tối Ưu Tải Nhanh Gzip & Ngừng Tự Reload Ảo',
    highlights: [
      'Phục vụ trực tiếp gói bundle đã nén gzip siêu nhẹ (~95% dung lượng nhẹ hơn so với tải rời 19.5MB), giúp Web & Preview mở tức thì trên điện thoại Samsung Browser và giảm mạnh RAM máy chủ.',
      'Loại bỏ hoàn toàn vòng lặp tự reload ảo mỗi khi máy chủ khởi động lại và bỏ chặn fetch trong Service Worker gây treo tải module.',
      'Thêm màn hình chờ pastel & cơ chế tự khôi phục kèm nút "Tải lại Tiệm Bánh" ngay trong khung khởi động để không bao giờ bị màn hình trắng xoá.',
    ],
  },
  {
    version: 'v4.32.26',
    date: '04/12/2026',
    title: 'Cầu Đồng Bộ Trực Tiếp App ↔ Web Không Phụ Thuộc Hạn Mức Cloud Firestore',
    highlights: [
      'Bổ sung cầu đồng bộ trực tiếp giữa App (ais-pre) và Web (ais-dev) cho toàn bộ Nhân vật, 64 Tags (kèm Thanh Mai Trúc Mã), Prompt và Ảnh — tự động kéo & đẩy hai chiều ngay cả khi Cloud Firestore chạm hạn mức đọc miễn phí trong ngày.',
    ],
  },
  {
    version: 'v4.32.25',
    date: '04/12/2026',
    title: 'Đồng Bộ Đủ 64 Tags Kèm Tag Mới "Thanh Mai Trúc Mã" Cho Cả Web & App',
    highlights: [
      'Bổ sung tag mới "Thanh Mai Trúc Mã" vào kho thể loại chuẩn, danh mục máy chủ và kho lưu trữ tag vĩnh viễn, đồng bộ tròn 64 tags khớp hoàn toàn giữa Web và App.',
    ],
  },
  {
    version: 'v4.32.24',
    date: '04/12/2026',
    title: 'Tab Daily Mission Lướt Ngang, Nút Làm Mới 5s Cho Nhiệm Vụ Đặc Biệt & Giảm Chu Kỳ Sự Kiện Xuống 5 Phút',
    highlights: [
      'Nâng cấp thanh chuyển đổi giữa Kho Nhiệm Vụ Thường và Nhiệm Vụ Đặc Biệt thành dạng tab lướt ngang mượt mà trên 1 hàng duy nhất.',
      'Bổ sung nút đếm ngược "Làm mới nhiệm vụ sau 5s" cho cả tab Nhiệm Vụ Đặc Biệt (tự xoay vòng lễ hội & sự kiện mỗi 5 giây hoặc nhấn để đổi ngay).',
      'Rút ngắn chu kỳ xuất hiện sự kiện Lễ / Bất Ngờ từ 1 giờ xuống còn 5 phút.',
    ],
  },
  {
    version: 'v4.32.23',
    date: '04/12/2026',
    title: 'Đồng Bộ Toàn Bộ Tổng Số 347 Tính Năng & Tách Riêng Tab Nhiệm Vụ Đặc Biệt (Lễ Hội & Sự Kiện)',
    highlights: [
      'Cập nhật đồng bộ toàn bộ nút Tra Cứu 347 Tính Năng, khung Quy Định Chung và toàn hệ thống từ 349 xuống 347 tính năng.',
      'Thêm tab riêng "🎊 Nhiệm Vụ Đặc Biệt" trong Daily Mission để gom trọn toàn bộ nhiệm vụ Ngày Lễ, Lễ Hội Mùa (Valentine 14/2, Hoa Đăng, Giáng Sinh Noel, Ánh Sáng Linh Thú...) và Sự Kiện Bất Ngờ vào một kho riêng biệt.',
      'Tách hoàn toàn kho Nhiệm Vụ Thường (tự xoay vòng 5s, tối đa 9 nhiệm vụ) với kho Nhiệm Vụ Đặc Biệt (kèm nút đổi nhiệm vụ lễ hội riêng và quà tặng giới hạn).',
    ],
  },
  {
    version: 'v4.32.22',
    date: '04/12/2026',
    title: 'Xoá Vĩnh Viễn Tag Anime World & Cơ Chế Lưu Vĩnh Viễn Các Tags Mới Tạo Thêm',
    highlights: [
      'Xoá vĩnh viễn tag Anime World khỏi kho thể loại, bộ lọc mặc định và danh sách gợi ý trên toàn hệ thống.',
      'Tích hợp Kho Lưu Trữ Vĩnh Viễn đa tầng cho các Tag/Thể loại mới tạo thêm (đồng bộ tức thì vào LocalStorage Vault, IndexedDB, Máy chủ Danh mục & Owner Full-Sync), đảm bảo mọi tag mới tạo không bao giờ bị mất khi tải lại trang hay chuyển đổi giữa Web và App.',
    ],
  },
  {
    version: 'v4.32.21',
    date: '04/12/2026',
    title: 'Khắc Phục Lỗi Trắng Màn Hình Preview, Xoá Vĩnh Viễn Khu Nhà & Sáng Tạo & Cập Nhật Tổng 347 Tính Năng',
    highlights: [
      'Khắc phục triệt để lỗi xung đột định tuyến module ảnh /src/assets/*?import khiến màn hình Preview bị trắng trên trình duyệt.',
      'Xoá vĩnh viễn danh mục Khu Nhà & Sáng Tạo kèm 2 tính năng Dọn Nhà và Trang Trí Nhà giúp Web & App nhẹ và mượt hơn.',
      'Cập nhật đồng bộ tổng số tính năng trên mô tả Góc Giải Trí và bảng tra cứu thành 347 địa điểm & hoạt động ngọt ngào đa sắc màu.',
    ],
  },
  {
    version: 'v4.32.19',
    date: '04/12/2026',
    title: 'Khắc Phục Triệt Để Kẹt Phiên Bản 32.14 Trên App & Đồng Bộ Trọn Bộ 8 Bộ Thẻ PR (24 Thẻ Lẻ)',
    highlights: [
      'Khắc phục tận gốc lỗi gói build bị phình dung lượng gấp đôi (nhân bản thư mục ảnh public/ vào dist/) khiến máy chủ App (ais-pre) bị kẹt ở bản v4.32.14 không nhận được bản mới từ Web.',
      'Tối ưu dung lượng gói build nhẹ gấp 4 lần và nâng cấp Service Worker tự động ép làm mới khi nhảy phiên bản, đảm bảo App cài trên điện thoại và Web luôn đồng bộ tức thì sau mỗi lần cập nhật.',
      'Đồng bộ đầy đủ 8 bộ sưu tập PR (24 ô khung thẻ riêng lẻ TOPS · BOTTOMS · SHOES kèm mã thẻ chuẩn) trong Love Dream Outfit Card System.',
    ],
  },
  {
    version: 'v4.32.18',
    date: '04/12/2026',
    title: 'Cập Nhật Thêm 5 Bộ Thẻ PR Mới (15 Ô Khung Thẻ Lẻ) Vào Love Dream Outfit Card System',
    highlights: [
      'Tải lên và tách riêng lẻ thêm 5 bảng thẻ PR mới (15 ô khung thẻ riêng biệt TOPS · BOTTOMS · SHOES) vào Love Dream Outfit Card System, nâng tổng bộ sưu tập lên 8 bộ PR (24 thẻ riêng lẻ).',
      'Bổ sung trọn bộ mã thẻ chuẩn theo ảnh: Forest Melody (FM-01-004 · FM-01-005 · FM-01-006), Synthetic Dream Set III (SD-01-001..003), Bunny Parade (BP-01-001..003), Stardust Angel (SA-01-001..003) và Synthetic Dream Set IV (SD-01-001..003).',
      'Đồng bộ tức thì toàn bộ 24 ô khung thẻ PR kèm Băng Chuyền Ngắm Thẻ HD và Thanh Tìm Kiếm ở đầu trang cho cả Web và App trên máy.',
    ],
  },
  {
    version: 'v4.32.17',
    date: '04/12/2026',
    title: 'Đổi Tên Tính Năng Thành Love Dream Outfit Card System, Đưa Thanh Tìm Kiếm Card Lên Đầu & Xoá Vĩnh Viễn Các Brand Gốc Anime',
    highlights: [
      'Xoá vĩnh viễn toàn bộ các brand gốc trong Anime, chỉ giữ lại bộ sưu tập PR của anh: Synthetic Dream (Set I & Set II) và Bunny Arcade cùng 9 ô khung thẻ riêng lẻ (SD-01-001..003, BA-01-001..003).',
      'Đổi tên mục tính năng trong Góc Cửa Tiệm thành "Love Dream Outfit Card System".',
      'Đưa khung Tìm Kiếm & Lọc Thẻ Outfit Card lên ngay trên đầu tính năng và đồng bộ tức thì cho cả Web lẫn App.',
    ],
  },
  {
    version: 'v4.32.16',
    date: '04/12/2026',
    title: 'Đồng Bộ Tức Thì App & Web: 3 Bộ Thẻ PR (Synthetic Dream I & II, Bunny Arcade) Tách Ô Riêng Kèm Mã Số',
    highlights: [
      'Ép làm mới bộ nhớ đệm phiên bản trên App cài trong máy để lên thẳng bản mới nhất đồng bộ 100% với Web.',
      'Tải và tách riêng lẻ trọn bộ 9 thẻ Outfit Card PR từ 3 bảng ảnh gốc: Synthetic Dream Set I (SD-01-001 · SD-01-002 · SD-01-003), Synthetic Dream Set II (SD-01-001 · SD-01-002 · SD-01-003) và Bunny Arcade (BA-01-001 · BA-01-002 · BA-01-003).',
      'Mỗi món (TOPS · BOTTOMS · SHOES) đều có ô khung thẻ riêng biệt kèm đúng mã số thẻ, Style, 5 sao vàng, Appeal Point (970 / 990 / 950 / 960 / 980 / 920) và Băng Chuyền Ngắm Thẻ HD.',
    ],
  },
  {
    version: 'v4.32.14',
    date: '04/12/2026',
    title: 'Khôi Phục Bộ Đếm Làm Mới Nhiệm Vụ Sau 5s Liên Tục & Tính Năng Aikatsu World',
    highlights: [
      'Khôi phục huy hiệu đếm ngược "Làm mới nhiệm vụ sau 5s" chạy liên tục không bị dừng ở trạng thái "Đã đủ nhiệm vụ hôm nay" khi danh sách đủ 9 nhiệm vụ.',
      'Tự động xoay vòng làm mới nhiệm vụ mỗi 5 giây (ưu tiên thay nhiệm vụ đã nhận hoặc chưa làm, giữ nguyên nhiệm vụ đã hoàn thành chờ nhận thưởng và nhiệm vụ Lễ/Bất Ngờ).',
      'Bổ sung thế giới thần tượng Aikatsu World vào Góc Cửa Tiệm kèm từng ô khung thẻ Outfit Card riêng (#AK-01 đến #AK-24+), Băng Chuyền HD và Tự Tách Khung Thẻ.',
    ],
  },
  {
    version: 'v4.32.13',
    date: '04/12/2026',
    title: 'Ra Mắt Tính Năng Aikatsu World — Tủ Thẻ Outfit Card Riêng Kèm Mã Số, Băng Chuyền HD & Tự Tách Khung Thẻ',
    highlights: [
      'Bổ sung thế giới thần tượng Aikatsu World vào Góc Cửa Tiệm với từng ô khung thẻ Outfit Card riêng biệt kèm mã số (#AK-01 đến #AK-24+).',
      'Tích hợp Băng Chuyền Ngắm Outfit HD (High-Resolution Horizontal Carousel), Phòng Thay Đồ Aikatsu System, Sân Khấu Biểu Diễn Live và công cụ Tự Tải Ảnh & Tách Khung Card Hàng Loạt.',
      'Đồng bộ tự động siêu mượt vĩnh viễn trên cả Web và App cài trên máy.',
    ],
  },
  {
    version: 'v4.32.6',
    date: '02/12/2026',
    title: 'Gom Các Tính Năng Đồ Ăn Về Phố Ẩm Thực, Đổi Tên Xưởng Nấu Sốt Phủ Gà Rán & Gom Các Cửa Tiệm Về Góc Cửa Tiệm',
    highlights: [
      'Xếp toàn bộ các tính năng liên quan đến đồ ăn, thức uống & làm bánh xuống khu vực Phố Ẩm Thực.',
      'Đổi tên mục nấu sốt gà rán thành “Xưởng Nấu Sốt Phủ Gà Rán” tại Phố Ẩm Thực.',
      'Xếp toàn bộ các cửa tiệm (Tiệm Hoa Ép & Làm Bookmark Cổ Tích, Tiệm Xâu Vòng Tay Hạt Cườm & Charm Dâu, Tiệm Nước Hoa Kẹo Bông & Mùi Hương, Tiệm Bó Hoa Tươi & Thiệp Ruy-Băng, Cửa Hàng Kẹp Tóc & Nơ Bướm Kawaii...) xuống khu vực Góc Cửa Tiệm và đồng bộ ngay cho cả Web lẫn App.',
    ],
  },
  {
    version: 'v4.32.5',
    date: '02/12/2026',
    title: 'Trợ Lý Kẹo Ngọt Bổ Sung +54 Idea Mới & Tối Ưu Siêu Mượt',
    highlights: [
      'Giữ nguyên toàn bộ câu chữ mô tả gốc của hệ thống, chỉ cập nhật số lượng tính năng (347 tính năng, 98 tính năng Rừng Nấm Pha Lê, 52 Ô Khung Ý Tưởng Kỳ Án, 144+ ý tưởng mở rộng).',
      'Bổ sung trọn bộ 54 idea mới vào Rừng Nấm Pha Lê Cầu Vồng, Kho Idea Nhật Ký Chủ Tiệm, Góc Kinh Dị Trinh Thám và Kho Idea Mở Rộng.',
      'Tối ưu chống lag toàn diện cho cả Web và App chạy siêu mượt.',
    ],
  },
  {
    version: 'v4.32.2',
    date: '02/12/2026',
    title: 'Cố Định Khung Mặc Định Nút “GHÉ TIỆM MUA BÁNH” & Giữ Nguyên Đổi Màu Chữ',
    highlights: [
      'Xoá toàn bộ các mẫu khung chữ phụ của nút “GHÉ TIỆM MUA BÁNH” trong cổng Con Dấu, giữ cố định khung mặc định Pastel trong trẻo.',
      'Giữ nguyên cơ chế đổi màu chữ không giới hạn và đổi Font chữ cho nút “GHÉ TIỆM MUA BÁNH” cũng như màu vòng tròn Con Dấu.',
      'Nạp trực tiếp toàn bộ hộp thoại vào gói khởi chạy chính giúp mở cổng tài khoản siêu tốc trên cả Web và App.',
    ],
  },
  {
    version: 'v4.31.9',
    date: '02/12/2026',
    title: 'Thêm Tab Thông Báo Đăng Tải Char Mới & Tab Riêng Viết Thông Báo Chỉnh Sửa Web & App',
    highlights: [
      "Thêm tab riêng '🧁 Char Mới': Tự động bật và đẩy thông báo lên cả Web và App trên máy ngay khi anh đăng tải nhân vật mới, đồng thời cho phép anh chọn bất kỳ nhân vật nào để viết/sửa/xóa lời nhắn thông báo ra mắt kèm nút bấm vào trò chuyện ngay.",
      "Thêm tab riêng '✍️ Viết TB Web & App': Cho phép anh tự tay soạn tiêu đề, nhãn phiên bản và các gạch đầu dòng thông báo chỉnh sửa Web & App, phát đồng bộ tức thì lên cả trình duyệt Web lẫn App cài trong máy.",
      "Thêm 2 nút mở nhanh '🧁 TB Char mới' và '✍️ Viết TB Web/App' ngay trong thanh Menu Sidebar để truy cập 1 chạm.",
    ],
  },
  {
    version: 'v4.31.8',
    date: '02/12/2026',
    title: 'Khóa Riêng Mục Đồng Bộ Cloud Web ↔ App Chỉ Mình Chủ Tiệm Thấy & Bổ Sung 37 Khung Avatar HD',
    highlights: [
      'Khóa ẩn hoàn toàn mọi nút và khu vực Đồng Bộ Cloud Web ↔ App trên thanh Header, Menu Sidebar, Cổng đăng nhập Chủ Tiệm, Cài Đặt Sao Lưu và Rạp Phim — chỉ duy nhất một mình anh (khi đã mở khóa Chủ Tiệm) mới nhìn thấy và sử dụng được.',
      'Thêm mới trọn bộ 37 khung avatar vào tab Khung Đặc Biệt trong Shop Khung Avatar: bộ Pastel Thiên Thần/Tai Thỏ/Tai Mèo/Jirai, bộ 12 Cung Hoàng Đạo Trăng Sao, bộ 4 khung Tân Xuân Chibi và bộ khung Sự Kiện Sắc Màu.',
      'Tách nền trong suốt 100% cả viền ngoài lẫn lòng tròn bên trong, xoá sạch watermark và nâng cấp độ nét chuẩn HD 512×512 sắc nét.',
    ],
  },
  {
    version: 'v4.31.6',
    date: '02/12/2026',
    title: 'Đồng Bộ Giao Diện Nút Ngọn Lửa 00:00 Trong Mục Sáng Tối Trên Cả App Trong Máy & Web',
    highlights: [
      'Ép làm mới toàn bộ bộ nhớ đệm module trên App cài trong máy (Samsung Browser / WebAPK) để nút Ngọn Lửa 00:00 nằm gọn hoàn toàn bên trong bảng Sáng / Tối đồng bộ 100% với bản Web.',
      'Rút ngắn dòng thông báo khi bật chế độ 00:00 thành nhãn nhỏ gọn `00:00 · Đêm` ở góc trên và mở khóa bảng màu độ sáng & màu nền web vô hạn 16,7 triệu màu.',
      'Khóa ngắt mạch bảo vệ hạn mức Cloud Firestore trong bộ nhớ trình duyệt và giữ nút Đồng Bộ luôn xanh mượt không báo đỏ.',
    ],
  },
  {
    version: 'v4.31.5',
    date: '02/12/2026',
    title: 'Xếp Ngọn Lửa 00:00 Vào Mục Sáng Tối, Màu Độ Sáng Vô Hạn & Tối Ưu Siêu Mượt',
    highlights: [
      'Gom gọn chế độ Ngọn Lửa 00:00 vào ngay trong bảng Sáng / Tối, đồng thời rút ngắn dòng thông báo khi bật thành nhãn nhỏ gọn `00:00 · Đêm` không che lấp bất kỳ tính năng nào.',
      'Nâng cấp thanh Màu Độ Sáng & Màu Nền Web thành bảng màu vô hạn 16,7 triệu màu tùy chỉnh tự do từ 0% đến 100%.',
      'Tối ưu bộ nhớ đệm đồng bộ Cloud Firestore, thu gọn DOM ẩn của Máy Nghe Nhạc (vẫn phát YouTube liên tục), giảm tải hiệu ứng chạm và bộ đếm nền giúp App & Web chạy siêu mượt vĩnh viễn.',
    ],
  },
  {
    version: 'v4.31.4',
    date: '02/12/2026',
    title: 'Thêm Nút Sửa Phim Đã Đăng Trong Rạp Phim Mini & Rạp Chiếu Phim',
    highlights: [
      'Thêm nút Sửa phim (biểu tượng cây bút) ngay trên khung phim đang chiếu và từng dòng danh sách trong Rạp Phim Mini để anh sửa tên phim, link YouTube hoặc mô tả chỉ với 1 chạm.',
      'Thêm nút Sửa thông tin phim trực tiếp trên từng thẻ phim trong Rạp Chiếu Phim thuộc Góc Giải Trí, giúp chỉnh sửa nhanh gọn cả trên App và Web mà không cần xoá đi đăng lại.',
    ],
  },
  {
    version: 'v4.31.3',
    date: '02/12/2026',
    title: 'Nút Đồng Bộ Cloud Trực Tiếp Trên App & Sửa Hiển Thị Lỗi Cloud Sync',
    highlights: [
      'Thêm nút Đồng Bộ Cloud App ↔ Web ngay trên thanh Header đầu trang, trong Menu Sidebar và trong cổng Chủ Tiệm để anh bấm 1 chạm là kết nối/đồng bộ trên cả App lẫn Web.',
      'Sửa lỗi che giấu thông báo lỗi Cloud Firestore khi bấm Đồng Bộ Ngay và hiển thị rõ ràng nguyên nhân/mã lỗi đăng nhập Google hoặc quyền Cloud ngay trên màn hình.',
      'Tự động nén & bảo vệ dữ liệu lồng mảng/vượt 1MB trước khi gửi lên Cloud Firestore để nhân vật, phim, nhạc và sổ tay Chủ Tiệm đồng bộ mượt mà giữa App và Web.',
    ],
  },
  {
    version: 'v4.31.2',
    date: '02/12/2026',
    title: 'Khôi Phục & Chống Nuốt Phim Khi Đồng Bộ Cloud App ↔ Web',
    highlights: [
      'Ngăn chặn triệt để lỗi danh sách xoá cũ (stale tombstone) từ Web/máy cũ vô tình xoá mất phim đang có trên App khi đồng bộ Cloud Firestore và Express.',
      'Thêm dấu thời gian xác nhận xoá phim (deletedMovieTimestamps) và cơ chế tiếp tục đồng bộ hết danh sách ngay cả khi một bản ghi đơn lẻ gặp sự cố.',
      'Thêm nút Kết nối Cloud / Đồng bộ ngay trực tiếp bên trong Rạp Phim Mini và Rạp Chiếu Phim để anh kiểm tra và bật đồng bộ Google Cloud Sync ngay trên cả App và Web.',
    ],
  },
  {
    version: 'v4.31.1',
    date: '02/12/2026',
    title: 'Sửa Lỗi Quyền Ghi Cloud Sync & Đồng Bộ Phim/Nhạc Chủ Tiệm',
    highlights: [
      'Cập nhật và triển khai lại Firestore Security Rules cho /owner_cloud_sync và /shared_movies để Chủ Tiệm (sylus1012@gmail.com) tạo & cập nhật dữ liệu đám mây mượt mà không còn lỗi Missing or insufficient permissions.',
      'Thêm hàng đợi tuần tự chống xung đột ghi đè khi App và Web đồng bộ đồng thời cùng lúc và tự động khởi tạo bản ghi quyền Chủ Tiệm (/admins/{uid}).',
      'Mở rộng giới hạn trường dữ liệu cho /shared_characters, /shared_movies và /shared_music để đồng bộ ổn định mọi phim và nhân vật mới.',
    ],
  },
  {
    version: 'v4.31.0',
    date: '02/12/2026',
    title: 'Nâng Cấp Đồng Bộ Cloud Sync Thời Gian Thực Toàn Diện App ↔ Web',
    highlights: [
      'Mở rộng Cloud Sync Google Firestore cho Rạp Chiếu Phim Mini (/shared_movies): mọi phim & trailer mới đăng hoặc gỡ trên App đều đồng bộ tức thì sang Web và ngược lại, khắc phục triệt để lỗi ghi đè kẹt danh sách phim.',
      'Đồng bộ thời gian thực Máy Nghe Nhạc (/shared_music): bài hát thêm mới, đổi thể loại và danh sách xóa vĩnh viễn được đồng bộ trực tiếp qua Firestore giữa App và Web.',
      'Đồng bộ đám mây dữ liệu Chủ Tiệm (/owner_cloud_sync): Kho Lệnh, Kho Ảnh, Nhật Ký, Minigame, Con Dấu, Bảng Màu & Khung Tiêu Đề tự động khớp giữa App cài máy và Web.',
      'Cập nhật nút gỡ phim cho Chủ Tiệm ngay trong Rạp Chiếu Phim cùng cơ chế gộp dữ liệu chống ghi đè trên máy chủ.',
    ],
  },
];
