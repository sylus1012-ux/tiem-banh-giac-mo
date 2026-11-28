import React, { lazy, Suspense, useCallback } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import { SWEET_CORNER_LOCATIONS } from '../../data/sweetCornerData';
import { useSweetCornerStore } from './sweetCornerStore';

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
const CozyHugBreathingView = lazy(() =>
  import('./SweetCornerViewsC').then((m) => ({ default: m.CozyHugBreathingView }))
);
const MagicGiftLibraryView = lazy(() =>
  import('./MagicGiftLibraryView').then((m) => ({ default: m.MagicGiftLibraryView }))
);
const OwnerDiaryView = lazy(() =>
  import('./OwnerDiaryView').then((m) => ({ default: m.OwnerDiaryView }))
);

interface SweetCornerFeatureShellProps {
  location: EntertainmentLocation;
  onBack: () => void;
  onSelectLocation: (id: string) => void;
}

const SweetFeatureSkeleton: React.FC = () => (
  <div className="bakery-card rounded-3xl p-8 animate-pulse space-y-4">
    <div className="h-6 w-48 rounded-full bg-rose-100/80 dark:bg-rose-950/40" />
    <div className="h-56 rounded-2xl bg-rose-100/60 dark:bg-rose-950/30" />
  </div>
);

export const SweetCornerFeatureShell: React.FC<SweetCornerFeatureShellProps> = ({
  location,
  onBack,
  onSelectLocation,
}) => {
  const { rewardActivity, isAdmin } = useBakery();
  const { data, updateData } = useSweetCornerStore();

  const handleReward = useCallback(
    (coins: number, exp: number, toastText?: string) => {
      rewardActivity({
        locationId: location.id,
        coins,
        exp,
        toastText,
      });
    },
    [location.id, rewardActivity]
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
      case 'goc-tho-ngay-va-om-ap':
        return <CozyHugBreathingView {...viewProps} />;
      case 'thu-vien-qua-tang-phep-thuat':
        return <MagicGiftLibraryView {...viewProps} />;
      case 'nhat-ky-chu-tiem':
        return <OwnerDiaryView {...viewProps} />;
      default:
        return <FortuneCookieView {...viewProps} />;
    }
  };

  return (
    <div className="space-y-5 pb-20">
      <section
        className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--tbgm-border)]"
        style={{
          background: `linear-gradient(135deg, ${location.accentColor}44 0%, rgba(255,255,255,0.88) 100%)`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/35 text-sm font-semibold text-[var(--tbgm-text)] hover:border-rose-300 hover:text-[var(--tbgm-primary)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Góc Giải Trí
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tbgm-primary)] bg-white/80 dark:bg-black/30 px-3 py-1.5 rounded-xl border border-rose-200/80 whitespace-nowrap shrink-0">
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
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--tbgm-text)] leading-tight">
              {location.name}
            </h1>
            <p className="text-sm text-[var(--tbgm-muted)] leading-relaxed">
              {location.description}
            </p>
          </div>
        </div>

        {(() => {
          const siblingLocations = SWEET_CORNER_LOCATIONS.filter(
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
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-sm'
                          : 'bg-white/80 dark:bg-black/25 text-[var(--tbgm-text)] border-[var(--tbgm-border)] hover:border-rose-300'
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

      <div className="min-h-[420px]">
        <Suspense fallback={<SweetFeatureSkeleton />}>{renderFeatureContent()}</Suspense>
      </div>
    </div>
  );
};
