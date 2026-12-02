import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Clock, RotateCcw, Sparkles } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import { SWEET_CORNER_LOCATIONS } from '../../data/sweetCornerData';
import { FESTIVAL_CORNER_LOCATIONS } from '../../data/seasonalFestivalData';
import { formatMidnightCountdown, useDailyLocationReset } from '../../utils/dailyReset';
import { MagicOvenLoader } from '../../components/MagicOvenLoader';
import { useSweetCornerStore } from './sweetCornerStore';

const HauntedStreetVaultBar = lazy(() =>
  import('../../components/HauntedStreetVaultBar').then((m) => ({
    default: m.HauntedStreetVaultBar,
  }))
);

const FortuneCookieView = lazy(() =>
  import('./SweetCornerViewsA').then((m) => ({ default: m.FortuneCookieView }))
);
const WishStarJarView = lazy(() =>
  import('./SweetCornerViewsA').then((m) => ({ default: m.WishStarJarView }))
);
const ClawMachineView = lazy(() =>
  import('./SweetCornerViewsA').then((m) => ({ default: m.ClawMachineView }))
);
const MusicBoxKalimbaView = lazy(() =>
  import('./SweetCornerViewsA').then((m) => ({ default: m.MusicBoxKalimbaView }))
);
const WaxSealPostOfficeView = lazy(() =>
  import('./SweetCornerViewsA').then((m) => ({ default: m.WaxSealPostOfficeView }))
);

const CakeDesignerView = lazy(() =>
  import('./SweetCornerViewsB').then((m) => ({ default: m.CakeDesignerView }))
);
const LoveCompatibilityView = lazy(() =>
  import('./SweetCornerViewsB').then((m) => ({ default: m.LoveCompatibilityView }))
);
const PopItMochiView = lazy(() =>
  import('./SweetCornerViewsB').then((m) => ({ default: m.PopItMochiView }))
);
const SweetMemoryGameView = lazy(() =>
  import('./SweetCornerViewsB').then((m) => ({ default: m.SweetMemoryGameView }))
);
const SweetDecisionWheelView = lazy(() =>
  import('./SweetCornerViewsB').then((m) => ({ default: m.SweetDecisionWheelView }))
);

const MoodFlowerGardenView = lazy(() =>
  import('./SweetCornerViewsC').then((m) => ({ default: m.MoodFlowerGardenView }))
);
const MeteorCatcherView = lazy(() =>
  import('./SweetCornerViewsC').then((m) => ({ default: m.MeteorCatcherView }))
);
const GachaCapsuleView = lazy(() =>
  import('./SweetCornerViewsC').then((m) => ({ default: m.GachaCapsuleView }))
);
const FloralTeaAtelierView = lazy(() =>
  import('./SweetCornerViewsC').then((m) => ({ default: m.FloralTeaAtelierView }))
);
const GummyCandyFactoryView = lazy(() =>
  import('./SweetCornerViewsC').then((m) => ({ default: m.GummyCandyFactoryView }))
);
const MagicGiftLibraryView = lazy(() =>
  import('./MagicGiftLibraryView').then((m) => ({ default: m.MagicGiftLibraryView }))
);
const OwnerDiaryView = lazy(() =>
  import('./OwnerDiaryView').then((m) => ({ default: m.OwnerDiaryView }))
);
const ChocolateFortune142View = lazy(() =>
  import('./SeasonalFestivalViewsA').then((m) => ({ default: m.ChocolateFortune142View }))
);
const FestivalLanternView = lazy(() =>
  import('./SeasonalFestivalViewsA').then((m) => ({ default: m.FestivalLanternView }))
);
const ChocolateAtelierView = lazy(() =>
  import('./SeasonalFestivalViewsA').then((m) => ({ default: m.ChocolateAtelierView }))
);
const NoelWonderlandView = lazy(() =>
  import('./SeasonalFestivalViewsB').then((m) => ({ default: m.NoelWonderlandView }))
);
const ValentineParadiseView = lazy(() =>
  import('./SeasonalFestivalViewsB').then((m) => ({ default: m.ValentineParadiseView }))
);
const HalloweenSpookyView = lazy(() =>
  import('./SeasonalFestivalViewsB').then((m) => ({ default: m.HalloweenSpookyView }))
);

