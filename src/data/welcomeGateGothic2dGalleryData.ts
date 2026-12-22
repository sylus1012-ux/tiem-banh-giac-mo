import { GOTHIC_FEATURE_WALLPAPERS } from './gothicFeatureWallpapers';

// Curated 185 Pure Hand-Drawn 2D Anime Haunted / Gothic Backgrounds for "Ghé Tiệm Mua Bánh"
// 100% authentic 2D Anime illustrations (10 signature full-res scenes + 175 bespoke 2D panels in /public/assets/welcome/gothic2d/).
// Zero SVG shapes or CSS geometric blocks.

export type WelcomeGateGothic2dCategory =
  | 'Lâu Đài & Học Viện Ma'
  | 'Tiệm Bánh & Quán Trà Đêm'
  | 'Đền Thờ Yokai & Đèn Lồng'
  | 'Thư Viện & Dinh Thự Cổ'
  | 'Công Viên Trăng Máu & Phố Đêm'
  | 'Thánh Đường & Rừng Mê Hoặc';

export const WELCOME_GATE_GOTHIC_2D_CATEGORIES: readonly WelcomeGateGothic2dCategory[] = [
  'Lâu Đài & Học Viện Ma',
  'Tiệm Bánh & Quán Trà Đêm',
  'Đền Thờ Yokai & Đèn Lồng',
  'Thư Viện & Dinh Thự Cổ',
  'Công Viên Trăng Máu & Phố Đêm',
  'Thánh Đường & Rừng Mê Hoặc',
];

export interface WelcomeGateGothic2dBackgroundItem {
  id: string;
  name: string;
  url: string;
  thumbUrl: string;
  effect: 'static2d';
  isStatic2d: true;
  category: WelcomeGateGothic2dCategory;
}

const SIGNATURE_GOTHIC_SCENES: readonly WelcomeGateGothic2dBackgroundItem[] = [
  {
    id: 'gate-gothic2d-sig-midnight-cafe',
    name: 'Tiệm Bánh Đêm Trăng Hồng The Midnight Café',
    url: GOTHIC_FEATURE_WALLPAPERS.midnightCafe,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.midnightCafe,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Tiệm Bánh & Quán Trà Đêm',
  },
  {
    id: 'gate-gothic2d-sig-forbidden-brew',
    name: 'Quán Trà Cấm Địa The Forbidden Brew',
    url: GOTHIC_FEATURE_WALLPAPERS.forbiddenBrew,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.forbiddenBrew,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Tiệm Bánh & Quán Trà Đêm',
  },
  {
    id: 'gate-gothic2d-sig-yokai-shrine',
    name: 'Phố Đền Thờ Yokai & Đèn Lồng Đêm Trăng',
    url: GOTHIC_FEATURE_WALLPAPERS.yokaiShrine,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.yokaiShrine,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Đền Thờ Yokai & Đèn Lồng',
  },
  {
    id: 'gate-gothic2d-sig-blackthorn-academy',
    name: 'Học Viện Tháp Đồng Hồ Blackthorn',
    url: GOTHIC_FEATURE_WALLPAPERS.blackthornAcademy,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.blackthornAcademy,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Lâu Đài & Học Viện Ma',
  },
  {
    id: 'gate-gothic2d-sig-forgotten-library',
    name: 'Tháp Thư Viện Bị Lãng Quên Dưới Trăng Tím',
    url: GOTHIC_FEATURE_WALLPAPERS.forgottenLibrary,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.forgottenLibrary,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Thư Viện & Dinh Thự Cổ',
  },
  {
    id: 'gate-gothic2d-sig-black-thorn',
    name: 'Dinh Thự Hoàng Gia The Black Thorn',
    url: GOTHIC_FEATURE_WALLPAPERS.blackThorn,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.blackThorn,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Thư Viện & Dinh Thự Cổ',
  },
  {
    id: 'gate-gothic2d-sig-blood-moon-garden',
    name: 'Công Viên Trăng Máu The Blood Moon Garden',
    url: GOTHIC_FEATURE_WALLPAPERS.bloodMoonGarden,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.bloodMoonGarden,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Công Viên Trăng Máu & Phố Đêm',
  },
  {
    id: 'gate-gothic2d-sig-abyssal-mall',
    name: 'Thương Xá Vực Thẳm The Abyssal Mall',
    url: GOTHIC_FEATURE_WALLPAPERS.abyssalMall,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.abyssalMall,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Công Viên Trăng Máu & Phố Đêm',
  },
  {
    id: 'gate-gothic2d-sig-eternal-graveyard',
    name: 'Thánh Đường Nghĩa Trang Vĩnh Hằng Ánh Ngọc',
    url: GOTHIC_FEATURE_WALLPAPERS.eternalGraveyard,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.eternalGraveyard,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Thánh Đường & Rừng Mê Hoặc',
  },
  {
    id: 'gate-gothic2d-sig-hollow-sanctuary',
    name: 'Thánh Địa Hư Không The Hollow Sanctuary',
    url: GOTHIC_FEATURE_WALLPAPERS.hollowSanctuary,
    thumbUrl: GOTHIC_FEATURE_WALLPAPERS.hollowSanctuary,
    effect: 'static2d',
    isStatic2d: true,
    category: 'Thánh Đường & Rừng Mê Hoặc',
  },
];

