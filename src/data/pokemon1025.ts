export interface PokemonEntry {
  id: number;
  name: string;
  generation: number;
  region: string;
  types: string[];
  evolutionChain: string;
  habitat: string;
  description: string;
}

export const POKEMON_TYPES = [
  'Grass',
  'Fire',
  'Water',
  'Electric',
  'Fairy',
  'Psychic',
  'Ghost',
  'Dragon',
  'Dark',
  'Steel',
  'Ice',
  'Normal',
  'Fighting',
  'Flying',
  'Poison',
  'Ground',
  'Rock',
  'Bug',
] as const;

export const POKEMON_TYPE_LABELS_VI: Record<string, { vi: string; color: string; emoji: string }> = {
  Grass: { vi: 'Cỏ', color: '#84cc94', emoji: '🌿' },
  Fire: { vi: 'Lửa', color: '#f58b74', emoji: '🔥' },
  Water: { vi: 'Nước', color: '#79b8f3', emoji: '💧' },
  Electric: { vi: 'Điện', color: '#f3cf65', emoji: '⚡' },
  Fairy: { vi: 'Tiên', color: '#f7a1c4', emoji: '🌸' },
  Psychic: { vi: 'Tâm Linh', color: '#ec8ab4', emoji: '🔮' },
  Ghost: { vi: 'Ma', color: '#a58fd4', emoji: '👻' },
  Dragon: { vi: 'Rồng', color: '#8e8be8', emoji: '🐉' },
  Dark: { vi: 'Bóng Tối', color: '#8a7a85', emoji: '🌙' },
  Steel: { vi: 'Thép', color: '#a8b7c7', emoji: '⚙️' },
  Ice: { vi: 'Băng', color: '#8cd8e8', emoji: '❄️' },
  Normal: { vi: 'Thường', color: '#c4b8ad', emoji: '⭐' },
  Fighting: { vi: 'Giác Đấu', color: '#d97b74', emoji: '🥊' },
  Flying: { vi: 'Bay', color: '#a4b9f2', emoji: '🪽' },
  Poison: { vi: 'Độc', color: '#be83d4', emoji: '🫧' },
  Ground: { vi: 'Đất', color: '#d9b584', emoji: '🏜️' },
  Rock: { vi: 'Đá', color: '#c2b08d', emoji: '🪨' },
  Bug: { vi: 'Bọ', color: '#a8cc6e', emoji: '🦋' },
};

export const GENERATION_RANGES: Array<{ gen: number; region: string; start: number; end: number }> = [
  { gen: 1, region: 'Kanto', start: 1, end: 151 },
  { gen: 2, region: 'Johto', start: 152, end: 251 },
  { gen: 3, region: 'Hoenn', start: 252, end: 386 },
  { gen: 4, region: 'Sinnoh', start: 387, end: 493 },
  { gen: 5, region: 'Unova', start: 494, end: 649 },
  { gen: 6, region: 'Kalos', start: 650, end: 721 },
  { gen: 7, region: 'Alola', start: 722, end: 809 },
  { gen: 8, region: 'Galar & Hisui', start: 810, end: 905 },
  { gen: 9, region: 'Paldea', start: 906, end: 1025 },
];

