export type WebFontId =
  | 'quicksand'
  | 'mali'
  | 'dancing-script'
  | 'chakra-petch'
  | 'vt323'
  | 'nunito'
  | 'patrick-hand'
  | 'playpen-sans'
  | 'pacifico'
  | 'charm'
  | 'comfortaa'
  | 'itim'
  | 'sriracha'
  | 'pangolin'
  | 'pattaya'
  | 'lora'
  | 'playfair-display'
  | 'bungee';

export interface WebFontOption {
  id: WebFontId;
  name: string;
  description: string;
  cssFamily: string;
  sampleText: string;
}

export const DEFAULT_WEB_FONT_ID: WebFontId = 'quicksand';

export const WEB_FONTS: WebFontOption[] = [
  {
    id: 'quicksand',
    name: 'Quicksand',
    description: 'tròn trịa, ngọt ngào, siêu đáng yêu',
    cssFamily: "'Quicksand', 'Nunito', system-ui, sans-serif",
    sampleText: 'Tiệm Bánh Giấc Mơ ♡',
  },
  {
    id: 'mali',
    name: 'Mali',
    description: 'viết tay nũng nịu như nhật ký phù thủy nhỏ',
    cssFamily: "'Mali', 'Quicksand', cursive, sans-serif",
    sampleText: 'Nhật ký phù thủy nhỏ ✨',
  },
  {
    id: 'dancing-script',
    name: 'Dancing Script',
    description: 'chữ ký phép thuật bay bổng mềm mại',
    cssFamily: "'Dancing Script', 'Charm', cursive",
    sampleText: 'Phép thuật bay bổng mềm mại',
  },
  {
    id: 'chakra-petch',
    name: 'Chakra Petch',
    description: 'sắc sảo, phong cách game ma thuật',
    cssFamily: "'Chakra Petch', 'Quicksand', sans-serif",
    sampleText: 'Cổng Game Ma Thuật ✦',
  },
  {
    id: 'vt323',
    name: 'VT323',
    description: 'Pixel 8-Bit retro mini-game spooky',
    cssFamily: "'VT323', monospace",
    sampleText: 'PIXEL 8-BIT RETRO GAME',
  },
  {
    id: 'nunito',
    name: 'Nunito',
    description: 'êm dịu, tròn nét, đọc lâu cực thích mắt',
    cssFamily: "'Nunito', system-ui, sans-serif",
    sampleText: 'Ngọt ngào êm ái mỗi ngày',
  },
  {
    id: 'patrick-hand',
    name: 'Patrick Hand',
    description: 'viết tay hồn nhiên như sổ tay dễ thương',
    cssFamily: "'Patrick Hand', cursive, sans-serif",
    sampleText: 'Sổ tay bí mật nhỏ xinh',
  },
  {
    id: 'playpen-sans',
    name: 'Playpen Sans',
    description: 'nét bút chì mềm mại, vui tươi tinh nghịch',
    cssFamily: "'Playpen Sans', 'Quicksand', cursive, sans-serif",
    sampleText: 'Nét bút chì tinh nghịch 🎀',
  },
  {
    id: 'pacifico',
    name: 'Pacifico',
    description: 'nét cọ kem ngọt cổ điển kiểu tiệm bánh',
    cssFamily: "'Pacifico', cursive",
    sampleText: 'Tiệm Bánh Kem Ngọt',
  },
  {
    id: 'charm',
    name: 'Charm',
    description: 'thanh tao, uyển chuyển như thư tình hoàng gia',
    cssFamily: "'Charm', cursive",
    sampleText: 'Thư tình hoàng gia diễm lệ',
  },
  {
    id: 'comfortaa',
    name: 'Comfortaa',
    description: 'bo tròn tối giản, nhẹ nhàng như kẹo bông',
    cssFamily: "'Comfortaa', 'Quicksand', sans-serif",
    sampleText: 'Kẹo bông pastel dịu nhẹ',
  },
  {
    id: 'itim',
    name: 'Itim',
    description: 'nét chữ kem tươi đáng yêu, thân thiện',
    cssFamily: "'Itim', cursive, sans-serif",
    sampleText: 'Kem dâu ngọt lịm tim 🍓',
  },
  {
    id: 'sriracha',
    name: 'Sriracha',
    description: 'viết tay phóng khoáng, ấm áp đầy cá tính',
    cssFamily: "'Sriracha', cursive, sans-serif",
    sampleText: 'Ấm áp phóng khoáng mỗi sớm',
  },
  {
    id: 'pangolin',
    name: 'Pangolin',
    description: 'viết tay tinh nghịch kiểu truyện tranh pastel',
    cssFamily: "'Pangolin', cursive, sans-serif",
    sampleText: 'Truyện tranh mộng mơ ♡',
  },
  {
    id: 'pattaya',
    name: 'Pattaya',
    description: 'uốn lượn mềm mại như dải ruy băng kẹo',
    cssFamily: "'Pattaya', sans-serif",
    sampleText: 'Dải ruy băng lấp lánh ✨',
  },
  {
    id: 'lora',
    name: 'Lora',
    description: 'serif tiểu thuyết mộng mơ, thanh lịch',
    cssFamily: "'Lora', Georgia, serif",
    sampleText: 'Chương truyện cổ tích ngọt ngào',
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    description: 'cổ điển quý tộc, sắc nét như bìa sách',
    cssFamily: "'Playfair Display', Georgia, serif",
    sampleText: 'Bìa sách quý tộc cổ điển',
  },
  {
    id: 'bungee',
    name: 'Bungee',
    description: 'nét đậm hoạt hình rực rỡ, nổi bật cá tính',
    cssFamily: "'Bungee', sans-serif",
    sampleText: 'TIỆM BÁNH RỰC RỠ',
  },
];

export function getWebFontById(id?: string | null): WebFontOption {
  return WEB_FONTS.find((f) => f.id === id) || WEB_FONTS[0];
}