// 30 Manors & Midnight Cafés (001..030)
const MANOR_CAFE_TITLES: readonly string[] = [
  'Tiệm Bánh Hoa Hồng Đen Đêm Trăng',
  'Quán Cà Phê Đèn Lồng Tím Hẻm Cổ',
  'Lò Bánh Mật Nguyệt Của Phù Thủy Nhỏ',
  'Phòng Trà Kính Màu Bóng Đêm',
  'Tiệm Ngọt Mèo Đen Mái Ngói Rêu',
  'Hiệu Bánh Đồng Hồ Quả Lắc Huyền Bí',
  'Quán Thảo Dược & Trà Đêm Trăng Lưỡi Liềm',
  'Tiệm Bánh Ma Pháp Cổng Sắt Rèn',
  'Gác Xép Pha Chế Đom Đóm Xanh',
  'Hiên Quán Mưa Đêm Ánh Nến Vàng',
  'Tiệm Kem Bóng Tối & Hoa Tử Đằng',
  'Sảnh Trà Gương Cổ & Hoa Hồng Gai',
  'Hiệu Bánh Bóng Đêm Cạnh Tháp Chuông',
  'Quán Rượu Mơ Ánh Trăng Bạc',
  'Tiệm Bánh Nửa Đêm Rèm Nhung Đỏ',
  'Góc Bàn Nến Ấm Trong Dinh Thự Cổ',
  'Tiệm Kẹo Dơi Nhỏ Dưới Mái Vòm Đá',
  'Phòng Khách Hoa Lan Đêm Sương Mù',
  'Quầy Bánh Ngọt Pha Lê Lục Bảo',
  'Cổng Tiệm Bánh Trăng Khuyết Huyền Ảo',
  'Tiệm Cà Phê Sách Cổ & Mèo Mun',
  'Lầu Trà Hoàng Hôn Tím Sẫm',
  'Tiệm Bánh Dạ Nguyệt Lò Củi Đỏ',
  'Khung Cửa Sổ Kính Hoa Tiệm Đêm',
  'Quán Trà Chuông Gió Bạc Đêm Đông',
  'Tiệm Bánh Phù Thủy Gác Chuông Cổ',
  'Sảnh Tiệc Trà Ma Mị Ánh Đèn Chùm',
  'Phố Tiệm Bánh Mưa Rơi Ánh Vàng',
  'Ngõ Nhỏ Đèn Khí Ga & Mùi Quế Đêm',
  'Tiệm Bánh Đêm Lãng Quên Ngoài Ô',
];

// 25 Yokai Shrines & Lantern Streets (031..055)
const YOKAI_SHRINE_TITLES: readonly string[] = [
  'Cổng Torii Đỏ Thẫm Rừng Sương Mù',
  'Con Dốc Đèn Lồng Ma Mị Đêm Lễ Hội',
  'Đền Cáo Chín Đuôi Dưới Trăng Tròn',
  'Cầu Gỗ Đỏ Bắc Qua Suối Đom Đóm',
  'Chợ Đêm Yokai Ánh Đèn Giấy Cam',
  'Lối Vào Miếu Cổ Rừng Trúc U Tịch',
  'Ngõ Đèn Lồng Khí Quỷ Sắc Đỏ Rực',
  'Thần Xã Hoa Anh Đào Đêm Tĩnh Mịch',
  'Bậc Đá Rêu Phong Dẫn Lên Đỉnh Đền',
  'Lễ Hội Mặt Nạ Cáo Dưới Mưa Hoa',
  'Gian Hàng Bùa Hộ Mệnh Đêm Phố Cổ',
  'Hồ Sen Ánh Lửa Ma Trơi Xanh Biếc',
  'Mái Đền Cong Ánh Trăng Tím Thẫm',
  'Con Đường Đèn Lồng Đỏ Giữa Rừng Thông',
  'Ngõ Phố Đêm Linh Hồn Lạc Bước',
  'Cổng Đền Đá Cổ Rễ Cây Ôm Trọn',
  'Quán Trà Đạo Đêm Cạnh Suối Đá',
  'Hành Lang Nghìn Cổng Torii Ánh Nến',
  'Sân Đền Hoa Bỉ Ngạn Đỏ Rực Đêm',
  'Tháp Chuông Cổ Trên Đỉnh Núi Sương',
  'Chuyến Đò Sông Vắng Đèn Lồng Bồng Bềnh',
  'Phố Đèn Lồng Khói Hương Mờ Ảo',
  'Miếu Thờ Trăng Non Giữa Biển Hoa Trắng',
  'Lễ Rước Đèn Đom Đóm Của Các Tinh Linh',
  'Ngôi Đền Bị Lãng Quên Trong Hẻm Núi Đêm',
];