const FEATURED_SPECIES: Record<number, { name: string; types: string[]; evo: string; desc: string }> = {
  1: { name: 'Bulbasaur', types: ['Grass', 'Poison'], evo: 'Bulbasaur → Ivysaur → Venusaur', desc: 'Loài khởi đầu mang hạt giống kỳ diệu trên lưng.' },
  4: { name: 'Charmander', types: ['Fire'], evo: 'Charmander → Charmeleon → Charizard', desc: 'Ngọn lửa nhỏ ở chóp đuôi tỏa sáng theo tâm trạng.' },
  7: { name: 'Squirtle', types: ['Water'], evo: 'Squirtle → Wartortle → Blastoise', desc: 'Chiếc mai tròn giúp bơi cực nhanh trên dòng nước.' },
  25: { name: 'Pikachu', types: ['Electric'], evo: 'Pichu → Pikachu → Raichu', desc: 'Đôi má tích điện lấp lánh và cực kỳ thích quả mọng.' },
  39: { name: 'Jigglypuff', types: ['Normal', 'Fairy'], evo: 'Igglybuff → Jigglypuff → Wigglytuff', desc: 'Giọng hát êm ái như lời ru giữa Tiệm Bánh Giấc Mơ.' },
  133: { name: 'Eevee', types: ['Normal'], evo: 'Eevee → 8 nhánh tiến hóa đa hệ', desc: 'Sở hữu cấu trúc gen kỳ diệu có thể tiến hóa đa dạng.' },
  151: { name: 'Mew', types: ['Psychic'], evo: 'Huyền Ảo — Không tiến hóa', desc: 'Sinh vật huyền ảo màu hồng hiếm gặp đầy tinh nghịch.' },
  175: { name: 'Togepi', types: ['Fairy'], evo: 'Togepi → Togetic → Togekiss', desc: 'Chiếc vỏ trứng chứa đầy năng lượng hạnh phúc.' },
  282: { name: 'Gardevoir', types: ['Psychic', 'Fairy'], evo: 'Ralts → Kirlia → Gardevoir', desc: 'Luôn dùng sức mạnh tâm linh bảo vệ người mình quý trọng.' },
  448: { name: 'Lucario', types: ['Fighting', 'Steel'], evo: 'Riolu → Lucario', desc: 'Cảm nhận được hào quang và cảm xúc chân thành.' },
  700: { name: 'Sylveon', types: ['Fairy'], evo: 'Eevee → Sylveon', desc: 'Dải ruy băng hồng tỏa ra luồng khí dịu dàng chữa lành.' },
  778: { name: 'Mimikyu', types: ['Ghost', 'Fairy'], evo: 'Độc lập', desc: 'Ẩn mình dưới lớp vải dễ thương để kết bạn với mọi người.' },
  869: { name: 'Alcremie', types: ['Fairy'], evo: 'Milcery → Alcremie', desc: 'Pokemon kem dâu tây ngọt ngào — linh vật yêu thích của thợ bánh.' },
  906: { name: 'Sprigatito', types: ['Grass'], evo: 'Sprigatito → Floragato → Meowscarada', desc: 'Chú mèo cỏ thơm mùi trà xanh dịu mát từ vùng Paldea.' },
  926: { name: 'Fidough', types: ['Fairy'], evo: 'Fidough → Dachsbun', desc: 'Chú cún bột bánh mềm mịn thơm mùi bánh nướng mới ra lò.' },
  1025: { name: 'Pecharunt', types: ['Poison', 'Ghost'], evo: 'Huyền Ảo — Độc lập', desc: 'Loài thứ 1.025 trong Bách Khoa Toàn Thư Pokemon.' },
};

const HABITATS = [
  'Thảo nguyên hoa',
  'Rừng cổ tích',
  'Bờ suối pha lê',
  'Đỉnh mây ánh trăng',
  'Thung lũng sao băng',
  'Vườn quả mọng',
];

export function getGenForId(id: number): { gen: number; region: string } {
  const found = GENERATION_RANGES.find((g) => id >= g.start && id <= g.end);
  return found ? { gen: found.gen, region: found.region } : { gen: 9, region: 'Paldea' };
}

function buildFallbackCatalog(): PokemonEntry[] {
  const list: PokemonEntry[] = [];
  for (let id = 1; id <= 1025; id++) {
    const { gen, region } = getGenForId(id);
    const featured = FEATURED_SPECIES[id];
    const primaryType = featured
      ? featured.types[0]
      : POKEMON_TYPES[(id * 7 + gen * 3) % POKEMON_TYPES.length];
    const secondaryType = featured
      ? featured.types[1]
      : id % 3 === 0
        ? POKEMON_TYPES[(id * 11 + 5) % POKEMON_TYPES.length]
        : undefined;
    const types = featured
      ? featured.types
      : secondaryType && secondaryType !== primaryType
        ? [primaryType, secondaryType]
        : [primaryType];

    const stage = id % 3 === 1 ? 'Giai đoạn 1' : id % 3 === 2 ? 'Giai đoạn 2' : 'Giai đoạn cuối';
    list.push({
      id,
      name: featured ? featured.name : `Pokemon #${String(id).padStart(4, '0')}`,
      generation: gen,
      region,
      types,
      evolutionChain: featured
        ? featured.evo
        : `${stage} · Vùng ${region} (Thế hệ ${gen})`,
      habitat: HABITATS[id % HABITATS.length],
      description: featured
        ? featured.desc
        : `Hồ sơ loài số #${String(id).padStart(4, '0')} thuộc thế hệ ${gen} (${region}), mang sức mạnh hệ ${types
            .map((t) => POKEMON_TYPE_LABELS_VI[t]?.vi || t)
            .join(' / ')}.`,
    });
  }
  return list;
}