const CupcakeGiftCardView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.CupcakeGiftCardView }))
);
const GoodnightMusicStationView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.GoodnightMusicStationView }))
);
const PromiseWallStarJarView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.PromiseWallStarJarView }))
);
const LatteArtStudioView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.LatteArtStudioView }))
);
const CroissantOvenView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.CroissantOvenView }))
);
const RolledIceBingsuView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.RolledIceBingsuView }))
);
const MacaronRibbonBoxView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.MacaronRibbonBoxView }))
);
const SpiritCloudSpaView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.SpiritCloudSpaView }))
);
const PastelPhotoboothView = lazy(() =>
  import('./SweetCornerViewsD').then((m) => ({ default: m.PastelPhotoboothView }))
);

const ScentedCandleAtelierView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.ScentedCandleAtelierView }))
);
const PressedFlowerBookmarkView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.PressedFlowerBookmarkView }))
);
const BeadBraceletDiyView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.BeadBraceletDiyView }))
);
const BakeryAsmrStudioView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.BakeryAsmrStudioView }))
);
const SleepySheepObservatoryView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.SleepySheepObservatoryView }))
);
const StrawberryHotAirBalloonView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.StrawberryHotAirBalloonView }))
);
const RainbowCandyTrainView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.RainbowCandyTrainView }))
);
const ChibiColoringGalleryView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.ChibiColoringGalleryView }))
);
const SeasonalDollGachaView = lazy(() =>
  import('./SweetCornerViewsE').then((m) => ({ default: m.SeasonalDollGachaView }))
);

const CrepeFruitStudioView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.CrepeFruitStudioView }))
);
const PastelEmbroideryView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.PastelEmbroideryView }))
);
const CottonCandyPerfumeView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.CottonCandyPerfumeView }))
);
const ShadowPuppetTheaterView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.ShadowPuppetTheaterView }))
);
const DalgonaCarvingView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.DalgonaCarvingView }))
);
const MoonRiverPaperBoatView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.MoonRiverPaperBoatView }))
);
const PastelFlowerBouquetView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.PastelFlowerBouquetView }))
);
const StrawberryMochiStudioView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.StrawberryMochiStudioView }))
);
const SpringVinylPlayerView = lazy(() =>
  import('./SweetCornerViewsF').then((m) => ({ default: m.SpringVinylPlayerView }))
);

const MemoryKeepsakeCabinetView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.MemoryKeepsakeCabinetView }))
);
const ResinKeychainAtelierView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.ResinKeychainAtelierView }))
);
const RainbowPuddingWobbleView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.RainbowPuddingWobbleView }))
);
const ButterflyHairpinBoutiqueView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.ButterflyHairpinBoutiqueView }))
);
const PrincessAfternoonTeaView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.PrincessAfternoonTeaView }))
);
const AnimalCottonCandyView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.AnimalCottonCandyView }))
);
const KawaiiStickerDiaryView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.KawaiiStickerDiaryView }))
);
const CrystalWindChimeView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.CrystalWindChimeView }))
);
const CozyPillowFortView = lazy(() =>
  import('./SweetCornerViewsG').then((m) => ({ default: m.CozyPillowFortView }))
);

interface SweetCornerFeatureShellProps {
  location: EntertainmentLocation;
  onBack: () => void;
  onSelectLocation: (id: string) => void;
}

const SweetFeatureSkeleton: React.FC = () => (
  <div className="py-6">
    <MagicOvenLoader
      variant="compact"
      message="Đang dọn bánh ngọt lên bàn..."
    />
  </div>
);

const MidnightResetCountdown: React.FC = React.memo(() => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <>{formatMidnightCountdown(nowMs)}</>;
});