// 30 Cathedrals, Academies & Graveyards (056..085)
const CATHEDRAL_ACADEMY_TITLES: readonly string[] = [
  'Học Viện Phép Thuật Tháp Nhọn Đêm',
  'Nhà Thờ Kính Màu Trăng Tím Uy Nghi',
  'Cổng Sắt Học Viện Quạ Đen Phủ Tuyết',
  'Đại Sảnh Cột Đá & Ánh Sáng Nguyệt Thực',
  'Nghĩa Trang Thiên Thần Đá Rêu Phong',
  'Tháp Đồng Hồ Học Viện Đổ Bóng Mây',
  'Sân Trường Gothic Đèn Lồng Sắt Treo',
  'Tu Viện Cổ Bức Tường Dây Leo Tím',
  'Hành Lang Mái Vòm Nhọn Ánh Trăng Bạc',
  'Khu Vườn Tượng Thiên Thần Đêm Sương',
  'Lớp Học Giả Kim Thuật Nến Lơ Lửng',
  'Cổng Nghĩa Trang Ánh Lửa Ma Trơi Lục',
  'Tháp Chuông Gió Bão Giữa Trời Sao',
  'Đại Giáo Đường Tường Đá Xám Trầm Mặc',
  'Lối Mòn Bia Đá Cổ & Hoa Hồng Xanh',
  'Sân Trong Học Viện Hoa Tử Đằng Rủ',
  'Gác Mái Tháp Đá Nhìn Ra Trăng Tròn',
  'Vòm Kính Vỡ Ánh Sáng Lục Bảo Chiếu Rọi',
  'Đài Phun Nước Thiên Thần Bị Phong Ấn',
  'Con Đường Cây Khô Dẫn Tới Tháp Ma Pháp',
  'Hầm Mộ Hoàng Gia Ánh Đèn Dầu Vàng',
  'Phòng Nhạc Học Viện Đại Phong Cầm Cổ',
  'Thánh Đường Hoa Tuyết Rơi Nhẹ Trong Đêm',
  'Cổng Vòm Đá Chạm Khắc Dơi & Nguyệt Quế',
  'Ban Công Đá Ngắm Trăng Trên Đỉnh Tháp',
  'Khu Mộ Cổ Bao Phủ Sương Lam Nhẹ',
  'Sảnh Chờ Học Viện Đêm Khuya Thắp Nến',
  'Giảng Đường Cổ Kính Ánh Đèn Chùm Pha Lê',
  'Tháp Quạ Đen Sừng Sững Giữa Biển Mây',
  'Thánh Đường Trăng Máu Mái Vòm Rộng Lớn',
];

