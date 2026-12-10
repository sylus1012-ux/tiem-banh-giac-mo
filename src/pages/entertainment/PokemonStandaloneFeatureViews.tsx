import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  loadPokemonUltimateWorldState,
} from '../../data/pokemonUltimateCatalog';
import {
  POKEMON_ULTIMATE_STORAGE_KEY,
  type PokemonUltimateWorldState,
} from '../../data/pokemonUltimateTypesAndCategories';
import type { MetropoleJumpTarget } from '../../data/pokemonMetropoleMapData';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../../utils/appSync';
import { PokemonMetropoleMapView } from './PokemonMetropoleMapView';
import { PokemonMetropoleShopsView } from './PokemonMetropoleShopsView';
import { PokemonMetropoleVenuesView } from './PokemonMetropoleVenuesView';
import { PokemonUltimateAdventurePanel } from './PokemonUltimateAdventurePanel';

export type StandalonePokemonFeatureId =
  | 'pokemon-map-metropole'
  | 'pokemon-shops-standalone'
  | 'pokemon-amusement-standalone'
  | 'pokemon-restaurant-standalone'
  | 'pokemon-park-standalone'
  | 'pokemon-minigames-standalone';

const FEATURE_META: Record<
  StandalonePokemonFeatureId,
  { emoji: string; title: string; subtitle: string; badge: string }
> = {
  'pokemon-map-metropole': {
    emoji: '🗺️',
    title: 'Bản Đồ Đại Đô Thị Pokémon (24 Vùng)',
    subtitle: 'Khám phá 6 Đại Lục · 24 Vùng Đất · check-in thời tiết & nhận quà riêng từng vùng',
    badge: 'KHU BẢN ĐỒ RIÊNG BIỆT',
  },
  'pokemon-shops-standalone': {
    emoji: '🛍️',
    title: '14 Cửa Hàng Pokémon (70 Vật Phẩm)',
    subtitle: 'Mua sắm Pokéball, Berry, Bánh Ngọt, Trang Phục, Đá Quý & Quà Lưu Niệm tại 14 shop chuyên biệt',
    badge: 'KHU MUA SẮM RIÊNG BIỆT',
  },
  'pokemon-amusement-standalone': {
    emoji: '🎡',
    title: 'Khu Vui Chơi Pokémon (12 Trò Chơi)',
    subtitle: 'Tham gia Vòng Đu Quay Lumiose, Tàu Lượn Rayquaza, Pháo Hoa & 12 trò chơi lễ hội',
    badge: 'KHU VUI CHƠI RIÊNG BIỆT',
  },
  'pokemon-restaurant-standalone': {
    emoji: '🍽️',
    title: 'Nhà Hàng Pokémon (8 Nhà Hàng · 24 Món)',
    subtitle: 'Thưởng thức món ngon đặc sản, đứng bếp cùng Pikachu · Alcremie & phục vụ đơn 5 sao',
    badge: 'KHU ẨM THỰC RIÊNG BIỆT',
  },
  'pokemon-park-standalone': {
    emoji: '🌳',
    title: 'Công Viên Sinh Thái Pokémon (8 Khu)',
    subtitle: 'Dạo vườn hoa anh đào, hồ thiên nga Milotic, picnic & đồi ngắm sao Jirachi',
    badge: 'KHU CÔNG VIÊN RIÊNG BIỆT',
  },
  'pokemon-minigames-standalone': {
    emoji: '🌈',
    title: '750+ Minigame Pokémon Ngọt Ngào Đa Sắc Màu (785)',
    subtitle: '25 Nhóm Hệ Thống · 250 Core · 35 Idea Của Bé · 400 Vùng Đất · 100 Sắc Màu Pastel',
    badge: 'KHU 785 MINIGAME RIÊNG BIỆT',
  },
};

interface PokemonStandaloneFeatureViewProps {
  featureId: StandalonePokemonFeatureId;
  onBack: () => void;
  onJumpToFeature?: (nextLocationId: string) => void;
}

