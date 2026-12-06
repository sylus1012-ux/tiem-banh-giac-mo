export type FishingRarity = 'trash' | 'common' | 'epic' | 'legendary' | 'mythic';

export type FishingRegionId = 'misty_lakes' | 'forest_streams' | 'night_seas' | 'sky_isles';

export interface FishingSpotDef {
  id: string;
  index: number;
  name: string;
  region: FishingRegionId;
  regionLabel: string;
  emoji: string;
  valueBonusPct: number;
  rareBonus: number;
  trashReduction: number;
  defaultHex: string;
  desc: string;
}

export interface FishCatalogItem {
  id: string;
  name: string;
  emoji: string;
  rarity: FishingRarity;
  baseValue: number;
  minKg: number;
  maxKg: number;
  note: string;
}

export interface RodDef {
  id: string;
  tier: number;
  name: string;
  emoji: string;
  price: number;
  valueBonusPct: number;
  rareBonus: number;
  trashReduction: number;
  biteWindowBonusMs: number;
  waitSpeedMult: number;
  desc: string;
}

export type BaitCategory = 'fruit' | 'vegetable';

export interface BaitDef {
  id: string;
  name: string;
  emoji: string;
  category: BaitCategory;
  packPrice: number;
  packUses: number;
  epicBoost: number;
  legendaryBoost: number;
  mythicBoost: number;
  trashReduction: number;
  desc: string;
}

export const FISHING_REGION_TABS: Array<{ id: 'all' | FishingRegionId; label: string }> = [
  { id: 'all', label: 'Tất cả (40)' },
  { id: 'misty_lakes', label: 'Hồ Sương (10)' },
  { id: 'forest_streams', label: 'Suối Rừng (10)' },
  { id: 'night_seas', label: 'Biển Đêm (10)' },
  { id: 'sky_isles', label: 'Đảo Huyền Bí (10)' },
];

/**
 * 40 distinct atmospheric fishing locations across 4 regions.
 */
