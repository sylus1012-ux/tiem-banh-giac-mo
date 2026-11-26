import React, { createContext, useContext } from 'react';
import type { CandyTier, KonpeitoTier, StarTier } from '../types';

export interface CurrencyVisualContextValue {
  activeKonpeitoTier?: KonpeitoTier;
  activeCandyTier?: CandyTier;
  activeStarTier?: StarTier;
  konpeitoTierColors?: Partial<Record<KonpeitoTier, string>>;
  candyTierColors?: Partial<Record<CandyTier, string>>;
  starTierColors?: Partial<Record<StarTier, string>>;
  customDreamNames?: Partial<Record<KonpeitoTier, string>>;
  customCandyNames?: Partial<Record<CandyTier, string>>;
  customStarNames?: Partial<Record<StarTier, string>>;
}

const DEFAULT_CURRENCY_VISUALS: CurrencyVisualContextValue = {};

export const CurrencyVisualContext = createContext<CurrencyVisualContextValue>(
  DEFAULT_CURRENCY_VISUALS
);

export function useCurrencyVisuals(): CurrencyVisualContextValue {
  return useContext(CurrencyVisualContext);
}