// 30 Forgotten Libraries & Mirror Halls (086..115)
const LIBRARY_MANOR_TITLES: readonly string[] = [
  'Thư Viện Tháp Xoắn Nghìn Cuốn Sách Cổ',
  'Hành Lang Gương Pha Lê Vô Tận Ánh Nến',
  'Phòng Đọc Sách Cổ Mái Kính Đầy Sao',
  'Sảnh Cầu Thang Đỏ Nhung Dinh Thự Huyền Bí',
  'Gác Sách Lơ Lửng Trong Không Gian Tím',
  'Phòng Gương Vỡ Phản Chiếu Trăng Bạc',
  'Tủ Sách Ma Pháp Khóa Chìa Vàng Cổ',
  'Dinh Thự Sương Mù Với Đèn Chùm Khổng Lồ',
  'Phòng Nghiên Cứu Bản Đồ Sao Cổ Xưa',
  'Hành Lang Chân Dung Cũ & Rèm Tím Rủ',
  'Thư Phòng Bí Mật Sau Giá Sách Xoay',
  'Sảnh Gương Vàng Lộng Lẫy Dưới Ánh Trăng',
  'Bàn Đọc Sách Cổ Ngập Tràn Đom Đóm Giấy',
  'Phòng Đồng Hồ Cổ Hàng Trăm Cỗ Máy Thời Gian',
  'Đại Sảnh Tiệc Đêm Trong Lâu Đài Bỏ Hoang',
  'Kho Lưu Trữ Cuộn Giấy Ma Pháp Cổ Đại',
  'Cầu Thang Đá Cẩm Thạch Uốn Lượn Mờ Sương',
  'Phòng Khiêu Vũ Đêm Trăng Với Đèn Pha Lê',
  'Thư Viện Đêm Yên Tĩnh Mèo Đen Ngủ Say',
  'Phòng Chiêm Tinh Kính Viễn Vọng Đồng Thau',
  'Hành Lang Cột Cẩm Thạch Tím Huyền Ảo',
  'Tủ Trưng Bày Búp Bê Sứ Trong Phòng Cổ',
  'Sảnh Đón Khách Dinh Thự Cơn Mưa Rào',
  'Phòng Gương Bạc Với Cánh Hồng Rơi Đầy Sàn',
  'Gác Lửng Thư Viện Chạm Khắc Hoa Văn Vàng',
  'Phòng Sách Cấm Dưới Ánh Đèn Lục Bảo',
  'Dinh Thự Đồi Thông Khói Lò Sưởi Nhẹ Bay',
  'Sảnh Cờ Vua Khổng Lồ Nền Đá Đen Trắng',
  'Thư Viện Nổi Trên Mặt Nước Tĩnh Lặng',
  'Căn Phòng Ký Ức Đựng Hàng Ngàn Lọ Ánh Sáng',
];

// 30 Blood Moon Carnivals & Abyssal Arcades (116..145)
const CARNIVAL_ARCADE_TITLES: readonly string[] = [
  'Vòng Quay Ngựa Gỗ Trăng Máu Đêm Đỏ',
  'Bánh Xe Đu Quay Khổng Lồ Giữa Trời Tím',
  'Rạp Xiếc Gothic Mái Vòm Đen Đỏ Huyền Bí',
  'Phố Thương Xá Cổ Kính Vòm Ánh Đèn Neon Tím',
  'Công Viên Giải Trí Bỏ Hoang Đèn Lồng Tắt Nửa',
  'Lối Vào Lâu Đài Ma Rối Dây Múa Hát',
  'Chợ Đêm Huyền Ảo Đèn Dây Lấp Lánh Trên Cao',
  'Quảng Trường Đồng Hồ Thành Phố Vực Thẳm',
  'Chuyến Tàu Lượn Xuyên Đêm Trăng Đỏ Rực',
  'Cửa Hiệu Mặt Nạ Lễ Hội Venice Ma Mị',
  'Đài Phun Nước Đỏ Thẫm Giữa Công Viên Đêm',
  'Nhà Gương Cười Bí Ẩn Trong Hội Chợ Cổ',
  'Sân Khấu Kịch Bóng Tối Màn Nhung Đỏ Thẫm',
  'Thương Xá Đêm Mưa Phản Chiếu Ánh Đèn Tím',
  'Gian Hàng Bói Bài Tarot & Quả Cầu Pha Lê',
  'Con Phố Cửa Hàng Đồ Cổ Đèn Vàng Ấm Áp',
  'Khu Vui Chơi Búp Bê Ma Thuật Đêm Khuya',
  'Tháp Rơi Tự Do Dưới Bầu Trời Đầy Quạ',
  'Cổng Hội Chợ Ánh Đèn Hồng Tím Rực Rỡ',
  'Phố Đi Bộ Gothic Dưới Cơn Mưa Sao Băng',
  'Tiệm Đồ Chơi Dây Cót Bí Ẩn Góc Phố Đêm',
  'Quảng Trường Đèn Lồng Trời Bay Lên Trăng Máu',
  'Rạp Hát Cổ Điển Ánh Đèn Sân Khấu Tím',
  'Bến Tàu Điện Ngầm Huyền Bí Giữa Thành Phố Ma',
  'Công Viên Hoa Hồng Đen Bên Vòng Quay Lớn',
  'Khu Phố Cửa Tiệm Phù Thủy Sáng Đèn Đêm',
  'Đêm Pháo Hoa Tím Trên Đỉnh Tháp Đồng Hồ',
  'Nhà Kính Trò Chơi Bóng Đêm Mơ Màng',
  'Cổng Chào Lễ Hội Đêm Không Ngủ Trăng Đỏ',
  'Phố Đêm Đèn Khí Cầu Lơ Lửng Trên Mái Nhà',
];

