import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CupSoda,
  Dices,
  Flame,
  FlaskConical,
  NotebookPen,
  Palette,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type {
  CustomFloatingTopping,
  CustomMilkTeaDesign,
  CustomMilkTeaEntry,
  InventoryItem,
} from '../../types';
import {
  BOTTOM_TOPPING_OPTIONS,
  CREAM_TOP_OPTIONS,
  CUP_PATTERN_OPTIONS,
  CUP_SHAPE_OPTIONS,
  CUP_STICKER_OPTIONS,
  customMilkTeaToDataUrl,
  DEFAULT_CUSTOM_DESIGN,
  FLOATING_TOPPING_OPTIONS,
  LID_CHARM_OPTIONS,
  POUR_STYLE_OPTIONS,
  RESEARCH_PRESETS,
  RIM_COLOR_OPTIONS,
  SPARKLE_EFFECT_OPTIONS,
  STRAW_COLOR_OPTIONS,
  STRAW_STYLE_OPTIONS,
  summarizeDesignSpecs,
  TEA_COLOR_PRESETS,
} from '../../utils/customMilkTeaSvg';
import { bakeryAudio } from '../../utils/helpers';

export type CraftStepId =
  | 'research'
  | 'recipe'
  | 'cup-design'
  | 'brew-tea'
  | 'toppings'
  | 'decorate-cup';

export interface CraftStepMeta {
  id: CraftStepId;
  stepNumber: number;
  label: string;
  shortLabel: string;
  shortDesc: string;
  craftItemId: string;
  craftItemName: string;
  craftItemEmoji: string;
  craftItemDesc: string;
  actionButtonLabel: string;
}

export const MILK_TEA_CRAFT_STEPS: CraftStepMeta[] = [
  {
    id: 'research',
    stepNumber: 1,
    label: 'Nghiên cứu công thức',
    shortLabel: 'Nghiên cứu',
    shortDesc: 'Chọn cảm hứng hương vị, tạo Bản Nghiên Cứu Hương Vị thật lưu vào Túi Đồ.',
    craftItemId: 'craft-boba-research-note',
    craftItemName: 'Bản Nghiên Cứu Hương Vị Trà Sữa',
    craftItemEmoji: '🔬',
    craftItemDesc: 'Ghi chép kết hợp hương hoa, sữa mây và sắc vị đặc trưng.',
    actionButtonLabel: 'Tạo Bản Nghiên Cứu',
  },
  {
    id: 'recipe',
    stepNumber: 2,
    label: 'Tạo công thức',
    shortLabel: 'Tạo công thức',
    shortDesc: 'Đặt tên ly trà sữa mới, chỉnh cốt trà, độ ngọt, dung tích & câu chuyện riêng.',
    craftItemId: 'craft-boba-recipe-card',
    craftItemName: 'Thẻ Công Thức Trà Sữa Độc Quyền',
    craftItemEmoji: '📜',
    craftItemDesc: 'Công thức chuẩn tỷ lệ cốt trà, độ ngọt và bánh ăn kèm.',
    actionButtonLabel: 'Tạo Thẻ Công Thức',
  },
  {
    id: 'cup-design',
    stepNumber: 3,
    label: 'Thiết kế ly đựng trà',
    shortLabel: 'Thiết kế ly',
    shortDesc: 'Tự chọn dáng ly (nắp cầu, tai mèo, bình gấu, pha lê...), màu viền, họa tiết & ống hút.',
    craftItemId: 'craft-boba-custom-cup',
    craftItemName: 'Mẫu Ly Đựng Trà Tự Thiết Kế',
    craftItemEmoji: '🎨',
    craftItemDesc: 'Chiếc ly trong suốt chế tác riêng theo kiểu dáng và màu viền đã chọn.',
    actionButtonLabel: 'Chế Tạo Ly Đựng Trà',
  },
  {
    id: 'brew-tea',
    stepNumber: 4,
    label: 'Nấu trà',
    shortLabel: 'Nấu trà',
    shortDesc: 'Pha màu nước trà hai tầng, chọn kiểu rót vân đường đen / sữa mây xoáy & ủ cốt trà.',
    craftItemId: 'craft-boba-brewed-base',
    craftItemName: 'Cốt Trà Ủ Thủ Công Thơm Ngon',
    craftItemEmoji: '🫖',
    craftItemDesc: 'Mẻ cốt trà tươi vừa nấu xong với sắc màu chuyển tầng mượt mà.',
    actionButtonLabel: 'Nấu & Rót Cốt Trà',
  },
  {
    id: 'toppings',
    stepNumber: 5,
    label: 'Trang trí topping',
    shortLabel: 'Topping',
    shortDesc: 'Chọn trân châu đáy ly, lớp kem phủ mặt và tối đa 3 topping trôi nổi trong ly.',
    craftItemId: 'craft-boba-topping-tray',
    craftItemName: 'Khay Topping Thủ Công Tự Chọn',
    craftItemEmoji: '🍡',
    craftItemDesc: 'Khay trân châu, thạch, kem cheese và hoa quả tươi tự phối.',
    actionButtonLabel: 'Tạo Khay Topping',
  },
  {
    id: 'decorate-cup',
    stepNumber: 6,
    label: 'Trang trí ly trà',
    shortLabel: 'Trang trí ly',
    shortDesc: 'Gắn charm nắp ly, dán sticker dễ thương, hiệu ứng lấp lánh & hoàn tất thêm vào thực đơn.',
    craftItemId: 'craft-boba-decor-kit',
    craftItemName: 'Bộ Charm Trang Trí Ly Trà',
    craftItemEmoji: '🎀',
    craftItemDesc: 'Phụ kiện nơ, vương miện, sticker và bụi sao hoàn thiện ly trà.',
    actionButtonLabel: 'Tạo Bộ Trang Trí Ly',
  },
];