export const FISHING_SPOTS: FishingSpotDef[] = [
  // Region 1: Hồ Sương & Đầm Ngọc (1 - 10)
  { id: 'spot-01', index: 1, name: 'Hồ Tím Khói Sương Mai', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🌫️', valueBonusPct: 0, rareBonus: 0.0, trashReduction: 0.0, defaultHex: '#7e67a8', desc: 'Mặt hồ khởi đầu dịu nhẹ, ánh sương tím khói bảng lảng.' },
  { id: 'spot-02', index: 2, name: 'Bến Lau Bạc Tĩnh Lặng', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🌾', valueBonusPct: 4, rareBonus: 0.02, trashReduction: 0.03, defaultHex: '#6c8aa6', desc: 'Bờ lau rì rào gió sớm, cá thường và tôm bạc tụ đàn.' },
  { id: 'spot-03', index: 3, name: 'Đầm Sen Xanh Ngọc', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🪷', valueBonusPct: 6, rareBonus: 0.04, trashReduction: 0.05, defaultHex: '#3fa38d', desc: 'Hương sen thanh mát che bóng cho những đàn cá koi non.' },
  { id: 'spot-04', index: 4, name: 'Ao Trăng Khuyết Sương Đêm', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🌙', valueBonusPct: 8, rareBonus: 0.06, trashReduction: 0.06, defaultHex: '#5b6fb3', desc: 'Ánh trăng non in bóng đáy nước, phao câu nhạy bất ngờ.' },
  { id: 'spot-05', index: 5, name: 'Vũng Thạch Anh Tím Nhạt', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🔮', valueBonusPct: 10, rareBonus: 0.08, trashReduction: 0.08, defaultHex: '#8d5db8', desc: 'Đá thạch anh lấp lánh dưới cát thu hút loài cá Epic.' },
  { id: 'spot-06', index: 6, name: 'Hồ Cầu Gỗ Hoàng Hôn', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🌅', valueBonusPct: 12, rareBonus: 0.09, trashReduction: 0.09, defaultHex: '#c46b7e', desc: 'Ráng chiều nhuộm hồng mặt nước, cá cắn câu dồn dập.' },
  { id: 'spot-07', index: 7, name: 'Đầm Bèo Ngọc Bích', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🍀', valueBonusPct: 14, rareBonus: 0.11, trashReduction: 0.1, defaultHex: '#2f9c74', desc: 'Thảm bèo xanh biếc là nơi trú ẩn của ốc ngọc và cá trăng.' },
  { id: 'spot-08', index: 8, name: 'Hồ Gương Pha Lê Trắng', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🪞', valueBonusPct: 16, rareBonus: 0.13, trashReduction: 0.12, defaultHex: '#639ab8', desc: 'Mặt nước trong vắt như gương, nhìn thấu đàn cá sâu.' },
  { id: 'spot-09', index: 9, name: 'Bến Liễu Rủ Tím Mơ', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🌿', valueBonusPct: 18, rareBonus: 0.14, trashReduction: 0.13, defaultHex: '#7a68c4', desc: 'Nhánh liễu chạm sóng gợn nhẹ, tăng giá trị cá câu lên.' },
  { id: 'spot-10', index: 10, name: 'Hồ Nguyệt Hoa Nở Rộ', region: 'misty_lakes', regionLabel: 'Hồ Sương', emoji: '🌸', valueBonusPct: 20, rareBonus: 0.16, trashReduction: 0.15, defaultHex: '#b8629f', desc: 'Cánh hoa phát sáng trôi lững lờ, dễ gặp cá Huyền Thoại.' },

  // Region 2: Suối Rừng & Thác Bạc (11 - 20)
  { id: 'spot-11', index: 11, name: 'Suối Đá Rêu Xanh Mát', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '🏞️', valueBonusPct: 22, rareBonus: 0.17, trashReduction: 0.16, defaultHex: '#3c997c', desc: 'Dòng nước trong lạnh len qua khe đá phủ rêu mềm.' },
  { id: 'spot-12', index: 12, name: 'Thác Bạc Bảy Tầng', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '💧', valueBonusPct: 24, rareBonus: 0.19, trashReduction: 0.17, defaultHex: '#4f8ec9', desc: 'Bọt trắng tung bay mang theo dòng cá suối quý hiếm.' },
  { id: 'spot-13', index: 13, name: 'Khe Trúc Gió Ngàn', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '🎋', valueBonusPct: 26, rareBonus: 0.2, trashReduction: 0.18, defaultHex: '#4b9e67', desc: 'Rừng trúc rì rào bao quanh khúc suối sâu đầy cá lớn.' },
  { id: 'spot-14', index: 14, name: 'Hồ Nấm Phát Sáng', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '🍄', valueBonusPct: 28, rareBonus: 0.22, trashReduction: 0.19, defaultHex: '#9a5eb3', desc: 'Những tán nấm lam tím rọi sáng làn nước ẩn sâu trong rừng.' },
  { id: 'spot-15', index: 15, name: 'Vực Đom Đóm Rừng Đêm', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '✨', valueBonusPct: 30, rareBonus: 0.23, trashReduction: 0.2, defaultHex: '#59826c', desc: 'Ánh đom đóm lấp lánh dẫn dụ sinh vật bậc cao nổi lên.' },
  { id: 'spot-16', index: 16, name: 'Suối Anh Đào Rơi', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '🌺', valueBonusPct: 32, rareBonus: 0.25, trashReduction: 0.21, defaultHex: '#cc6892', desc: 'Cánh anh đào hồng phấn trải dài trên dòng nước êm.' },
  { id: 'spot-17', index: 17, name: 'Đầm Hổ Phách Rừng Thu', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '🍁', valueBonusPct: 34, rareBonus: 0.26, trashReduction: 0.22, defaultHex: '#c47b47', desc: 'Lá phong đỏ rơi tạo sắc nước hổ phách óng ánh.' },
  { id: 'spot-18', index: 18, name: 'Hang Thủy Tinh Ngọc Lục', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '💎', valueBonusPct: 36, rareBonus: 0.28, trashReduction: 0.23, defaultHex: '#28a399', desc: 'Mạch nước ngầm chảy qua hang tinh thể xanh lục bảo.' },
  { id: 'spot-19', index: 19, name: 'Thung Lũng Sương Bạc', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '🏔️', valueBonusPct: 38, rareBonus: 0.29, trashReduction: 0.24, defaultHex: '#6c7db8', desc: 'Hơi sương núi cao tạo độ trong hoàn hảo cho mặt hồ.' },
  { id: 'spot-20', index: 20, name: 'Hồ Cổ Thụ Rễ Vàng', region: 'forest_streams', regionLabel: 'Suối Rừng', emoji: '🌳', valueBonusPct: 40, rareBonus: 0.31, trashReduction: 0.25, defaultHex: '#8d8b46', desc: 'Dưới tán cây ngàn năm ẩn chứa những cá thể ngoại cỡ.' },

  // Region 3: Biển Đêm & Vịnh San Hô (21 - 30)
  { id: 'spot-21', index: 21, name: 'Vịnh San Hô Ánh Bạc', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🪸', valueBonusPct: 42, rareBonus: 0.32, trashReduction: 0.25, defaultHex: '#d46a82', desc: 'Rạn san hô lung linh màu sắc là lãnh địa của cá biển hiếm.' },
  { id: 'spot-22', index: 22, name: 'Bãi Cát Ngọc Trai Đêm', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🦪', valueBonusPct: 44, rareBonus: 0.34, trashReduction: 0.26, defaultHex: '#4f8db5', desc: 'Sóng nhẹ vỗ bờ cát phát quang, thưởng $ tăng mạnh.' },
  { id: 'spot-23', index: 23, name: 'Eo Biển Sứa Phát Quang', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🪼', valueBonusPct: 46, rareBonus: 0.35, trashReduction: 0.27, defaultHex: '#635bc9', desc: 'Hàng trăm đàn sứa thủy tinh thắp sáng đáy vịnh sâu.' },
  { id: 'spot-24', index: 24, name: 'Mũi Hải Đăng Sương Mù', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🗼', valueBonusPct: 48, rareBonus: 0.37, trashReduction: 0.27, defaultHex: '#4973a6', desc: 'Tia đèn hải đăng quét qua mặt sóng gọi cá lớn về bờ.' },
  { id: 'spot-25', index: 25, name: 'Đầm Phá Xanh Lam Thẫm', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🌊', valueBonusPct: 50, rareBonus: 0.38, trashReduction: 0.28, defaultHex: '#2575b0', desc: 'Nước xanh ngọc bích đậm đặc, rất ít rác trôi dạt.' },
  { id: 'spot-26', index: 26, name: 'Vực Biển Sao Băng', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🌠', valueBonusPct: 52, rareBonus: 0.4, trashReduction: 0.29, defaultHex: '#5950ad', desc: 'Bầu trời đầy sao phản chiếu xuống mặt biển đêm tĩnh mịch.' },
  { id: 'spot-27', index: 27, name: 'Vịnh Cực Quang Xanh Tím', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🌌', valueBonusPct: 54, rareBonus: 0.41, trashReduction: 0.29, defaultHex: '#48a898', desc: 'Dải cực quang uốn lượn khiến cá Huyền Thoại thường xuyên xuất hiện.' },
  { id: 'spot-28', index: 28, name: 'Bến Tàu Cổ Ma Thuật', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '⚓', valueBonusPct: 56, rareBonus: 0.43, trashReduction: 0.3, defaultHex: '#6a638f', desc: 'Cầu tàu phủ ánh bạc, nơi các ngư thủ kỳ cựu săn báu vật.' },
  { id: 'spot-29', index: 29, name: 'Hải Vực Long Cung Cũ', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🐚', valueBonusPct: 58, rareBonus: 0.44, trashReduction: 0.31, defaultHex: '#2f96a8', desc: 'Dòng hải lưu ấm thổi qua đền ngọc dưới đáy đại dương.' },
  { id: 'spot-30', index: 30, name: 'Biển Sâu Bạch Ngân', region: 'night_seas', regionLabel: 'Biển Đêm', emoji: '🐋', valueBonusPct: 60, rareBonus: 0.46, trashReduction: 0.31, defaultHex: '#43689c', desc: 'Vùng nước sâu thẳm dành cho những sinh vật khổng lồ.' },

  // Region 4: Vùng Trời & Đảo Huyền Bí (31 - 40)
  { id: 'spot-31', index: 31, name: 'Đảo Mây Trôi Bồng Bềnh', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '☁️', valueBonusPct: 62, rareBonus: 0.47, trashReduction: 0.32, defaultHex: '#7d8cc4', desc: 'Hồ nước lơ lửng giữa tầng mây bạc, cá nhẹ như gió.' },
  { id: 'spot-32', index: 32, name: 'Hồ Cầu Vồng Bảy Sắc', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '🌈', valueBonusPct: 64, rareBonus: 0.49, trashReduction: 0.32, defaultHex: '#b366bd', desc: 'Sắc cầu vồng loang khắp mặt nước, giá trị cá tăng vượt bậc.' },
  { id: 'spot-33', index: 33, name: 'Đầm Băng Tinh Tuyết Rơi', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '❄️', valueBonusPct: 66, rareBonus: 0.5, trashReduction: 0.33, defaultHex: '#4aa6c4', desc: 'Mặt hồ băng trong suốt ánh lam, giữ trọn độ tươi quý giá.' },
  { id: 'spot-34', index: 34, name: 'Hồ Hoa Bỉ Ngạn Đỏ Thẫm', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '🌹', valueBonusPct: 68, rareBonus: 0.52, trashReduction: 0.33, defaultHex: '#b84665', desc: 'Ánh đỏ tím huyền ảo ven bờ, dẫn dụ sinh vật truyền thuyết.' },
  { id: 'spot-35', index: 35, name: 'Vùng Nước Nhật Thực Tím', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '🌑', valueBonusPct: 70, rareBonus: 0.53, trashReduction: 0.34, defaultHex: '#6c499c', desc: 'Vầng hào quang nhật thực kích hoạt tỷ lệ cá Vĩ Đại.' },
  { id: 'spot-36', index: 36, name: 'Hồ Sao Thiên Hà Tím Khói', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '🪐', valueBonusPct: 72, rareBonus: 0.55, trashReduction: 0.34, defaultHex: '#8052bd', desc: 'Dải ngân hà xoáy tròn trên mặt nước mộng mơ.' },
  { id: 'spot-37', index: 37, name: 'Suối Phượng Hoàng Lửa Bạc', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '🔥', valueBonusPct: 75, rareBonus: 0.57, trashReduction: 0.35, defaultHex: '#cf6b4e', desc: 'Hơi ấm huyền bí làm bừng sáng những chiếc vảy vàng rực.' },
  { id: 'spot-38', index: 38, name: 'Đầm Ngọc Xà Cổ Đại', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '🐍', valueBonusPct: 78, rareBonus: 0.59, trashReduction: 0.36, defaultHex: '#2da68a', desc: 'Thánh địa của Huyền Xà Thủy Thần với nguồn linh khí dồi dào.' },
  { id: 'spot-39', index: 39, name: 'Thiên Đỉnh Nguyệt Quang', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '🌕', valueBonusPct: 82, rareBonus: 0.62, trashReduction: 0.37, defaultHex: '#5c82c7', desc: 'Nơi ánh trăng tròn gần mặt nước nhất, cá hiếm liên tục cắn câu.' },
  { id: 'spot-40', index: 40, name: 'Bí Cảnh Giấc Mơ Vô Cực', region: 'sky_isles', regionLabel: 'Đảo Huyền Bí', emoji: '👑', valueBonusPct: 90, rareBonus: 0.68, trashReduction: 0.4, defaultHex: '#9461cc', desc: 'Địa điểm tối thượng thứ 40 — thưởng +90% $ & cơ hội săn Vĩ Đại đỉnh cao!' },
];

/**
 * Fish & Trash catalog across 4 rarities + Trash.
 */
export const FISH_CATALOG: FishCatalogItem[] = [
  // Rác ($0 - $3)
  { id: 'tr-dep', name: 'Dép Lào Rách', emoji: '🩴', rarity: 'trash', baseValue: 0, minKg: 0.2, maxKg: 0.4, note: 'Trôi dạt từ bến cũ, giá $0.' },
  { id: 'tr-lon', name: 'Lon Nước Rỗng', emoji: '🥫', rarity: 'trash', baseValue: 1, minKg: 0.1, maxKg: 0.2, note: 'Lon thiếc móp méo dưới đáy hồ.' },
  { id: 'tr-nilon', name: 'Túi Nilon Cũ', emoji: '🛍️', rarity: 'trash', baseValue: 0, minKg: 0.1, maxKg: 0.1, note: 'Nhặt giúp làm sạch mặt hồ!' },
  { id: 'tr-cui', name: 'Cành Củi Mục', emoji: '🪵', rarity: 'trash', baseValue: 1, minKg: 0.5, maxKg: 1.2, note: 'Khúc gỗ ẩm thấm sương đêm.' },
  { id: 'tr-chai', name: 'Chai Thủy Tinh Mờ', emoji: '🍾', rarity: 'trash', baseValue: 2, minKg: 0.3, maxKg: 0.5, note: 'Vỏ chai bám rêu bạc.' },
  { id: 'tr-giay', name: 'Chiếc Giày Ướt', emoji: '🥾', rarity: 'trash', baseValue: 3, minKg: 0.6, maxKg: 0.9, note: 'Đôi giày thất lạc từ mùa mưa trước.' },

  // Thường ($12 - $32)
  { id: 'cm-diec', name: 'Cá Diếc Bạc', emoji: '🐟', rarity: 'common', baseValue: 14, minKg: 0.4, maxKg: 1.1, note: 'Vảy bạc ánh lên dưới làn nước tĩnh.' },
  { id: 'cm-ro', name: 'Cá Rô Ngọc Nhạt', emoji: '🐠', rarity: 'common', baseValue: 18, minKg: 0.5, maxKg: 1.3, note: 'Bơi theo đàn gần bờ lau sậy.' },
  { id: 'cm-bong', name: 'Cá Bống Sương Mờ', emoji: '🐟', rarity: 'common', baseValue: 12, minKg: 0.2, maxKg: 0.6, note: 'Nhỏ nhắn, dễ cắn mồi nhất hồ.' },
  { id: 'cm-tom', name: 'Tôm Hồ Bạch Ngân', emoji: '🦐', rarity: 'common', baseValue: 22, minKg: 0.2, maxKg: 0.5, note: 'Vỏ trong suốt như thủy tinh sương.' },
  { id: 'cm-chep', name: 'Cá Chép Khói Nhẹ', emoji: '🐟', rarity: 'common', baseValue: 26, minKg: 1.1, maxKg: 2.8, note: 'Thân tròn óng ánh sắc tím phớt.' },
  { id: 'cm-oc', name: 'Ốc Ngọc Bích Nhỏ', emoji: '🐚', rarity: 'common', baseValue: 16, minKg: 0.1, maxKg: 0.3, note: 'Vỏ xoắn xanh ngọc dịu mắt.' },
  { id: 'cm-cua', name: 'Cua Suối Ánh Lam', emoji: '🦀', rarity: 'common', baseValue: 29, minKg: 0.4, maxKg: 0.9, note: 'Càng ánh bạc hay bò dọc bờ đá.' },
  { id: 'cm-tre', name: 'Cá Trê Sương Đêm', emoji: '🐟', rarity: 'common', baseValue: 32, minKg: 0.9, maxKg: 2.2, note: 'Ưa hương trái cây ngọt dịu dưới đáy hồ.' },

  // Epic ($62 - $118)
  { id: 'ep-koi', name: 'Cá Koi Khói Tím', emoji: '🎏', rarity: 'epic', baseValue: 68, minKg: 1.8, maxKg: 4.2, note: 'Loang sắc tím khói cùng vệt bạc uyển chuyển.' },
  { id: 'ep-sua', name: 'Sứa Thủy Tinh Bạc', emoji: '🪼', rarity: 'epic', baseValue: 74, minKg: 0.6, maxKg: 1.8, note: 'Phát sáng dịu nhẹ trong làn nước mờ.' },
  { id: 'ep-trang', name: 'Cá Trăng Xanh Ngọc', emoji: '🐠', rarity: 'epic', baseValue: 82, minKg: 1.4, maxKg: 3.1, note: 'Vây mỏng như dải lụa ánh trăng.' },
  { id: 'ep-luon', name: 'Lươn Bạc Uốn Lượn', emoji: '🐍', rarity: 'epic', baseValue: 62, minKg: 1.2, maxKg: 2.9, note: 'Trượt êm qua những rặng thủy sinh.' },
  { id: 'ep-muc', name: 'Mực Đèn Lồng Tím', emoji: '🦑', rarity: 'epic', baseValue: 94, minKg: 1.5, maxKg: 3.6, note: 'Tỏa ánh sáng tím khói lung linh.' },
  { id: 'ep-bach-tuoc', name: 'Bạch Tuộc Cầu Vồng', emoji: '🐙', rarity: 'epic', baseValue: 108, minKg: 2.0, maxKg: 4.8, note: 'Đổi màu theo sắc hồ cực kỳ thông minh.' },
  { id: 'ep-tom-hum', name: 'Tôm Hùm Pha Lê', emoji: '🦞', rarity: 'epic', baseValue: 118, minKg: 1.6, maxKg: 3.9, note: 'Bộ giáp trong veo lấp lánh dưới trăng.' },

  // Huyền Thoại ($210 - $360)
  { id: 'lg-rong', name: 'Cá Rồng Bạch Ngọc', emoji: '🐉', rarity: 'legendary', baseValue: 240, minKg: 4.5, maxKg: 9.2, note: 'Vảy bạc pha ngọc lục bảo hiếm thấy.' },
  { id: 'lg-phuong', name: 'Cá Phượng Tím Khói', emoji: '🐡', rarity: 'legendary', baseValue: 210, minKg: 3.2, maxKg: 6.8, note: 'Đuôi xòe rực rỡ như màn sương hoàng hôn.' },
  { id: 'lg-manta', name: 'Cá Đuối Ánh Trăng', emoji: '🐋', rarity: 'legendary', baseValue: 295, minKg: 8.0, maxKg: 16.5, note: 'Lướt chậm dưới đáy hồ sâu như cánh chim.' },
  { id: 'lg-holly', name: 'Ngư Hồ Ly Bạc', emoji: '🦊', rarity: 'legendary', baseValue: 265, minKg: 3.8, maxKg: 7.4, note: 'Sinh vật truyền thuyết chỉ xuất hiện lúc hồ yên ả.' },
  { id: 'lg-ca-heo', name: 'Cá Heo Ngân Hà', emoji: '🐬', rarity: 'legendary', baseValue: 330, minKg: 11.0, maxKg: 21.0, note: 'Lưng phủ bụi sao lấp lánh mỗi khi nhảy sóng.' },
  { id: 'lg-ca-map', name: 'Cá Mập Thạch Anh', emoji: '🦈', rarity: 'legendary', baseValue: 360, minKg: 15.0, maxKg: 28.0, note: 'Vây lưng ánh tím huyền bí của vùng biển sâu.' },

  // Vĩ Đại ($640 - $1250)
  { id: 'my-huyenxa', name: 'Huyền Xà Thủy Thần', emoji: '🐍', rarity: 'mythic', baseValue: 760, minKg: 14.0, maxKg: 28.0, note: 'Thủy xà thanh mảnh vảy bạc ngọc bảo hộ mặt hồ.' },
  { id: 'my-cukinh', name: 'Cự Kình Khói Tím', emoji: '🐳', rarity: 'mythic', baseValue: 880, minKg: 35.0, maxKg: 68.0, note: 'Bóng hình vĩ đại làm mặt hồ loang sắc cực quang.' },
  { id: 'my-thanlong', name: 'Thần Long Ngọc Bích', emoji: '🐲', rarity: 'mythic', baseValue: 920, minKg: 22.0, maxKg: 45.0, note: 'Báu vật tối thượng của những vùng nước huyền bí.' },
  { id: 'my-linhngu', name: 'Linh Ngư Nhật Nguyệt', emoji: '✨', rarity: 'mythic', baseValue: 640, minKg: 9.5, maxKg: 18.0, note: 'Lấp lánh hai luồng sáng bạc và xanh ngọc nhạt.' },
  { id: 'my-thien-kylan', name: 'Thủy Kỳ Lân Đa Sắc', emoji: '🦄', rarity: 'mythic', baseValue: 1120, minKg: 19.0, maxKg: 36.0, note: 'Biến đổi hào quang theo từng nhịp đổi màu của mặt hồ.' },
  { id: 'my-de-vuong', name: 'Thủy Đế Giấc Mơ', emoji: '👑', rarity: 'mythic', baseValue: 1250, minKg: 26.0, maxKg: 54.0, note: 'Chúa tể tối cao của 40 địa điểm câu cá huyền thoại.' },
];

/**
 * 25 Fishing Rods in progressive tiers (keeps all original 6 rod IDs for seamless saved sessions).
 */
export const ROD_SHOP: RodDef[] = [
  { id: 'rod-bamboo', tier: 1, name: 'Cần Tre Thanh Mảnh', emoji: '🎋', price: 0, valueBonusPct: 0, rareBonus: 0, trashReduction: 0, biteWindowBonusMs: 0, waitSpeedMult: 1.0, desc: 'Cần câu khởi đầu nhẹ tay, thích hợp làm quen nhịp phao.' },
  { id: 'rod-willow', tier: 2, name: 'Cần Nhánh Liễu Mềm', emoji: '🌿', price: 55, valueBonusPct: 8, rareBonus: 0.06, trashReduction: 0.14, biteWindowBonusMs: 160, waitSpeedMult: 0.96, desc: '+8% thưởng $, độ dẻo cao giúp giữ cá mới cắn tốt hơn.' },
  { id: 'rod-silver', tier: 3, name: 'Cần Bạc Sương Mai', emoji: '🪡', price: 120, valueBonusPct: 15, rareBonus: 0.12, trashReduction: 0.25, biteWindowBonusMs: 300, waitSpeedMult: 0.92, desc: '+15% thưởng $, giảm rác và tăng tỉ lệ gặp cá Epic.' },
  { id: 'rod-lotus', tier: 4, name: 'Cần Sen Ngọc Sớm', emoji: '🪷', price: 210, valueBonusPct: 22, rareBonus: 0.18, trashReduction: 0.34, biteWindowBonusMs: 420, waitSpeedMult: 0.89, desc: '+22% thưởng $, thả câu êm ái không làm động đàn cá.' },
  { id: 'rod-smoky', tier: 5, name: 'Cần Tím Khói Thạch Anh', emoji: '🔮', price: 320, valueBonusPct: 30, rareBonus: 0.25, trashReduction: 0.45, biteWindowBonusMs: 550, waitSpeedMult: 0.85, desc: '+30% thưởng $, phao nhạy hơn & mở rộng cơ hội Huyền Thoại.' },
  { id: 'rod-coral', tier: 6, name: 'Cần San Hô Hồng Bạc', emoji: '🪸', price: 480, valueBonusPct: 40, rareBonus: 0.31, trashReduction: 0.52, biteWindowBonusMs: 650, waitSpeedMult: 0.82, desc: '+40% thưởng $, thu hút cá biển và sinh vật phát sáng.' },
  { id: 'rod-pearl', tier: 7, name: 'Cần Trân Châu Ánh Sương', emoji: '🦪', price: 620, valueBonusPct: 48, rareBonus: 0.36, trashReduction: 0.58, biteWindowBonusMs: 750, waitSpeedMult: 0.8, desc: '+48% thưởng $, đầu cần gắn ngọc trai kéo cá cực mượt.' },
  { id: 'rod-jade-serpent', tier: 8, name: 'Cần Xà Ngọc Thanh Mảnh', emoji: '🐍', price: 750, valueBonusPct: 55, rareBonus: 0.42, trashReduction: 0.65, biteWindowBonusMs: 850, waitSpeedMult: 0.78, desc: '+55% thưởng $, chạm khắc rắn ngọc giúp kéo cá hiếm mượt mà.' },
  { id: 'rod-amber', tier: 9, name: 'Cần Hổ Phách Rừng Thu', emoji: '🍁', price: 980, valueBonusPct: 64, rareBonus: 0.48, trashReduction: 0.7, biteWindowBonusMs: 920, waitSpeedMult: 0.76, desc: '+64% thưởng $, lõi hổ phách giữ dây căng ổn định.' },
  { id: 'rod-sapphire', tier: 10, name: 'Cần Lam Ngọc Hải Triều', emoji: '💠', price: 1250, valueBonusPct: 72, rareBonus: 0.55, trashReduction: 0.75, biteWindowBonusMs: 1000, waitSpeedMult: 0.73, desc: '+72% thưởng $, cắt sóng nhẹ tênh tại các vịnh nước sâu.' },
  { id: 'rod-moonlight', tier: 11, name: 'Cần Nguyệt Quang Bạch Ngân', emoji: '🌙', price: 1600, valueBonusPct: 80, rareBonus: 0.62, trashReduction: 0.8, biteWindowBonusMs: 1100, waitSpeedMult: 0.7, desc: '+80% thưởng $, tăng mạnh cơ hội chạm trán cá Vĩ Đại.' },
  { id: 'rod-sakura', tier: 12, name: 'Cần Anh Đào Huyền Ảo', emoji: '🌸', price: 2050, valueBonusPct: 92, rareBonus: 0.69, trashReduction: 0.83, biteWindowBonusMs: 1180, waitSpeedMult: 0.68, desc: '+92% thưởng $, cánh hoa phát sáng gọi cá Huyền Thoại.' },
  { id: 'rod-aurora', tier: 13, name: 'Cần Cực Quang Đa Sắc', emoji: '🌌', price: 2600, valueBonusPct: 105, rareBonus: 0.78, trashReduction: 0.87, biteWindowBonusMs: 1280, waitSpeedMult: 0.65, desc: '+105% thưởng $, đồng điệu với mặt hồ đổi màu liên tục.' },
  { id: 'rod-sovereign', tier: 14, name: 'Cần Thần Xà Ngọc Bích', emoji: '👑', price: 3200, valueBonusPct: 120, rareBonus: 0.88, trashReduction: 0.92, biteWindowBonusMs: 1400, waitSpeedMult: 0.62, desc: '+120% thưởng $, hầu như không dính rác, săn cá Vĩ Đại đỉnh cao.' },
  { id: 'rod-frost', tier: 15, name: 'Cần Băng Tinh Tuyết Sơn', emoji: '❄️', price: 4100, valueBonusPct: 135, rareBonus: 0.96, trashReduction: 0.93, biteWindowBonusMs: 1480, waitSpeedMult: 0.6, desc: '+135% thưởng $, khóa chặt nhịp cắn giúp không bao giờ hụt tay.' },
  { id: 'rod-phoenix', tier: 16, name: 'Cần Lông Phượng Hoàng', emoji: '🔥', price: 5200, valueBonusPct: 152, rareBonus: 1.05, trashReduction: 0.94, biteWindowBonusMs: 1560, waitSpeedMult: 0.58, desc: '+152% thưởng $, tỏa hào quang ấm áp gọi cá khổng lồ.' },
  { id: 'rod-comet', tier: 17, name: 'Cần Sao Chổi Bạc', emoji: '☄️', price: 6500, valueBonusPct: 170, rareBonus: 1.14, trashReduction: 0.95, biteWindowBonusMs: 1640, waitSpeedMult: 0.56, desc: '+170% thưởng $, tốc độ cá cắn nhanh vượt trội.' },
  { id: 'rod-prism', tier: 18, name: 'Cần Lăng Kính Cầu Vồng', emoji: '🌈', price: 8000, valueBonusPct: 190, rareBonus: 1.24, trashReduction: 0.95, biteWindowBonusMs: 1720, waitSpeedMult: 0.54, desc: '+190% thưởng $, tán xạ 7 sắc cầu vồng xuống đáy hồ.' },
  { id: 'rod-eclipse', tier: 19, name: 'Cần Nhật Thực Tím Thẫm', emoji: '🌑', price: 9800, valueBonusPct: 210, rareBonus: 1.34, trashReduction: 0.96, biteWindowBonusMs: 1820, waitSpeedMult: 0.52, desc: '+210% thưởng $, hút sinh vật bí ẩn từ tầng nước sâu nhất.' },
  { id: 'rod-dragon', tier: 20, name: 'Cần Long Vương Ngọc Lục', emoji: '🐉', price: 12000, valueBonusPct: 230, rareBonus: 1.44, trashReduction: 0.96, biteWindowBonusMs: 1920, waitSpeedMult: 0.5, desc: '+230% thưởng $, uy lực Long Cung nâng tầm mọi mẻ câu.' },
  { id: 'rod-nebula', tier: 21, name: 'Cần Tinh Vân Ngân Hà', emoji: '🪐', price: 14500, valueBonusPct: 250, rareBonus: 1.54, trashReduction: 0.97, biteWindowBonusMs: 2020, waitSpeedMult: 0.49, desc: '+250% thưởng $, dệt từ bụi sao giúp tỉ lệ Vĩ Đại tăng vọt.' },
  { id: 'rod-celestial', tier: 22, name: 'Cần Thiên Sứ Ánh Bạc', emoji: '🪽', price: 17500, valueBonusPct: 270, rareBonus: 1.64, trashReduction: 0.97, biteWindowBonusMs: 2120, waitSpeedMult: 0.48, desc: '+270% thưởng $, nhẹ như lông vũ nhưng kéo được Cự Kình.' },
  { id: 'rod-mythic-lotus', tier: 23, name: 'Cần Liên Hoa Thần Thoại', emoji: '🌺', price: 21000, valueBonusPct: 290, rareBonus: 1.74, trashReduction: 0.98, biteWindowBonusMs: 2220, waitSpeedMult: 0.47, desc: '+290% thưởng $, nở rộ ánh ngọc mỗi khi cá cắn câu.' },
  { id: 'rod-infinity', tier: 24, name: 'Cần Vô Cực Giấc Mơ', emoji: '✨', price: 25000, valueBonusPct: 315, rareBonus: 1.85, trashReduction: 0.98, biteWindowBonusMs: 2320, waitSpeedMult: 0.46, desc: '+315% thưởng $, bứt phá giới hạn mọi địa điểm câu cá.' },
  { id: 'rod-eternal', tier: 25, name: 'Cần Thái Cực Vĩnh Hằng', emoji: '💎', price: 30000, valueBonusPct: 350, rareBonus: 2.0, trashReduction: 0.99, biteWindowBonusMs: 2500, waitSpeedMult: 0.44, desc: '+350% thưởng $, tuyệt phẩm cấp 25 — gần như 0% rác & săn Vĩ Đại tối đa!' },
];

/**
 * 35 Fruit & Vegetable Baits (20 Trái cây + 15 Rau củ = 35 loại).
 */
export const BAIT_SHOP: BaitDef[] = [
  // === 20 TRÁI CÂY (Fruits) ===
  { id: 'bait-f-strawberry', name: 'Mồi Dâu Tây Sương', emoji: '🍓', category: 'fruit', packPrice: 15, packUses: 5, epicBoost: 0.1, legendaryBoost: 0.03, mythicBoost: 0.01, trashReduction: 0.3, desc: 'Trái cây · Hương dâu ngọt nhẹ giảm rác và dụ cá Epic.' },
  { id: 'bait-f-apple', name: 'Mồi Táo Đỏ Mật', emoji: '🍎', category: 'fruit', packPrice: 22, packUses: 5, epicBoost: 0.13, legendaryBoost: 0.04, mythicBoost: 0.01, trashReduction: 0.35, desc: 'Trái cây · Vị táo giòn ngọt dễ dụ đàn cá lớn cắn phao.' },
  { id: 'bait-f-banana', name: 'Mồi Chuối Mật Vàng', emoji: '🍌', category: 'fruit', packPrice: 30, packUses: 5, epicBoost: 0.15, legendaryBoost: 0.05, mythicBoost: 0.015, trashReduction: 0.4, desc: 'Trái cây · Mùi thơm béo dịu lan tỏa đều dưới làn nước.' },
  { id: 'bait-f-orange', name: 'Mồi Cam Tươi Mọng', emoji: '🍊', category: 'fruit', packPrice: 40, packUses: 5, epicBoost: 0.18, legendaryBoost: 0.07, mythicBoost: 0.02, trashReduction: 0.44, desc: 'Trái cây · Tinh dầu cam thanh mát đẩy lùi rác đáy hồ.' },
  { id: 'bait-f-watermelon', name: 'Mồi Dưa Hấu Mát', emoji: '🍉', category: 'fruit', packPrice: 52, packUses: 5, epicBoost: 0.2, legendaryBoost: 0.08, mythicBoost: 0.025, trashReduction: 0.48, desc: 'Trái cây · Đỏ mọng mát lành rất hợp vùng đầm sen & hồ sương.' },
  { id: 'bait-f-pear', name: 'Mồi Lê Bạc Thanh', emoji: '🍐', category: 'fruit', packPrice: 65, packUses: 5, epicBoost: 0.22, legendaryBoost: 0.1, mythicBoost: 0.03, trashReduction: 0.52, desc: 'Trái cây · Vị ngọt thanh cao thu hút cá vảy bạc.' },
  { id: 'bait-f-grape', name: 'Mồi Nho Tím Khói', emoji: '🍇', category: 'fruit', packPrice: 80, packUses: 5, epicBoost: 0.25, legendaryBoost: 0.12, mythicBoost: 0.038, trashReduction: 0.56, desc: 'Trái cây · Sắc tím khói quyến rũ gọi cá Koi và Mực đèn lồng.' },
  { id: 'bait-f-peach', name: 'Mồi Đào Tiên Hồng', emoji: '🍑', category: 'fruit', packPrice: 98, packUses: 5, epicBoost: 0.28, legendaryBoost: 0.15, mythicBoost: 0.048, trashReduction: 0.6, desc: 'Trái cây · Đào tiên thơm ngát tăng mạnh tỉ lệ Huyền Thoại.' },
  { id: 'bait-f-cherry', name: 'Mồi Cherry Rừng Đêm', emoji: '🍒', category: 'fruit', packPrice: 120, packUses: 5, epicBoost: 0.3, legendaryBoost: 0.18, mythicBoost: 0.06, trashReduction: 0.64, desc: 'Trái cây · Trái cherry đỏ mọng hấp dẫn sinh vật quý hiếm.' },
  { id: 'bait-f-pineapple', name: 'Mồi Dứa Vàng Thơm', emoji: '🍍', category: 'fruit', packPrice: 145, packUses: 5, epicBoost: 0.32, legendaryBoost: 0.21, mythicBoost: 0.072, trashReduction: 0.68, desc: 'Trái cây · Hương dứa nồng nàn lan xa tận vực sâu.' },
  { id: 'bait-f-mango', name: 'Mồi Xoài Chín Mật', emoji: '🥭', category: 'fruit', packPrice: 175, packUses: 5, epicBoost: 0.34, legendaryBoost: 0.24, mythicBoost: 0.088, trashReduction: 0.72, desc: 'Trái cây · Ngọt đậm đà, cá Huyền Thoại cực kỳ ưa chuộng.' },
  { id: 'bait-f-kiwi', name: 'Mồi Kiwi Xanh Ngọc', emoji: '🥝', category: 'fruit', packPrice: 205, packUses: 5, epicBoost: 0.36, legendaryBoost: 0.27, mythicBoost: 0.105, trashReduction: 0.75, desc: 'Trái cây · Sắc xanh ngọc dịu mắt dẫn dụ cá Rồng & Thần Long.' },
  { id: 'bait-f-blueberry', name: 'Mồi Việt Quất Sương', emoji: '🫐', category: 'fruit', packPrice: 240, packUses: 5, epicBoost: 0.38, legendaryBoost: 0.31, mythicBoost: 0.125, trashReduction: 0.79, desc: 'Trái cây · Quả mọng tím lam tăng vọt tỉ lệ săn Vĩ Đại.' },
  { id: 'bait-f-lemon', name: 'Mồi Chanh Vàng Pha Lê', emoji: '🍋', category: 'fruit', packPrice: 275, packUses: 5, epicBoost: 0.4, legendaryBoost: 0.34, mythicBoost: 0.145, trashReduction: 0.82, desc: 'Trái cây · Tinh chất chanh sáng bừng mặt hồ, lọc sạch rác.' },
  { id: 'bait-f-coconut', name: 'Mồi Dừa Non Sữa Ngọc', emoji: '🥥', category: 'fruit', packPrice: 310, packUses: 5, epicBoost: 0.42, legendaryBoost: 0.38, mythicBoost: 0.17, trashReduction: 0.85, desc: 'Trái cây · Béo ngọt tự nhiên, đặc sản săn cá vùng biển đêm.' },
  { id: 'bait-f-melon', name: 'Mồi Dưa Lưới Hoàng Kim', emoji: '🍈', category: 'fruit', packPrice: 350, packUses: 5, epicBoost: 0.44, legendaryBoost: 0.42, mythicBoost: 0.2, trashReduction: 0.88, desc: 'Trái cây · Hương dưa lưới hoàng gia cực hút sinh vật bậc cao.' },
  { id: 'bait-f-greenapple', name: 'Mồi Táo Xanh Ngọc Bích', emoji: '🍏', category: 'fruit', packPrice: 395, packUses: 5, epicBoost: 0.46, legendaryBoost: 0.46, mythicBoost: 0.23, trashReduction: 0.9, desc: 'Trái cây · Giòn mát lấp lánh giúp gọi Huyền Xà Thủy Thần.' },
  { id: 'bait-f-tangerine', name: 'Mồi Quýt Đường Hoàng Hôn', emoji: '🍊', category: 'fruit', packPrice: 440, packUses: 5, epicBoost: 0.48, legendaryBoost: 0.5, mythicBoost: 0.26, trashReduction: 0.92, desc: 'Trái cây · Sắc cam hoàng hôn rực rỡ kích hoạt cá Vĩ Đại.' },
  { id: 'bait-f-avocado', name: 'Mồi Bơ Sáp Ngọc Lục', emoji: '🥑', category: 'fruit', packPrice: 490, packUses: 5, epicBoost: 0.5, legendaryBoost: 0.55, mythicBoost: 0.3, trashReduction: 0.94, desc: 'Trái cây · Mềm mịn thượng hạng thu hút Cự Kình Khói Tím.' },
  { id: 'bait-f-olive', name: 'Mồi Ô-Liu Huyền Ngọc', emoji: '🫒', category: 'fruit', packPrice: 550, packUses: 5, epicBoost: 0.54, legendaryBoost: 0.62, mythicBoost: 0.36, trashReduction: 0.96, desc: 'Trái cây · Tinh dầu ô-liu quý giá bậc nhất, tỉ lệ Vĩ Đại cực đỉnh!' },

  // === 15 RAU CỦ (Vegetables) ===
  { id: 'bait-v-carrot', name: 'Mồi Cà Rốt Giòn Ngọt', emoji: '🥕', category: 'vegetable', packPrice: 18, packUses: 5, epicBoost: 0.11, legendaryBoost: 0.035, mythicBoost: 0.01, trashReduction: 0.32, desc: 'Rau củ · Cà rốt tươi ngọt nhẹ, giá mềm dễ dùng mỗi lượt.' },
  { id: 'bait-v-corn', name: 'Mồi Bắp Ngọt Hạt Vàng', emoji: '🌽', category: 'vegetable', packPrice: 28, packUses: 5, epicBoost: 0.15, legendaryBoost: 0.05, mythicBoost: 0.015, trashReduction: 0.38, desc: 'Rau củ · Hạt bắp vàng óng là món khoái khẩu của đàn cá chép.' },
  { id: 'bait-v-tomato', name: 'Mồi Cà Chua Bi Mọng', emoji: '🍅', category: 'vegetable', packPrice: 38, packUses: 5, epicBoost: 0.18, legendaryBoost: 0.068, mythicBoost: 0.02, trashReduction: 0.43, desc: 'Rau củ · Tròn đỏ nổi bật trong làn nước mờ sương.' },
  { id: 'bait-v-cucumber', name: 'Mồi Dưa Leo Xanh Mát', emoji: '🥒', category: 'vegetable', packPrice: 50, packUses: 5, epicBoost: 0.2, legendaryBoost: 0.085, mythicBoost: 0.025, trashReduction: 0.48, desc: 'Rau củ · Hương dưa thanh dịu làm sạch gần nửa tỉ lệ rác.' },
  { id: 'bait-v-potato', name: 'Mồi Khoai Tây Bùi Béo', emoji: '🥔', category: 'vegetable', packPrice: 68, packUses: 5, epicBoost: 0.23, legendaryBoost: 0.11, mythicBoost: 0.035, trashReduction: 0.54, desc: 'Rau củ · Chìm nhanh xuống tầng đáy dụ cá kích thước lớn.' },
  { id: 'bait-v-sweetpotato', name: 'Mồi Khoai Lang Mật Tím', emoji: '🍠', category: 'vegetable', packPrice: 92, packUses: 5, epicBoost: 0.27, legendaryBoost: 0.145, mythicBoost: 0.045, trashReduction: 0.59, desc: 'Rau củ · Vị mật ngọt đậm đặc thu hút đàn cá Epic & Huyền Thoại.' },
  { id: 'bait-v-broccoli', name: 'Mồi Bông Cải Xanh Ngọc', emoji: '🥦', category: 'vegetable', packPrice: 118, packUses: 5, epicBoost: 0.3, legendaryBoost: 0.18, mythicBoost: 0.06, trashReduction: 0.65, desc: 'Rau củ · Giàu dinh dưỡng xanh mướt, cá lớn cắn rất bạo.' },
  { id: 'bait-v-leafygreens', name: 'Mồi Cải Thìa Non Sương', emoji: '🥬', category: 'vegetable', packPrice: 148, packUses: 5, epicBoost: 0.33, legendaryBoost: 0.215, mythicBoost: 0.075, trashReduction: 0.69, desc: 'Rau củ · Lá xanh mềm bay nhẹ theo dòng suối rừng.' },
  { id: 'bait-v-eggplant', name: 'Mồi Cà Tím Khói Đêm', emoji: '🍆', category: 'vegetable', packPrice: 185, packUses: 5, epicBoost: 0.36, legendaryBoost: 0.26, mythicBoost: 0.095, trashReduction: 0.74, desc: 'Rau củ · Sắc tím khói chuẩn gu hồ câu, tăng mạnh Huyền Thoại.' },
  { id: 'bait-v-bellpepper', name: 'Mồi Ớt Chuông Ngọc Bích', emoji: '🫑', category: 'vegetable', packPrice: 225, packUses: 5, epicBoost: 0.38, legendaryBoost: 0.3, mythicBoost: 0.12, trashReduction: 0.78, desc: 'Rau củ · Giòn ngọt thanh tao, lọc rác hiệu quả rõ rệt.' },
  { id: 'bait-v-chili', name: 'Mồi Ớt Đỏ Cay Nồng', emoji: '🌶️', category: 'vegetable', packPrice: 270, packUses: 5, epicBoost: 0.41, legendaryBoost: 0.35, mythicBoost: 0.15, trashReduction: 0.83, desc: 'Rau củ · Kích thích cực mạnh các loài cá săn mồi bậc cao.' },
  { id: 'bait-v-mushroom', name: 'Mồi Nấm Hương Rừng Sâu', emoji: '🍄', category: 'vegetable', packPrice: 325, packUses: 5, epicBoost: 0.44, legendaryBoost: 0.4, mythicBoost: 0.19, trashReduction: 0.87, desc: 'Rau củ · Hương nấm quý hiếm lan tỏa gọi sinh vật truyền thuyết.' },
  { id: 'bait-v-onion', name: 'Mồi Hành Tím Tinh Khiết', emoji: '🧅', category: 'vegetable', packPrice: 385, packUses: 5, epicBoost: 0.47, legendaryBoost: 0.46, mythicBoost: 0.23, trashReduction: 0.9, desc: 'Rau củ · Hương nồng ấm đánh thức những bóng cá ngủ sâu.' },
  { id: 'bait-v-garlic', name: 'Mồi Tỏi Bạc Huyền Bí', emoji: '🧄', category: 'vegetable', packPrice: 455, packUses: 5, epicBoost: 0.5, legendaryBoost: 0.53, mythicBoost: 0.28, trashReduction: 0.93, desc: 'Rau củ · Xua sạch rác đáy hồ, hút mạnh cá Huyền Thoại & Vĩ Đại.' },
  { id: 'bait-v-pumpkin', name: 'Mồi Bí Đỏ Hoàng Gia', emoji: '🎃', category: 'vegetable', packPrice: 530, packUses: 5, epicBoost: 0.53, legendaryBoost: 0.6, mythicBoost: 0.34, trashReduction: 0.96, desc: 'Rau củ · Tinh hoa bí đỏ hoàng kim, mồi rau củ đỉnh cao săn Vĩ Đại!' },
];