// 30 Hollow Sanctuaries, Castles & Forests (146..175)
const SANCTUARY_FOREST_TITLES: readonly string[] = [
  'Thánh Địa Pha Lê Lục Bảo Trong Rừng Sâu',
  'Lâu Đài Đen Trên Vách Đá Nhìn Ra Biển Mây',
  'Rừng Thông Cổ Thụ Phát Sáng Đom Đóm Lam',
  'Khu Bảo Tồn Dược Thảo Ánh Đèn Xanh Ngọc',
  'Lối Vào Hang Động Pha Lê Tím Lấp Lánh',
  'Ngôi Nhà Gỗ Giữa Rừng Nấm Phát Sáng Đêm',
  'Cầu Đá Cổ Bắc Qua Thung Lũng Sương Mù',
  'Vườn Kính Thực Vật Huyền Bí Dưới Mưa Đêm',
  'Đền Rừng Cổ Phủ Đầy Rêu Xanh & Ánh Trăng',
  'Hồ Nước Đen Phản Chiếu Ngân Hà Lấp Lánh',
  'Lâu Đài Băng Đen Trên Đỉnh Núi Tuyết Trắng',
  'Rừng Hoa Chuông Lam Đong Đưa Trong Gió Đêm',
  'Trạm Dừng Chân Bí Ẩn Giữa Rừng Sương Giăng',
  'Gốc Cây Cổ Thụ Hàng Nghìn Năm Tỏa Ánh Sáng',
  'Thánh Đường Rừng Hoang Với Cột Đá Phủ Hoa',
  'Con Suối Bạc Chảy Qua Khu Rừng Phép Thuật',
  'Lâu Đài Tím Sẫm Bao Bọc Bởi Rừng Hoa Hồng Gai',
  'Tháp Canh Đá Cổ Giữa Đồng Cỏ Đêm Đầy Sao',
  'Vườn Hoa Dạ Hương Nở Rộ Dưới Trăng Khuyết',
  'Đầm Lầy Ánh Lửa Ma Trơi Xanh Ngọc Mơ Màng',
  'Cổng Rừng Bí Ẩn Dẫn Vào Thế Giới Khác',
  'Nhà Thuốc Cổ Với Hàng Ngàn Bình Pha Lê Sáng',
  'Sườn Núi Cối Xay Gió Cũ Dưới Bầu Trời Tím',
  'Lâu Đài Gió Lặng Bên Bờ Vực Ánh Trăng',
  'Thung Lũng Hoa Tuyết Rơi Nhẹ Trong Đêm Lạnh',
  'Đảo Nổi Huyền Bí Với Thác Nước Bạc Đổ Xuống',
  'Bến Thuyền Cổ Trên Hồ Sương Mù Ban Đêm',
  'Vườn Tượng Rêu Cổ Giữa Rừng Cây Chuyển Màu',
  'Ngọn Hải Đăng Tím Soi Đường Qua Biển Đêm',
  'Thánh Địa Tĩnh Lặng Của Những Giấc Mơ Hư Không',
];

function buildSlicedSeries(
  startIndex: number,
  titles: readonly string[],
  category: WelcomeGateGothic2dCategory
): WelcomeGateGothic2dBackgroundItem[] {
  return titles.map((name, offset) => {
    const num = String(startIndex + offset).padStart(3, '0');
    const url = `/assets/welcome/gothic2d/gothic2d_${num}.jpg`;
    return {
      id: `gate-gothic2d-${num}`,
      name,
      url,
      thumbUrl: url,
      effect: 'static2d',
      isStatic2d: true,
      category,
    };
  });
}

export const WELCOME_GATE_GOTHIC_2D_BACKGROUNDS: readonly WelcomeGateGothic2dBackgroundItem[] = [
  ...SIGNATURE_GOTHIC_SCENES,
  ...buildSlicedSeries(1, MANOR_CAFE_TITLES, 'Tiệm Bánh & Quán Trà Đêm'),
  ...buildSlicedSeries(31, YOKAI_SHRINE_TITLES, 'Đền Thờ Yokai & Đèn Lồng'),
  ...buildSlicedSeries(56, CATHEDRAL_ACADEMY_TITLES, 'Lâu Đài & Học Viện Ma'),
  ...buildSlicedSeries(86, LIBRARY_MANOR_TITLES, 'Thư Viện & Dinh Thự Cổ'),
  ...buildSlicedSeries(116, CARNIVAL_ARCADE_TITLES, 'Công Viên Trăng Máu & Phố Đêm'),
  ...buildSlicedSeries(146, SANCTUARY_FOREST_TITLES, 'Thánh Đường & Rừng Mê Hoặc'),
];