interface MilkTeaCreatorStudioProps {
  open: boolean;
  initialStep: CraftStepId;
  initialMode?: 'design' | 'manage';
  locationId: string;
  nextDrinkNumber: number;
  dailyRemaining?: number;
  dailyLimit?: number;
  onConsumeDailyTurn?: () => void;
  onClose: () => void;
  onDrinkPublished: (entry: CustomMilkTeaEntry, logLine: string) => void;
  onDrinkDeleted?: (drinkId: string, drinkName: string) => void;
  onStepCrafted?: (step: CraftStepMeta, logLine: string) => void;
}

const SWEETNESS_OPTIONS = [
  '30% Đường (Thanh nhẹ)',
  '50% Đường (Vừa vặn)',
  '70% Đường (Ngọt dịu)',
  '100% Đường (Ngọt đậm)',
];
const VOLUME_OPTIONS = ['500ml (Size M)', '650ml (Size L)', '700ml (Size XL)'];
const TEMP_OPTIONS = [
  'Đá vừa mát lạnh',
  'Ít đá thanh dịu',
  'Đá xay bông tuyết',
  'Ấm nóng dịu nhẹ',
];
const RARITY_OPTIONS: InventoryItem['rarity'][] = ['Hiếm', 'Sử Thi', 'Huyền Thoại'];