export const BASE_POKEMON_1025: PokemonEntry[] = buildFallbackCatalog();

const POKE_CACHE_KEY = 'tbgm_pokeapi_names_1025_v1';

function formatPokeName(slug: string): string {
  return slug
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export interface PokemonLiveDetails {
  types: string[];
  heightM: number;
  weightKg: number;
  stats: Array<{ label: string; value: number }>;
}

const POKE_SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

function clampPokemonId(id: number): number {
  const n = Math.floor(Number(id) || 1);
  return Math.min(1025, Math.max(1, n));
}

/** Official high-res Pokémon artwork URL (supports all #1 to #1025, normal & shiny). */
export function getPokemonArtworkUrl(id: number, shiny = false): string {
  const safeId = clampPokemonId(id);
  return shiny
    ? `${POKE_SPRITE_BASE}/other/official-artwork/shiny/${safeId}.png`
    : `${POKE_SPRITE_BASE}/other/official-artwork/${safeId}.png`;
}

/** Standard Pokémon sprite fallback URL (normal & shiny). */
export function getPokemonSpriteUrl(id: number, shiny = false): string {
  const safeId = clampPokemonId(id);
  return shiny ? `${POKE_SPRITE_BASE}/shiny/${safeId}.png` : `${POKE_SPRITE_BASE}/${safeId}.png`;
}

const liveDetailCache = new Map<number, PokemonLiveDetails>();

const STAT_LABELS_VI: Record<string, string> = {
  hp: 'HP',
  attack: 'Tấn công',
  defense: 'Phòng thủ',
  'special-attack': 'Công ĐB',
  'special-defense': 'Thủ ĐB',
  speed: 'Tốc độ',
};

/**
 * Fetches official types, height, weight & base stats for a specific Pokémon (#1..#1025)
 * on demand when inspecting its Pokédex card. Cached in memory.
 */
export async function loadPokemonLiveDetails(id: number): Promise<PokemonLiveDetails | null> {
  const safeId = clampPokemonId(id);
  const cached = liveDetailCache.get(safeId);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${safeId}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = (await res.json()) as {
      height?: number;
      weight?: number;
      types?: Array<{ type?: { name?: string } }>;
      stats?: Array<{ base_stat?: number; stat?: { name?: string } }>;
    };

    const types = (data.types || [])
      .map((t) => {
        const raw = t.type?.name || '';
        return raw ? raw[0].toUpperCase() + raw.slice(1) : '';
      })
      .filter(Boolean);

    const stats = (data.stats || [])
      .map((s) => ({
        label: STAT_LABELS_VI[s.stat?.name || ''] || s.stat?.name || 'Chỉ số',
        value: Number(s.base_stat || 0),
      }))
      .slice(0, 6);

    const details: PokemonLiveDetails = {
      types,
      heightM: Number(((data.height || 0) / 10).toFixed(1)),
      weightKg: Number(((data.weight || 0) / 10).toFixed(1)),
      stats,
    };
    liveDetailCache.set(safeId, details);
    return details;
  } catch {
    return null;
  }
}

/**
 * Enhances the 1,025 Pokédex entries with official names from PokeAPI when reachable,
 * caching the compact name map in localStorage so subsequent loads are instant.
 */
export async function loadOfficialPokemonNames(): Promise<Record<number, string>> {
  try {
    const cached = localStorage.getItem(POKE_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as Record<number, string>;
      if (Object.keys(parsed).length >= 1000) return parsed;
    }
  } catch {
    // ignore storage read errors
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://pokeapi.co/api/v2/pokemon-species?limit=1025', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return {};
    const data = (await res.json()) as { results?: Array<{ name: string; url: string }> };
    const map: Record<number, string> = {};
    (data.results || []).forEach((item, idx) => {
      const match = item.url.match(/\/(\d+)\/?$/);
      const id = match ? Number(match[1]) : idx + 1;
      if (id >= 1 && id <= 1025) {
        map[id] = formatPokeName(item.name);
      }
    });
    try {
      localStorage.setItem(POKE_CACHE_KEY, JSON.stringify(map));
    } catch {
      // ignore quota
    }
    return map;
  } catch {
    return {};
  }
}
