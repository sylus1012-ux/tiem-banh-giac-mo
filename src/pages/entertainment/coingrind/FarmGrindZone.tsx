import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Droplets, Sprout, Sparkles, TrendingUp } from 'lucide-react';
import {
  COIN_GRIND_IMAGES,
  FARM_GRIND_CROPS,
  FARM_UPGRADE_COSTS,
} from '../../../data/coinGrindData';
import { triggerSweetHarvestEffect } from '../../../utils/confetti';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../../components/KonpeitoIcon';
import { useCoinGrindRewards } from './useCoinGrindRewards';

interface FarmGrindZoneProps {
  onOpenDeepLink?: (locationId: string) => void;
}

export const FarmGrindZone: React.FC<FarmGrindZoneProps> = ({ onOpenDeepLink }) => {
  const { state, updateState, totalDream, spendDreamCoins, grantReward } = useCoinGrindRewards();
  const [selectedCropId, setSelectedCropId] = useState<string>(FARM_GRIND_CROPS[0].id);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
      }
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  const selectedCrop = useMemo(
    () => FARM_GRIND_CROPS.find((c) => c.id === selectedCropId) || FARM_GRIND_CROPS[0],
    [selectedCropId]
  );

  const yieldMultiplier = 1 + (state.farmLevel - 1) * 0.2;
  const upgradeCost = FARM_UPGRADE_COSTS[state.farmLevel];

  const stats = useMemo(() => {
    let empty = 0;
    let growing = 0;
    let ready = 0;
    for (const p of state.farmPlots) {
      if (!p.cropId) empty += 1;
      else if (nowMs >= p.readyAt) ready += 1;
      else growing += 1;
    }
    return { empty, growing, ready };
  }, [state.farmPlots, nowMs]);

  const plantPlot = (plotId: number) => {
    if (selectedCrop.unlockFarmLevel > state.farmLevel) return;
    const ts = Date.now();
    setNowMs(ts);
    updateState((prev) => ({
      ...prev,
      farmPlots: prev.farmPlots.map((p) =>
        p.id === plotId
          ? {
              ...p,
              cropId: selectedCrop.id,
              plantedAt: ts,
              readyAt: ts + selectedCrop.growSeconds * 1000,
              watered: false,
            }
          : p
      ),
    }));
  };

  const plantAllEmpty = () => {
    if (selectedCrop.unlockFarmLevel > state.farmLevel) return;
    const emptyCount = state.farmPlots.filter((p) => !p.cropId).length;
    if (emptyCount === 0) return;
    const ts = Date.now();
    setNowMs(ts);
    updateState((prev) => ({
      ...prev,
      farmPlots: prev.farmPlots.map((p) =>
        !p.cropId
          ? {
              ...p,
              cropId: selectedCrop.id,
              plantedAt: ts,
              readyAt: ts + selectedCrop.growSeconds * 1000,
              watered: false,
            }
          : p
      ),
    }));
  };

  const waterPlot = (plotId: number) => {
    const plot = state.farmPlots.find((p) => p.id === plotId);
    if (!plot || !plot.cropId || nowMs >= plot.readyAt || plot.watered) return;
    const ts = Date.now();
    setNowMs(ts);
    updateState((prev) => ({
      ...prev,
      farmPlots: prev.farmPlots.map((p) => {
        if (p.id !== plotId || !p.cropId || p.watered) return p;
        const remaining = Math.max(0, p.readyAt - ts);
        return {
          ...p,
          readyAt: ts + Math.floor(remaining * 0.35),
          watered: true,
        };
      }),
      missionCounts: {
        ...prev.missionCounts,
        'farm-water': (prev.missionCounts['farm-water'] || 0) + 1,
      },
      dailyVisitedZones: prev.dailyVisitedZones.includes('farm')
        ? prev.dailyVisitedZones
        : [...prev.dailyVisitedZones, 'farm'],
    }));
  };

  const waterAllGrowing = () => {
    const ts = Date.now();
    const toWater = state.farmPlots.filter((p) => p.cropId && ts < p.readyAt && !p.watered);
    if (toWater.length === 0) return;
    setNowMs(ts);
    updateState((prev) => ({
      ...prev,
      farmPlots: prev.farmPlots.map((p) => {
        if (!p.cropId || ts >= p.readyAt || p.watered) return p;
        const remaining = Math.max(0, p.readyAt - ts);
        return {
          ...p,
          readyAt: ts + Math.floor(remaining * 0.35),
          watered: true,
        };
      }),
      missionCounts: {
        ...prev.missionCounts,
        'farm-water': (prev.missionCounts['farm-water'] || 0) + toWater.length,
      },
      dailyVisitedZones: prev.dailyVisitedZones.includes('farm')
        ? prev.dailyVisitedZones
        : [...prev.dailyVisitedZones, 'farm'],
    }));
  };

  const harvestPlots = (plotIds: number[]) => {
    const idSet = new Set(plotIds);
    const ts = Date.now();
    const readyList = state.farmPlots.filter(
      (p) => idSet.has(p.id) && p.cropId && ts >= p.readyAt
    );
    if (readyList.length === 0) return;

    let dreamSum = 0;
    let candySum = 0;
    let starSum = 0;
    let expSum = 0;
    for (const p of readyList) {
      const def = FARM_GRIND_CROPS.find((c) => c.id === p.cropId) || FARM_GRIND_CROPS[0];
      dreamSum += Math.round(def.dreamReward * yieldMultiplier);
      candySum += Math.round(def.candyReward * yieldMultiplier);
      starSum += Math.round(def.starReward * yieldMultiplier);
      expSum += Math.round(def.expReward * yieldMultiplier);
    }

    updateState((prev) => ({
      ...prev,
      totalFarmHarvests: prev.totalFarmHarvests + readyList.length,
      farmPlots: prev.farmPlots.map((p) =>
        idSet.has(p.id) && p.cropId && ts >= p.readyAt
          ? { ...p, cropId: null, plantedAt: 0, readyAt: 0, watered: false }
          : p
      ),
    }));

    triggerSweetHarvestEffect({
      emojis: readyList.map(
        (p) => (FARM_GRIND_CROPS.find((c) => c.id === p.cropId) || FARM_GRIND_CROPS[0]).emoji
      ),
      isBulk: readyList.length > 1,
    });

    grantReward({
      zone: 'farm',
      title: `Thu hoạch ${readyList.length} ô Trang Trại`,
      dream: dreamSum,
      candy: candySum,
      star: starSum,
      exp: expSum,
      dailyQuestLocationIds: ['trang-trai'],
      missionIncrements: {
        'farm-harvest': readyList.length,
      },
      toastText: `Thu hoạch ${readyList.length} ô vườn! +${dreamSum} Dream, +${candySum} Candy, +${starSum} Star`,
    });
  };

  const handleUpgradeFarm = () => {
    if (!upgradeCost) return;
    const ok = spendDreamCoins(upgradeCost, `nâng cấp Trang Trại lên Lv.${state.farmLevel + 1}`);
    if (!ok) return;
    updateState((prev) => ({
      ...prev,
      farmLevel: Math.min(5, prev.farmLevel + 1),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Zone Visual Header */}
      <div className="relative rounded-2xl overflow-hidden border border-emerald-200/80 dark:border-emerald-800/70 bg-emerald-950/80">
        {!imgError ? (
          <img
            src={COIN_GRIND_IMAGES.farm}
            alt="Minh họa Trang Trại Giấc Mơ"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-44 sm:h-52 object-cover"
          />
        ) : (
          <div className="w-full h-44 sm:h-52 bg-gradient-to-br from-emerald-800 via-teal-800 to-lime-900 flex items-center justify-center text-5xl">
            🌾🍓🪻
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3 text-white">
          <div className="space-y-1">
            <div className="text-xs font-medium text-emerald-200 tracking-wide">
              Trang Trại Cấp {state.farmLevel} · Sản lượng ×{yieldMultiplier.toFixed(1)} · Đã thu {state.totalFarmHarvests.toLocaleString('vi-VN')} ô
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
              🌾 Trang Trại Cày Xu
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {upgradeCost && (
              <button
                type="button"
                onClick={handleUpgradeFarm}
                disabled={totalDream < upgradeCost}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>Nâng Lv.{state.farmLevel + 1} ({upgradeCost.toLocaleString('vi-VN')} Dream)</span>
              </button>
            )}
            {onOpenDeepLink && (
              <button
                type="button"
                onClick={() => onOpenDeepLink('trang-trai')}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
              >
                <span>Vườn 4 Khu</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Seed Selector Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[var(--tbgm-text)]">
            Chọn hạt giống gieo trồng
          </h4>
          <span className="text-xs text-[var(--tbgm-muted)]">
            {selectedCrop.emoji} {selectedCrop.name} · {selectedCrop.growSeconds}s · +{Math.round(selectedCrop.dreamReward * yieldMultiplier)} Dream
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {FARM_GRIND_CROPS.map((crop) => {
            const unlocked = crop.unlockFarmLevel <= state.farmLevel;
            const active = selectedCrop.id === crop.id;
            return (
              <button
                key={crop.id}
                type="button"
                disabled={!unlocked}
                onClick={() => setSelectedCropId(crop.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/50 ring-2 ring-emerald-400/40'
                    : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-emerald-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-2xl">{crop.emoji}</span>
                  <span className="text-[11px] font-mono-num font-bold text-emerald-700 dark:text-emerald-300">
                    {crop.growSeconds}s
                  </span>
                </div>
                <div className="text-xs font-bold text-[var(--tbgm-text)] mt-1.5 truncate">
                  {crop.name}
                </div>
                <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)] mt-0.5 truncate">
                  {unlocked
                    ? `+${Math.round(crop.dreamReward * yieldMultiplier)} Dream`
                    : `Mở ở Vườn Lv.${crop.unlockFarmLevel}`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-[var(--tbgm-border)]">
        <div className="text-xs text-[var(--tbgm-muted)] font-mono-num">
          Trống: {stats.empty} · Đang lớn: {stats.growing} · Chín sẵn: {stats.ready}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={stats.empty === 0}
            onClick={plantAllEmpty}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/90 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 disabled:opacity-45 text-emerald-900 dark:text-emerald-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Sprout className="w-4 h-4 shrink-0" />
            <span>Gieo hết ({stats.empty})</span>
          </button>
          <button
            type="button"
            disabled={stats.growing === 0}
            onClick={waterAllGrowing}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50/90 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/50 disabled:opacity-45 text-sky-900 dark:text-sky-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Droplets className="w-4 h-4 shrink-0" />
            <span>Tưới nhanh ({stats.growing})</span>
          </button>
          <button
            type="button"
            disabled={stats.ready === 0}
            onClick={() =>
              harvestPlots(
                state.farmPlots.filter((p) => p.cropId && nowMs >= p.readyAt).map((p) => p.id)
              )
            }
            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Thu hoạch tất cả ({stats.ready})</span>
          </button>
        </div>
      </div>

      {/* 6 Interactive Soil Plots */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {state.farmPlots.map((plot) => {
          const cropDef = plot.cropId
            ? FARM_GRIND_CROPS.find((c) => c.id === plot.cropId) || FARM_GRIND_CROPS[0]
            : null;
          const isReady = Boolean(cropDef && nowMs >= plot.readyAt);
          const totalDurationMs = cropDef ? cropDef.growSeconds * 1000 : 1;
          const remainingSec = cropDef ? Math.max(0, Math.ceil((plot.readyAt - nowMs) / 1000)) : 0;
          const progressPct = cropDef
            ? isReady
              ? 100
              : Math.min(99, Math.max(6, Math.round((1 - (plot.readyAt - nowMs) / totalDurationMs) * 100)))
            : 0;

          return (
            <div
              key={plot.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                isReady
                  ? 'border-amber-400 bg-amber-50/85 dark:bg-amber-950/35 shadow-sm'
                  : cropDef
                    ? 'border-emerald-300/80 dark:border-emerald-700/70 bg-emerald-50/55 dark:bg-emerald-950/25'
                    : 'border-dashed border-[var(--tbgm-border)] bg-white/60 dark:bg-black/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-white/90 dark:bg-black/35 border border-[var(--tbgm-border)] flex items-center justify-center text-2xl shrink-0">
                    {!cropDef ? '🟫' : isReady ? cropDef.emoji : '🌱'}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--tbgm-text)] truncate">
                      {cropDef ? cropDef.name : `Ô đất #${plot.id}`}
                    </div>
                    <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                      {!cropDef
                        ? 'Đất trống sẵn sàng'
                        : isReady
                          ? 'Đã chín · Thu ngay!'
                          : `Còn ${remainingSec}s${plot.watered ? ' · Đã tưới' : ''}`}
                    </div>
                  </div>
                </div>
              </div>

              {cropDef && (
                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isReady ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  {isReady && (
                    <div className="flex items-center gap-2.5 text-[11px] font-mono-num font-bold text-[var(--tbgm-text)]">
                      <span className="inline-flex items-center gap-1">
                        <KonpeitoIcon size="xs" />+{Math.round(cropDef.dreamReward * yieldMultiplier)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CandyIcon size="xs" />+{Math.round(cropDef.candyReward * yieldMultiplier)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <StarIcon size="xs" />+{Math.round(cropDef.starReward * yieldMultiplier)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div>
                {!cropDef ? (
                  <button
                    type="button"
                    onClick={() => plantPlot(plot.id)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    Gieo {selectedCrop.emoji} {selectedCrop.name}
                  </button>
                ) : isReady ? (
                  <button
                    type="button"
                    onClick={() => harvestPlots([plot.id])}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
                  >
                    Thu hoạch nhận xu
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={plot.watered}
                    onClick={() => waterPlot(plot.id)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 disabled:opacity-55 text-sky-900 dark:text-sky-100 text-xs font-bold cursor-pointer transition-colors"
                  >
                    {plot.watered ? 'Đang lớn nhanh...' : 'Tưới nước (-65% giờ)'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