export const MilkTeaCreatorStudio: React.FC<MilkTeaCreatorStudioProps> = ({
  open,
  initialStep,
  initialMode = 'design',
  locationId,
  nextDrinkNumber,
  dailyRemaining,
  dailyLimit,
  onConsumeDailyTurn,
  onClose,
  onDrinkPublished,
  onDrinkDeleted,
  onStepCrafted,
}) => {
  const { entertainment, settings, rewardActivity, updateEntertainment, pushToast } = useBakery();

  const [studioMode, setStudioMode] = useState<'design' | 'manage'>(initialMode);
  const [activeStep, setActiveStep] = useState<CraftStepId>(initialStep);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<CraftStepId, boolean>>({
    research: false,
    recipe: false,
    'cup-design': false,
    'brew-tea': false,
    toppings: false,
    'decorate-cup': false,
  });

  // Draft recipe fields
  const [name, setName] = useState(RESEARCH_PRESETS[0].suggestedTitle);
  const [subtitle, setSubtitle] = useState(RESEARCH_PRESETS[0].subtitle);
  const [teaBase, setTeaBase] = useState(RESEARCH_PRESETS[0].teaBase);
  const [flavorProfile, setFlavorProfile] = useState(RESEARCH_PRESETS[0].flavorProfile);
  const [sweetness, setSweetness] = useState(SWEETNESS_OPTIONS[1]);
  const [volume, setVolume] = useState(VOLUME_OPTIONS[1]);
  const [temperature, setTemperature] = useState(TEMP_OPTIONS[0]);
  const [pairingTip, setPairingTip] = useState(RESEARCH_PRESETS[0].pairingTip);
  const [story, setStory] = useState(RESEARCH_PRESETS[0].story);
  const [rarity, setRarity] = useState<InventoryItem['rarity']>(RESEARCH_PRESETS[0].rarity);
  const [creatorName, setCreatorName] = useState(
    settings.profile?.displayName?.trim() || 'Chủ Tiệm & Khách Quý'
  );

  // Live visual cup design state
  const [design, setDesign] = useState<CustomMilkTeaDesign>(() => ({
    ...DEFAULT_CUSTOM_DESIGN,
    floatingToppings: [...DEFAULT_CUSTOM_DESIGN.floatingToppings],
  }));

  React.useEffect(() => {
    if (open) {
      setActiveStep(initialStep);
      setStudioMode(initialMode);
      setConfirmDeleteId(null);
    }
  }, [open, initialStep, initialMode]);

  const previewUrl = useMemo(() => customMilkTeaToDataUrl(design, 'live-preview'), [design]);
  const designSpecs = useMemo(() => summarizeDesignSpecs(design), [design]);

  const savedCustomDrinks = useMemo(
    () =>
      [...(entertainment.customMilkTeas || [])].sort(
        (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
      ),
    [entertainment.customMilkTeas]
  );

  const completedCount = useMemo(
    () => Object.values(completedSteps).filter(Boolean).length,
    [completedSteps]
  );

  if (!open) return null;

  const activeStepIndex = MILK_TEA_CRAFT_STEPS.findIndex((s) => s.id === activeStep);
  const currentStepMeta = MILK_TEA_CRAFT_STEPS[activeStepIndex] || MILK_TEA_CRAFT_STEPS[0];

  const updateDesign = <K extends keyof CustomMilkTeaDesign>(
    key: K,
    value: CustomMilkTeaDesign[K]
  ) => {
    setDesign((prev) => ({ ...prev, [key]: value }));
  };

  const toggleFloatingTopping = (ft: CustomFloatingTopping) => {
    setDesign((prev) => {
      const exists = prev.floatingToppings.includes(ft);
      if (exists) {
        return {
          ...prev,
          floatingToppings: prev.floatingToppings.filter((item) => item !== ft),
        };
      }
      if (prev.floatingToppings.length >= 3) {
        return {
          ...prev,
          floatingToppings: [...prev.floatingToppings.slice(1), ft],
        };
      }
      return {
        ...prev,
        floatingToppings: [...prev.floatingToppings, ft],
      };
    });
  };

  const applyResearchPreset = (presetIndex: number) => {
    const p = RESEARCH_PRESETS[presetIndex];
    if (!p) return;
    setName(p.suggestedTitle);
    setSubtitle(p.subtitle);
    setTeaBase(p.teaBase);
    setFlavorProfile(p.flavorProfile);
    setPairingTip(p.pairingTip);
    setStory(p.story);
    setRarity(p.rarity);
    setDesign({
      ...p.design,
      floatingToppings: [...p.design.floatingToppings],
    });
    bakeryAudio.playChime(784);
  };

  const handleRandomizeDesign = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const teaPal = pick(TEA_COLOR_PRESETS);
    const floats: CustomFloatingTopping[] = [];
    const floatPool = [...FLOATING_TOPPING_OPTIONS];
    for (let i = 0; i < 2; i += 1) {
      const idx = Math.floor(Math.random() * floatPool.length);
      floats.push(floatPool[idx].id);
      floatPool.splice(idx, 1);
    }

    setDesign({
      cupShape: pick(CUP_SHAPE_OPTIONS).id,
      rimColor: pick(RIM_COLOR_OPTIONS).hex,
      pattern: pick(CUP_PATTERN_OPTIONS).id,
      strawStyle: pick(STRAW_STYLE_OPTIONS).id,
      strawColor: pick(STRAW_COLOR_OPTIONS).hex,
      liquidTopColor: teaPal.top,
      liquidBottomColor: teaPal.bottom,
      pourStyle: pick(POUR_STYLE_OPTIONS).id,
      bottomTopping: pick(BOTTOM_TOPPING_OPTIONS.filter((o) => o.id !== 'none')).id,
      creamTop: pick(CREAM_TOP_OPTIONS).id,
      floatingToppings: floats,
      lidCharm: pick(LID_CHARM_OPTIONS).id,
      cupSticker: pick(CUP_STICKER_OPTIONS).id,
      sparkleEffect: pick(SPARKLE_EFFECT_OPTIONS).id,
    });
    setTeaBase(teaPal.teaBase);
    bakeryAudio.playChime(880);
  };

  const handleCraftStepItem = (step: CraftStepMeta) => {
    if (dailyRemaining !== undefined && dailyRemaining <= 0) {
      pushToast(
        `🌙 Hôm nay bạn đã hoàn thành đủ ${dailyLimit ?? 10}/${dailyLimit ?? 10} lượt tại Tiệm Trà Sữa Ánh Trăng! Lượt mới sẽ tự động reset lúc 00:00.`,
        'info'
      );
      return;
    }
    bakeryAudio.playChime(920);
    onConsumeDailyTurn?.();
    const res = rewardActivity({
      locationId,
      coins: 420,
      exp: 26,
      item: {
        id: step.craftItemId,
        name: step.craftItemName,
        emoji: step.craftItemEmoji,
        category: 'ingredient',
        rarity: 'Hiếm',
        description: `${step.craftItemDesc} (Cho mẫu: ${name.trim() || 'Trà Sữa Tự Thiết Kế'})`,
      },
      toastText: `Hoàn tất "${step.label}"! Đã tạo thật ${step.craftItemEmoji} ${step.craftItemName} lưu vào Túi Đồ!`,
    });

    setCompletedSteps((prev) => ({ ...prev, [step.id]: true }));

    const timeStr = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const logLine = `${timeStr} · Hoàn thành "${step.label}" → tạo thật ${step.craftItemName} (+${res.dreamTotal} Dream 🍬, +${res.candyTotal} Candy & +${res.starTotal} Star)`;
    onStepCrafted?.(step, logLine);

    const idx = MILK_TEA_CRAFT_STEPS.findIndex((s) => s.id === step.id);
    if (idx >= 0 && idx < MILK_TEA_CRAFT_STEPS.length - 1) {
      setActiveStep(MILK_TEA_CRAFT_STEPS[idx + 1].id);
    }
  };

  const handleDeleteSavedDrink = (entry: CustomMilkTeaEntry) => {
    updateEntertainment((prev) => ({
      ...prev,
      customMilkTeas: (prev.customMilkTeas || []).filter((c) => c.id !== entry.id),
      inventory: (prev.inventory || []).filter((it) => it.id !== entry.id),
    }));
    setConfirmDeleteId(null);
    onDrinkDeleted?.(entry.id, entry.name);
    pushToast(`Đã xóa vĩnh viễn ly "${entry.name}" khỏi thực đơn tiệm.`, 'info');
  };

  const handlePublishDrink = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      pushToast('Vui lòng đặt tên cho ly trà sữa mới trước khi hoàn tất nhé!', 'error');
      setStudioMode('design');
      setActiveStep('recipe');
      return;
    }

    const drinkId = `custom-boba-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const specs = summarizeDesignSpecs(design);
    const caloriesNum =
      260 +
      (design.bottomTopping !== 'none' ? 55 : 0) +
      (design.creamTop !== 'none' ? 65 : 0) +
      design.floatingToppings.length * 18;

    const newEntry: CustomMilkTeaEntry = {
      id: drinkId,
      number: nextDrinkNumber,
      name: cleanName,
      subtitle: subtitle.trim() || `Custom Signature · ${specs.cupShapeLabel}`,
      teaBase: teaBase.trim() || 'Trà Sữa Sáng Tạo Thủ Công',
      flavorProfile:
        flavorProfile.trim() ||
        `${specs.pourLabel}, phối cùng ${specs.toppingsList.slice(0, 2).join(' & ')}`,
      toppings: specs.toppingsList,
      sweetness,
      volume,
      calories: `~${caloriesNum} kcal`,
      temperature,
      strawStyle: `${specs.strawLabel} · ${specs.cupShapeLabel}`,
      pairingTip: pairingTip.trim() || 'Bánh Macaron Kem Bơ & Bánh Quy Bơ Sữa',
      story:
        story.trim() ||
        `Ly trà sữa tự thiết kế dáng ${specs.cupShapeLabel} với kiểu rót ${specs.pourLabel}, được sáng tạo riêng tại Tiệm Trà Sữa Ánh Trăng.`,
      rarity,
      accentTint: design.liquidTopColor || '#fbcfe8',
      creatorName: creatorName.trim() || 'Chủ Tiệm & Khách Quý',
      createdAt: Date.now(),
      design: {
        ...design,
        floatingToppings: [...design.floatingToppings],
      },
    };

    updateEntertainment((prev) => ({
      ...prev,
      customMilkTeas: [...(prev.customMilkTeas || []), newEntry],
    }));

    bakeryAudio.playChime(1174.66);
    const timeStr = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (dailyRemaining !== undefined && dailyRemaining <= 0) {
      pushToast(
        `Đã lưu "${newEntry.name}" (#${String(newEntry.number).padStart(2, '0')}) vào thực đơn! (Đã hết ${dailyLimit ?? 10}/${dailyLimit ?? 10} lượt nhận thưởng hôm nay — reset lúc 00:00)`,
        'info'
      );
      const logLine = `${timeStr} · Sáng tạo & bổ sung vĩnh viễn "${newEntry.name}" (#${String(newEntry.number).padStart(2, '0')}) vào thực đơn!`;
      onDrinkPublished(newEntry, logLine);
      onClose();
      return;
    }

    onConsumeDailyTurn?.();
    const res = rewardActivity({
      locationId,
      coins: 500,
      exp: 40,
      item: {
        id: newEntry.id,
        name: newEntry.name,
        emoji: '🧋',
        category: 'item',
        rarity: newEntry.rarity,
        description: `${newEntry.teaBase} · Tự thiết kế bởi ${newEntry.creatorName}`,
      },
      toastText: `Đã hoàn thành "${newEntry.name}" (#${String(newEntry.number).padStart(2, '0')}) — tự động thêm vĩnh viễn vào thực đơn Tiệm Trà Sữa!`,
    });

    const logLine = `${timeStr} · Sáng tạo & bổ sung vĩnh viễn "${newEntry.name}" (#${String(newEntry.number).padStart(2, '0')}) vào thực đơn! (+${res.dreamTotal} Dream 🍬, +${res.candyTotal} Candy & +${res.starTotal} Star)`;

    onDrinkPublished(newEntry, logLine);
    onClose();
  };

  const getStepIcon = (id: CraftStepId) => {
    switch (id) {
      case 'research':
        return <FlaskConical className="w-4 h-4 shrink-0" />;
      case 'recipe':
        return <NotebookPen className="w-4 h-4 shrink-0" />;
      case 'cup-design':
        return <Palette className="w-4 h-4 shrink-0" />;
      case 'brew-tea':
        return <Flame className="w-4 h-4 shrink-0" />;
      case 'toppings':
        return <Sparkles className="w-4 h-4 shrink-0" />;
      case 'decorate-cup':
        return <Wand2 className="w-4 h-4 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-xs"
      onClick={onClose}
    >
      {/* Clean Solid High-Contrast Modal Frame: Fixed Header + Independent Scrollable Body + Fixed Footer */}
      <div
        className="w-full max-w-5xl h-[92vh] max-h-[92vh] rounded-3xl bg-white dark:bg-zinc-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* FIXED HEADER (shrink-0, never squishes) */}
        <header className="shrink-0 px-4 sm:px-6 py-3.5 bg-white dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-mono-num font-bold text-rose-600 dark:text-rose-400">
                Xưởng Sáng Tạo Trà Sữa · Mẫu #{String(nextDrinkNumber).padStart(2, '0')} · {completedCount}/6 bước
              </div>
              <h2 className="font-display font-bold text-base sm:text-xl text-slate-900 dark:text-white leading-snug mt-0.5">
                Tự Thiết Kế &amp; Quản Lý Ly Trà Sữa
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {studioMode === 'design' && (
                <button
                  type="button"
                  onClick={handleRandomizeDesign}
                  className="h-10 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-rose-400 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  title="Phối ngẫu nhiên dáng ly, màu trà, topping và trang trí"
                >
                  <Dices className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span className="hidden sm:inline">Ngẫu nhiên</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng xưởng sáng tạo"
                className="w-10 h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 hover:border-rose-400 flex items-center justify-center text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Clear 2-Tab Mode Switcher: Design New Cup vs Manage/Delete Designed Cups */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setStudioMode('design')}
              className={`h-10 px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                studioMode === 'design'
                  ? 'bakery-btn-primary shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>Thiết kế ly mới</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('manage')}
              className={`h-10 px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                studioMode === 'manage'
                  ? 'bakery-btn-primary shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Quản lý &amp; Xóa ly ({savedCustomDrinks.length})</span>
            </button>
          </div>
        </header>

        {/* SCROLLABLE BODY (flex-1 min-h-0 overflow-y-auto, zero clipped controls!) */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50/70 dark:bg-zinc-950 p-4 sm:p-6">
          {studioMode === 'manage' ? (
            /* MANAGE & DELETE SAVED CUSTOM CUPS VIEW */
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                    Danh sách ly trà sữa đã thiết kế ({savedCustomDrinks.length})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    Chọn <strong>Xóa ly</strong> nếu bạn muốn gỡ bỏ vĩnh viễn mẫu trà sữa tự thiết kế khỏi thực đơn tiệm và túi đồ.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStudioMode('design')}
                  className="h-10 px-4 rounded-xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 shrink-0" />
                  <span>Thiết kế ly mới</span>
                </button>
              </div>

              {savedCustomDrinks.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-10 text-center space-y-2">
                  <p className="font-display font-bold text-base text-slate-900 dark:text-white">
                    Chưa có ly trà sữa tự thiết kế nào
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    Hãy chuyển sang mục Thiết kế ly mới để tạo mẫu đầu tiên nhé!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedCustomDrinks.map((entry) => {
                    const cupThumb = customMilkTeaToDataUrl(entry.design, `mgr-${entry.id}`);
                    const isConfirming = confirmDeleteId === entry.id;
                    return (
                      <div
                        key={entry.id}
                        className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-3.5 flex items-center gap-3.5"
                      >
                        <div
                          className="w-16 h-20 rounded-xl flex items-center justify-center p-1 shrink-0 border border-slate-200/70 dark:border-zinc-800"
                          style={{
                            background: `radial-gradient(circle at 50% 50%, ${entry.accentTint || '#fbcfe8'}66 0%, transparent 72%)`,
                          }}
                        >
                          <img
                            src={cupThumb}
                            alt={entry.name}
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-[11px] font-mono-num font-bold text-rose-600 dark:text-rose-400">
                            #{String(entry.number).padStart(2, '0')} · {entry.rarity}
                          </div>
                          <div className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                            {entry.name}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                            Tác giả: {entry.creatorName || 'Chủ Tiệm'}
                          </div>
                          {entry.sweetEffect && (
                            <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-300 truncate">
                              {entry.sweetEffect.emoji} {entry.sweetEffect.name}
                            </div>
                          )}

                          <div className="pt-1.5 flex items-center gap-2">
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSavedDrink(entry)}
                                  className="h-9 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Xác nhận xóa</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="h-9 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
                                >
                                  Hủy
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(entry.id)}
                                className="h-9 px-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Xóa ly này</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* DESIGN NEW CUP VIEW — ULTRA-CLEAN & LEGIBLE ON MOBILE & DESKTOP */
            <div className="space-y-5">
              {/* Zero-Scrollbar 6-Step Selector Grid (2 cols mobile, 3 cols tablet, 6 cols desktop) */}
              <nav aria-label="Các bước thiết kế trà sữa">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {MILK_TEA_CRAFT_STEPS.map((step) => {
                    const active = activeStep === step.id;
                    const done = completedSteps[step.id];
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setActiveStep(step.id)}
                        className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                          active
                            ? 'bakery-btn-primary border-transparent shadow-xs'
                            : done
                              ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                              : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-slate-200 hover:border-rose-400'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-mono-num font-bold flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-white/25 text-white'
                              : done
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {done ? <Check className="w-3.5 h-3.5" /> : step.stepNumber}
                        </span>
                        <span className="text-xs font-bold leading-tight truncate">
                          {step.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* Main 2-Column Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LIVE PREVIEW PANEL (Compact horizontal on mobile, full sticky showcase on desktop) */}
                <div className="lg:col-span-5 lg:sticky lg:top-0">
                  <div
                    className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex flex-row lg:flex-col items-center gap-4"
                    style={{
                      backgroundImage: `radial-gradient(circle at 50% 42%, ${design.liquidTopColor}38 0%, transparent 72%)`,
                    }}
                  >
                    <div className="w-28 h-32 sm:w-36 sm:h-40 lg:w-full lg:h-auto lg:aspect-[4/4.4] lg:max-w-[250px] shrink-0 flex items-center justify-center">
                      <img
                        src={previewUrl}
                        alt={name || 'Xem trước ly trà sữa tự thiết kế'}
                        className="w-full h-full object-contain drop-shadow-md"
                      />
                    </div>

                    <div className="flex-1 min-w-0 lg:w-full lg:text-center space-y-1.5">
                      <div className="text-[11px] font-mono-num font-bold text-rose-600 dark:text-rose-400">
                        #{String(nextDrinkNumber).padStart(2, '0')} · {rarity} · Tự Thiết Kế
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base lg:text-lg text-slate-900 dark:text-white leading-snug line-clamp-2">
                        {name.trim() || 'Chưa đặt tên ly trà sữa'}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {teaBase}
                      </p>

                      <div className="pt-2 border-t border-slate-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 text-left">
                        <div className="truncate">
                          <strong className="text-slate-900 dark:text-slate-100">Dáng ly:</strong>{' '}
                          {designSpecs.cupShapeLabel}
                        </div>
                        <div className="truncate">
                          <strong className="text-slate-900 dark:text-slate-100">Kiểu rót:</strong>{' '}
                          {designSpecs.pourLabel}
                        </div>
                        <div className="sm:col-span-2 truncate">
                          <strong className="text-slate-900 dark:text-slate-100">Topping:</strong>{' '}
                          {designSpecs.toppingsList.join(', ')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ACTIVE STEP WORKBENCH (Clean solid cards, high contrast typography, spacious touch targets) */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Step Banner + Craft Step Item Button */}
                  <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-mono-num font-bold text-rose-600 dark:text-rose-400">
                        Bước {currentStepMeta.stepNumber} / 6 · Tạo vật phẩm: {currentStepMeta.craftItemEmoji}{' '}
                        {currentStepMeta.craftItemName}
                      </div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                        {currentStepMeta.label}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {currentStepMeta.shortDesc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCraftStepItem(currentStepMeta)}
                      className={`h-11 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                        completedSteps[currentStepMeta.id]
                          ? 'border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                          : 'bakery-btn-primary'
                      }`}
                    >
                      {completedSteps[currentStepMeta.id] ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        getStepIcon(currentStepMeta.id)
                      )}
                      <span>
                        {completedSteps[currentStepMeta.id]
                          ? 'Đã tạo (Tạo lại)'
                          : currentStepMeta.actionButtonLabel}
                      </span>
                    </button>
                  </div>

                  {/* Step Content Panel */}
                  <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 sm:p-5 space-y-5">
                    {/* STEP 1: Nghiên cứu công thức */}
                    {activeStep === 'research' && (
                      <div className="space-y-4">
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            Chọn mẫu cảm hứng gợi ý (tự phối sẵn màu trà, dáng ly &amp; topping)
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {RESEARCH_PRESETS.map((preset, idx) => (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => applyResearchPreset(idx)}
                                className="p-3.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 hover:border-rose-400 text-left transition-colors cursor-pointer flex items-start gap-3"
                              >
                                <div
                                  className="w-11 h-11 rounded-xl shrink-0 border border-black/10"
                                  style={{
                                    background: `linear-gradient(135deg, ${preset.design.liquidTopColor}, ${preset.design.liquidBottomColor})`,
                                  }}
                                />
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                                    {preset.name}
                                  </div>
                                  <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                                    {preset.flavorProfile}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                            Hương vị đặc trưng sau nghiên cứu
                          </label>
                          <textarea
                            value={flavorProfile}
                            onChange={(e) => setFlavorProfile(e.target.value)}
                            rows={2}
                            placeholder="Ví dụ: Thơm dịu hoa anh đào, béo mịn kem mây, ngọt thanh hậu vị..."
                            className="w-full p-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                          />
                        </div>
                      </div>
                    )}

                    {/* STEP 2: Tạo công thức */}
                    {activeStep === 'recipe' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                              Tên ly trà sữa mới *
                            </label>
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Nhập tên ly trà sữa..."
                              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                              Tên phụ / Slogan ngắn
                            </label>
                            <input
                              type="text"
                              value={subtitle}
                              onChange={(e) => setSubtitle(e.target.value)}
                              placeholder="Ví dụ: Moonlit Sakura Cream Tea"
                              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                              Cốt trà &amp; sữa
                            </label>
                            <input
                              type="text"
                              value={teaBase}
                              onChange={(e) => setTeaBase(e.target.value)}
                              placeholder="Trà Ô Long, Matcha, Sữa tươi..."
                              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                              Tác giả sáng tạo
                            </label>
                            <input
                              type="text"
                              value={creatorName}
                              onChange={(e) => setCreatorName(e.target.value)}
                              placeholder="Tên người thiết kế ly trà"
                              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                              Độ ngọt
                            </label>
                            <select
                              value={sweetness}
                              onChange={(e) => setSweetness(e.target.value)}
                              className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            >
                              {SWEETNESS_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                              Dung tích
                            </label>
                            <select
                              value={volume}
                              onChange={(e) => setVolume(e.target.value)}
                              className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            >
                              {VOLUME_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                              Nhiệt độ / Đá
                            </label>
                            <select
                              value={temperature}
                              onChange={(e) => setTemperature(e.target.value)}
                              className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            >
                              {TEMP_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                              Bánh ăn kèm gợi ý
                            </label>
                            <input
                              type="text"
                              value={pairingTip}
                              onChange={(e) => setPairingTip(e.target.value)}
                              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                              Phân hạng độ hiếm
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {RARITY_OPTIONS.map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() => setRarity(r)}
                                  className={`h-11 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                    rarity === r
                                      ? 'bakery-btn-primary border-transparent'
                                      : 'border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                            Mô tả &amp; câu chuyện riêng của ly trà
                          </label>
                          <textarea
                            value={story}
                            onChange={(e) => setStory(e.target.value)}
                            rows={2}
                            className="w-full p-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                          />
                        </div>
                      </div>
                    )}

                    {/* STEP 3: Thiết kế ly đựng trà */}
                    {activeStep === 'cup-design' && (
                      <div className="space-y-5">
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            1. Hình dáng ly đựng trà
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {CUP_SHAPE_OPTIONS.map((opt) => {
                              const active = design.cupShape === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => updateDesign('cupShape', opt.id)}
                                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                    active
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                      : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 hover:border-rose-400'
                                  }`}
                                >
                                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                    {opt.label}
                                  </div>
                                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                                    {opt.desc}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            2. Màu viền &amp; nét vẽ thân ly
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {RIM_COLOR_OPTIONS.map((c) => {
                              const active = design.rimColor.toLowerCase() === c.hex.toLowerCase();
                              return (
                                <button
                                  key={c.hex}
                                  type="button"
                                  onClick={() => updateDesign('rimColor', c.hex)}
                                  className={`h-10 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${
                                    active
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-slate-900 dark:text-white ring-1 ring-rose-500'
                                      : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  <span
                                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                  <span>{c.label}</span>
                                </button>
                              );
                            })}
                            <label className="h-10 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer">
                              <input
                                type="color"
                                value={design.rimColor}
                                onChange={(e) => updateDesign('rimColor', e.target.value)}
                                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                              />
                              <span>Màu tự chọn</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            3. Họa tiết in trên thân ly
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {CUP_PATTERN_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('pattern', opt.id)}
                                className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer transition-all ${
                                  design.pattern === opt.id
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-slate-900 dark:text-white ring-1 ring-rose-500'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            4. Kiểu dáng &amp; màu ống hút
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {STRAW_STYLE_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('strawStyle', opt.id)}
                                className={`h-10 px-3.5 rounded-xl border text-xs font-bold cursor-pointer ${
                                  design.strawStyle === opt.id
                                    ? 'bakery-btn-primary border-transparent'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            {STRAW_COLOR_OPTIONS.map((c) => (
                              <button
                                key={c.hex}
                                type="button"
                                onClick={() => updateDesign('strawColor', c.hex)}
                                title={c.label}
                                className={`w-9 h-9 rounded-full border-2 cursor-pointer transition-transform ${
                                  design.strawColor.toLowerCase() === c.hex.toLowerCase()
                                    ? 'border-slate-900 dark:border-white scale-110'
                                    : 'border-slate-200 dark:border-zinc-700'
                                }`}
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                            <label className="h-9 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="color"
                                value={design.strawColor}
                                onChange={(e) => updateDesign('strawColor', e.target.value)}
                                className="w-4 h-4 border-0 bg-transparent p-0 cursor-pointer"
                              />
                              <span>Màu tự chọn</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 4: Nấu trà */}
                    {activeStep === 'brew-tea' && (
                      <div className="space-y-5">
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            1. Bảng màu cốt trà pha sẵn (bấm để rót ngay vào ly)
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {TEA_COLOR_PRESETS.map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => {
                                  setDesign((prev) => ({
                                    ...prev,
                                    liquidTopColor: preset.top,
                                    liquidBottomColor: preset.bottom,
                                  }));
                                  setTeaBase(preset.teaBase);
                                }}
                                className="p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 hover:border-rose-400 text-left cursor-pointer space-y-1.5"
                              >
                                <div
                                  className="w-full h-8 rounded-lg border border-black/10"
                                  style={{
                                    background: `linear-gradient(180deg, ${preset.top}, ${preset.bottom})`,
                                  }}
                                />
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {preset.label}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="p-3.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 flex items-center justify-between gap-3 cursor-pointer">
                            <div>
                              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                Màu trà tầng trên
                              </div>
                              <div className="text-xs font-mono-num text-slate-600 dark:text-slate-400">
                                {design.liquidTopColor}
                              </div>
                            </div>
                            <input
                              type="color"
                              value={design.liquidTopColor}
                              onChange={(e) => updateDesign('liquidTopColor', e.target.value)}
                              className="w-11 h-11 rounded-xl border border-slate-300 dark:border-zinc-700 cursor-pointer bg-transparent p-0.5"
                            />
                          </label>
                          <label className="p-3.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 flex items-center justify-between gap-3 cursor-pointer">
                            <div>
                              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                Màu sữa tầng dưới
                              </div>
                              <div className="text-xs font-mono-num text-slate-600 dark:text-slate-400">
                                {design.liquidBottomColor}
                              </div>
                            </div>
                            <input
                              type="color"
                              value={design.liquidBottomColor}
                              onChange={(e) => updateDesign('liquidBottomColor', e.target.value)}
                              className="w-11 h-11 rounded-xl border border-slate-300 dark:border-zinc-700 cursor-pointer bg-transparent p-0.5"
                            />
                          </label>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            2. Kỹ thuật rót tầng &amp; vân siro trong ly
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {POUR_STYLE_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('pourStyle', opt.id)}
                                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                                  design.pourStyle === opt.id
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60'
                                }`}
                              >
                                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                  {opt.label}
                                </div>
                                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                  {opt.desc}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 5: Trang trí topping */}
                    {activeStep === 'toppings' && (
                      <div className="space-y-5">
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            1. Topping đáy ly
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {BOTTOM_TOPPING_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('bottomTopping', opt.id)}
                                className={`min-h-[46px] p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                                  design.bottomTopping === opt.id
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60'
                                }`}
                              >
                                {opt.swatch && (
                                  <span
                                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                                    style={{ backgroundColor: opt.swatch }}
                                  />
                                )}
                                <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                                  {opt.label}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            2. Lớp kem phủ mặt ly
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {CREAM_TOP_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('creamTop', opt.id)}
                                className={`min-h-[46px] p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                                  design.creamTop === opt.id
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60'
                                }`}
                              >
                                {opt.swatch && (
                                  <span
                                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                                    style={{ backgroundColor: opt.swatch }}
                                  />
                                )}
                                <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                                  {opt.label}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            3. Topping trôi nổi bên trong trà (chọn tối đa 3 · đang chọn {design.floatingToppings.length}/3)
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {FLOATING_TOPPING_OPTIONS.map((opt) => {
                              const active = design.floatingToppings.includes(opt.id);
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => toggleFloatingTopping(opt.id)}
                                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                    active
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                      : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60'
                                  }`}
                                >
                                  <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between gap-1">
                                    <span className="truncate">{opt.label}</span>
                                    {active && (
                                      <Check className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                                    {opt.desc}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 6: Trang trí ly trà */}
                    {activeStep === 'decorate-cup' && (
                      <div className="space-y-5">
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            1. Phụ kiện / Charm gắn trên nắp ly
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {LID_CHARM_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('lidCharm', opt.id)}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                  design.lidCharm === opt.id
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60'
                                }`}
                              >
                                <div className="text-xs font-bold text-slate-900 dark:text-white">
                                  {opt.label}
                                </div>
                                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                                  {opt.desc}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            2. Sticker dán mặt trước ly
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {CUP_STICKER_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('cupSticker', opt.id)}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                  design.cupSticker === opt.id
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60'
                                }`}
                              >
                                <div className="text-xs font-bold text-slate-900 dark:text-white">
                                  {opt.label}
                                </div>
                                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                                  {opt.desc}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                            3. Hiệu ứng lấp lánh bao quanh ly
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {SPARKLE_EFFECT_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateDesign('sparkleEffect', opt.id)}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                  design.sparkleEffect === opt.id
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60'
                                }`}
                              >
                                <div className="text-xs font-bold text-slate-900 dark:text-white">
                                  {opt.label}
                                </div>
                                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                                  {opt.desc}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FIXED BOTTOM ACTION FOOTER (shrink-0, always easy to tap on mobile & desktop) */}
        {studioMode === 'design' && (
          <footer className="shrink-0 px-4 sm:px-6 py-3 bg-white dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activeStepIndex <= 0}
                onClick={() => {
                  if (activeStepIndex > 0) {
                    setActiveStep(MILK_TEA_CRAFT_STEPS[activeStepIndex - 1].id);
                  }
                }}
                className="flex-1 sm:flex-none h-11 px-3.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Bước trước</span>
              </button>
              <button
                type="button"
                disabled={activeStepIndex >= MILK_TEA_CRAFT_STEPS.length - 1}
                onClick={() => {
                  if (activeStepIndex < MILK_TEA_CRAFT_STEPS.length - 1) {
                    setActiveStep(MILK_TEA_CRAFT_STEPS[activeStepIndex + 1].id);
                  }
                }}
                className="flex-1 sm:flex-none h-11 px-3.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Bước tiếp</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            <button
              type="button"
              onClick={handlePublishDrink}
              className="h-11 px-5 rounded-xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-xs"
            >
              <CupSoda className="w-4 h-4 shrink-0" />
              <span>Hoàn Thành &amp; Thêm Vào Thực Đơn</span>
            </button>
          </footer>
        )}
      </div>
    </div>
  );
};