export const PokemonStandaloneFeatureView: React.FC<PokemonStandaloneFeatureViewProps> = ({
  featureId,
  onBack,
  onJumpToFeature,
}) => {
  const { updateEntertainment, rewardActivity, pushToast } = useBakery();
  const [worldState, setWorldState] = useState<PokemonUltimateWorldState>(() =>
    loadPokemonUltimateWorldState()
  );

  useEffect(() => {
    const onSynced = (ev: Event) => {
      const detail = (ev as CustomEvent<{ keys?: string[] }>).detail;
      if (!detail?.keys || detail.keys.includes(POKEMON_ULTIMATE_STORAGE_KEY)) {
        setWorldState(loadPokemonUltimateWorldState());
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
  }, []);

  const saveWorldState = useCallback(
    (updater: (prev: PokemonUltimateWorldState) => PokemonUltimateWorldState) => {
      setWorldState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(
            POKEMON_ULTIMATE_STORAGE_KEY,
            JSON.stringify(next)
          );
          notifyLocalModuleMutated(POKEMON_ULTIMATE_STORAGE_KEY);
        } catch {
          // Ignore quota error
        }
        return next;
      });
    },
    []
  );

  const handleUnlockPokemon = useCallback(
    (pokemonId: number) => {
      updateEntertainment((prev) => {
        const owned = prev.ownedPokemonIds || [];
        if (owned.includes(pokemonId)) return prev;
        return { ...prev, ownedPokemonIds: [...owned, pokemonId] };
      });
    },
    [updateEntertainment]
  );

  const handleRewardBakery = useCallback(
    (coins: number, exp: number, toastText: string) => {
      rewardActivity({
        locationId: featureId,
        coins,
        exp,
        toastText,
      });
    },
    [featureId, rewardActivity]
  );

  const handleJumpToTarget = useCallback(
    (target: MetropoleJumpTarget) => {
      if (!onJumpToFeature) return;
      const routeMap: Record<MetropoleJumpTarget, StandalonePokemonFeatureId> = {
        shops: 'pokemon-shops-standalone',
        amusement: 'pokemon-amusement-standalone',
        restaurant: 'pokemon-restaurant-standalone',
        park: 'pokemon-park-standalone',
        minigames: 'pokemon-minigames-standalone',
      };
      onJumpToFeature(routeMap[target]);
    },
    [onJumpToFeature]
  );

  const meta = FEATURE_META[featureId];

  return (
    <div className="space-y-5 pb-20">
      {/* Standalone Header */}
      <div className="bakery-card rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border-2 border-[var(--tbgm-border)]">
        <div className="space-y-1 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
          </button>
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[var(--tbgm-primary)] text-white text-[10px] font-black mb-1">
              {meta.badge}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <span>{meta.emoji}</span>
            <span>{meta.title}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">{meta.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onBack}
          aria-label="Đóng khu vực"
          className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] flex items-center justify-center cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {featureId === 'pokemon-map-metropole' && (
        <PokemonMetropoleMapView
          worldState={worldState}
          saveWorldState={saveWorldState}
          onUnlockPokemon={handleUnlockPokemon}
          onRewardBakery={handleRewardBakery}
          onJumpToTarget={handleJumpToTarget}
        />
      )}

      {featureId === 'pokemon-shops-standalone' && (
        <PokemonMetropoleShopsView
          worldState={worldState}
          saveWorldState={saveWorldState}
          onRewardBakery={handleRewardBakery}
          onToast={pushToast}
        />
      )}

      {featureId === 'pokemon-amusement-standalone' && (
        <PokemonMetropoleVenuesView
          mode="amusement"
          hideModeSwitcher
          onChangeMode={() => {}}
          worldState={worldState}
          saveWorldState={saveWorldState}
          onUnlockPokemon={handleUnlockPokemon}
          onRewardBakery={handleRewardBakery}
          onToast={pushToast}
        />
      )}

      {featureId === 'pokemon-restaurant-standalone' && (
        <PokemonMetropoleVenuesView
          mode="restaurant"
          hideModeSwitcher
          onChangeMode={() => {}}
          worldState={worldState}
          saveWorldState={saveWorldState}
          onUnlockPokemon={handleUnlockPokemon}
          onRewardBakery={handleRewardBakery}
          onToast={pushToast}
        />
      )}

      {featureId === 'pokemon-park-standalone' && (
        <PokemonMetropoleVenuesView
          mode="park"
          hideModeSwitcher
          onChangeMode={() => {}}
          worldState={worldState}
          saveWorldState={saveWorldState}
          onUnlockPokemon={handleUnlockPokemon}
          onRewardBakery={handleRewardBakery}
          onToast={pushToast}
        />
      )}

      {featureId === 'pokemon-minigames-standalone' && (
        <PokemonUltimateAdventurePanel standaloneMinigamesOnly />
      )}
    </div>
  );
};
