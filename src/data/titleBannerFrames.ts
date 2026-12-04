export type TitleBannerFrameCategory = 'default';

export interface TitleBannerTextBox {
  topPct: number;
  rightPct: number;
  bottomPct: number;
  leftPct: number;
}

export interface TitleBannerFrameOption {
  id: string;
  name: string;
  category: TitleBannerFrameCategory;
  imageUrl?: string;
  defaultTextColor: string;
  textBox?: TitleBannerTextBox;
  previewTint?: string;
}

export const DEFAULT_TITLE_BANNER_FRAME_ID = 'default';

export const TITLE_BANNER_FRAMES: TitleBannerFrameOption[] = [
  {
    id: 'default',
    name: 'Mặc Định Pastel Mơ Mộng',
    category: 'default',
    defaultTextColor: '#432371',
    previewTint: 'linear-gradient(135deg, #ffffff 0%, #f5ecff 100%)',
  },
];

export function getTitleBannerFrameById(_id?: string): TitleBannerFrameOption {
  return TITLE_BANNER_FRAMES[0];
}