export const SweetCornerFeatureShell: React.FC<SweetCornerFeatureShellProps> = ({
  location,
  onBack,
  onSelectLocation,
}) => {
  const { rewardActivity, isAdmin, pushToast } = useBakery();
  const { data, updateData } = useSweetCornerStore();
  const dailyReset = useDailyLocationReset(location.id);

  const handleReward = useCallback(
    (coins: number, exp: number, toastText?: string) => {
      if (dailyReset.hasDailyReset) {
        if (dailyReset.remainingToday <= 0) {
          dailyReset.resetNow();
        }
        dailyReset.recordTurnUsed();
      }
      rewardActivity({
        locationId: location.id,
        coins,
        exp,
        toastText,
      });
    },
    [dailyReset, location.id, rewardActivity]
  );

  const viewProps = {
    data,
    updateData,
    onReward: handleReward,
  };

  const renderFeatureContent = () => {
    switch (location.id) {
      case 'banh-quy-may-man':
        return <FortuneCookieView {...viewProps} />;
      case 'lo-thuy-tinh-dieu-uoc':
        return <WishStarJarView {...viewProps} />;
      case 'may-gap-thu-bong':
        return <ClawMachineView {...viewProps} />;
      case 'hop-nhac-ru-ngu':
        return <MusicBoxKalimbaView {...viewProps} />;
      case 'thu-tinh-chim-bo-cau':
        return <WaxSealPostOfficeView {...viewProps} />;
      case 'tiem-banh-macaron-xep-tang':
        return <CakeDesignerView {...viewProps} />;
      case 'xem-boi-tinh-duyen':
        return <LoveCompatibilityView {...viewProps} />;
      case 'bop-bong-bong-xa-stress':
        return <PopItMochiView {...viewProps} />;
      case 'lat-the-banh-ngot':
        return <SweetMemoryGameView {...viewProps} />;
      case 'vong-quay-hom-nay-an-gi':
        return <SweetDecisionWheelView {...viewProps} />;
      case 'vuon-hoa-cam-xuc':
        return <MoodFlowerGardenView {...viewProps} />;
      case 'dem-sao-bang-uoc-nguyen':
        return <MeteorCatcherView {...viewProps} />;
      case 'quay-trung-gacha-keo':
        return <GachaCapsuleView {...viewProps} />;
      case 'pha-tra-hoa-chua-lanh':
        return <FloralTeaAtelierView {...viewProps} />;
      case 'xuong-keo-deo':
        return <GummyCandyFactoryView {...viewProps} />;
      case 'thu-vien-qua-tang-phep-thuat':
        return <MagicGiftLibraryView {...viewProps} />;
      case 'nhat-ky-chu-tiem':
        return <OwnerDiaryView {...viewProps} />;
      case 'boc-que-socola-14-2':
        return <ChocolateFortune142View {...viewProps} />;
      case 'le-hoi-den-long':
        return <FestivalLanternView {...viewProps} />;
      case 'xuong-socola-nghe-thuat':
        return <ChocolateAtelierView {...viewProps} />;
      case 'dem-noel-tuyet-roi':
        return <NoelWonderlandView {...viewProps} />;
      case 'valentine-14-2-lang-man':
        return <ValentineParadiseView {...viewProps} />;
      case 'dem-halloween-ma-quai':
        return <HalloweenSpookyView {...viewProps} />;
      case 'goi-hop-cupcake-thiep-tay':
        return <CupcakeGiftCardView {...viewProps} />;
      case 'tram-hop-nhac-chuc-ngu-ngon':
        return <GoodnightMusicStationView {...viewProps} />;
      case 'buc-tuong-loi-hua-hu-sao':
        return <PromiseWallStarJarView {...viewProps} />;
      case 'quay-pha-latte-art-3d':
        return <LatteArtStudioView {...viewProps} />;
      case 'lo-nuong-croissant-bo-thom':
        return <CroissantOvenView {...viewProps} />;
      case 'quay-kem-cuon-bingsu':
        return <RolledIceBingsuView {...viewProps} />;
      case 'tu-kinh-macaron-ruy-bang':
        return <MacaronRibbonBoxView {...viewProps} />;
      case 'bon-tam-may-bong-spa-linh-thu':
        return <SpiritCloudSpaView {...viewProps} />;
      case 'buong-chup-anh-photobooth':
        return <PastelPhotoboothView {...viewProps} />;
      case 'xuong-lam-nen-thom-pastel':
        return <ScentedCandleAtelierView {...viewProps} />;
      case 'tiem-hoa-ep-bookmark':
        return <PressedFlowerBookmarkView {...viewProps} />;
      case 'tiem-xau-vong-tay-hat-cuom':
        return <BeadBraceletDiyView {...viewProps} />;
      case 'phong-mix-asmr-tiem-banh':
        return <BakeryAsmrStudioView {...viewProps} />;
      case 'dai-thien-van-dem-cuu-00h':
        return <SleepySheepObservatoryView {...viewProps} />;
      case 'khinh-khi-cau-dau-tay':
        return <StrawberryHotAirBalloonView {...viewProps} />;
      case 'tau-luon-cau-vong-keo-ngot':
        return <RainbowCandyTrainView {...viewProps} />;
      case 'goc-to-mau-tranh-chibi':
        return <ChibiColoringGalleryView {...viewProps} />;
      case 'may-gacha-bup-be-bon-mua':
        return <SeasonalDollGachaView {...viewProps} />;
      case 'tiem-banh-kep-crepe':
        return <CrepeFruitStudioView {...viewProps} />;
      case 'xuong-theu-khan-tay-pastel':
        return <PastelEmbroideryView {...viewProps} />;
      case 'tiem-nuoc-hoa-keo-bong':
        return <CottonCandyPerfumeView {...viewProps} />;
      case 'rap-roi-bong-tho-meo':
        return <ShadowPuppetTheaterView {...viewProps} />;
      case 'quay-keo-duong-dalgona':
        return <DalgonaCarvingView {...viewProps} />;
      case 'goc-gap-thuyen-giay-tha-suoi':
        return <MoonRiverPaperBoatView {...viewProps} />;
      case 'tiem-bo-hoa-tuoi-ruy-bang':
        return <PastelFlowerBouquetView {...viewProps} />;
      case 'quay-lam-mochi-kem-dau':
        return <StrawberryMochiStudioView {...viewProps} />;
      case 'may-hat-dia-than-tinh-ca':
        return <SpringVinylPlayerView {...viewProps} />;
      case 'tu-ky-vat-hai-nguoi':
        return <MemoryKeepsakeCabinetView {...viewProps} />;
      case 'xuong-lam-moc-khoa-resin':
        return <ResinKeychainAtelierView {...viewProps} />;
      case 'quan-pudding-thach-cau-vong':
        return <RainbowPuddingWobbleView {...viewProps} />;
      case 'cua-hang-kep-toc-no-buom':
        return <ButterflyHairpinBoutiqueView {...viewProps} />;
      case 'ban-tiec-tra-chieu-cong-chua':
        return <PrincessAfternoonTeaView {...viewProps} />;
      case 'may-lam-keo-bong-gon-hinh-thu':
        return <AnimalCottonCandyView {...viewProps} />;
      case 'so-tay-sticker-kawaii':
        return <KawaiiStickerDiaryView {...viewProps} />;
      case 'dai-chuong-gio-pha-le':
        return <CrystalWindChimeView {...viewProps} />;
      case 'lau-dai-goi-om-chan-bong':
        return <CozyPillowFortView {...viewProps} />;
      default:
        return <FortuneCookieView {...viewProps} />;
    }
  };

  const isHalloweenSpooky = location.id === 'dem-halloween-ma-quai';
  const isSweetDiary = location.id === 'nhat-ky-chu-tiem';

  return (
    <div className={`space-y-5 pb-20 ${isSweetDiary ? 'tbgm-sweet-diary-scope' : ''}`}>
      <section
        className={`rounded-3xl p-5 sm:p-6 space-y-4 border-2 ${
          isHalloweenSpooky
            ? 'tbgm-halloween-overlay-bg border-orange-400/80 shadow-xl'
            : isSweetDiary
              ? 'tbgm-sweet-diary-card border-purple-300/85 shadow-lg'
              : 'bakery-card border-[var(--tbgm-border)]'
        }`}
        style={
          isHalloweenSpooky || isSweetDiary
            ? undefined
            : {
                background: `linear-gradient(135deg, ${location.accentColor}44 0%, rgba(255,255,255,0.88) 100%)`,
              }
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isHalloweenSpooky
                ? 'border-orange-400/70 bg-white/85 text-black tbgm-permanent-black hover:bg-white'
                : isSweetDiary
                  ? 'border-purple-300/80 bg-white/88 text-black tbgm-permanent-black hover:bg-white'
                  : 'border-[var(--tbgm-border)] bg-white/90 text-[var(--tbgm-text)] hover:border-rose-300 hover:text-[var(--tbgm-primary)]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Góc Giải Trí
          </button>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border whitespace-nowrap shrink-0 ${
              isHalloweenSpooky
                ? 'text-black tbgm-permanent-black bg-white/85 border-orange-400/70'
                : isSweetDiary
                  ? 'text-black tbgm-permanent-black bg-white/88 border-purple-300/80'
                  : 'text-[var(--tbgm-primary)] bg-white/80 border-rose-200/80'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {location.district}
          </span>
        </div>

        <div className="flex items-start gap-3.5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm shrink-0 border border-white/80"
            style={{ backgroundColor: location.accentColor }}
          >
            {location.emoji}
          </div>
          <div className={`min-w-0 space-y-1 ${isHalloweenSpooky || isSweetDiary ? 'tbgm-img-text-black text-black' : ''}`}>
            <h1
              className={`text-xl sm:text-2xl font-bold leading-tight ${
                isHalloweenSpooky || isSweetDiary ? 'text-black' : 'text-[var(--tbgm-text)]'
              }`}
            >
              {location.name}
            </h1>
            <p
              className={`text-sm leading-relaxed ${
                isHalloweenSpooky || isSweetDiary ? 'text-black font-semibold' : 'text-[var(--tbgm-muted)]'
              }`}
            >
              {location.description}
            </p>
            <div className="pt-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold bg-amber-100/95 text-amber-950 border border-amber-300/90">
                ⚡ Cày Level: +350 ~ +400 EXP / lượt hoạt động
              </span>
              <button
                type="button"
                onClick={() =>
                  handleReward(
                    420,
                    location.baseExp,
                    `⚡ Cày EXP nhanh tại ${location.emoji} ${location.name}!`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bakery-btn-primary shadow-xs cursor-pointer hover:scale-[1.02] transition-all"
              >
                <Sparkles className="w-3 h-3" />
                <span>⚡ Cày EXP Nhanh (+350~400 EXP)</span>
              </button>
            </div>
          </div>
        </div>

        {dailyReset.hasDailyReset && (
          <div className="pt-2.5 border-t border-[var(--tbgm-border)]/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--tbgm-text)]">
              <Clock className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
              <span>
                Lượt thưởng hôm nay:{' '}
                <strong className="font-mono-num text-[var(--tbgm-primary)]">
                  {dailyReset.usedToday}/{dailyReset.dailyLimit}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[var(--tbgm-muted)]">
                Reset lúc 00:00 · còn{' '}
                <strong className="font-mono-num text-[var(--tbgm-text)]">
                  <MidnightResetCountdown />
                </strong>
              </span>
              {isAdmin && dailyReset.usedToday > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    dailyReset.resetNow();
                    pushToast(`Chủ Tiệm đã làm mới lượt tại ${location.name}! ✨`, 'sparkle');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/85 hover:border-rose-400 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset ngay
                </button>
              )}
            </div>
          </div>
        )}

        {(() => {
          const siblingLocations = [...SWEET_CORNER_LOCATIONS, ...FESTIVAL_CORNER_LOCATIONS].filter(
            (item) =>
              item.district === location.district &&
              (isAdmin || item.id !== 'nhat-ky-chu-tiem')
          );
          if (siblingLocations.length <= 1) return null;
          return (
            <div className="pt-1 border-t border-[var(--tbgm-border)]/70">
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                {siblingLocations.map((item, idx) => {
                  const active = item.id === location.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectLocation(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                        active
                          ? isHalloweenSpooky
                            ? 'bg-orange-600 text-white border-orange-300 shadow-sm'
                            : 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-sm'
                          : isHalloweenSpooky
                            ? 'bg-white/85 text-black tbgm-permanent-black border-orange-400/60 hover:bg-white'
                            : 'bg-white/80 text-[var(--tbgm-text)] border-[var(--tbgm-border)] hover:border-rose-300'
                      }`}
                    >
                      <span>{item.emoji}</span>
                      <span>
                        {idx + 1}. {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>

      {isHalloweenSpooky && (
        <Suspense fallback={null}>
          <HauntedStreetVaultBar />
        </Suspense>
      )}

      <div className="min-h-[420px]">
        <Suspense fallback={<SweetFeatureSkeleton />}>{renderFeatureContent()}</Suspense>
      </div>
    </div>
  );
};
