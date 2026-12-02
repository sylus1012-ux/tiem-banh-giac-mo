import releaseData from './releaseHistory.json';

export interface AppReleaseNote {
  version: string;
  date: string;
  title: string;
  badge?: string;
  highlights: string[];
}

export const CURRENT_RELEASE_VERSION: string = releaseData.currentVersion;

export const APP_RELEASE_HISTORY: AppReleaseNote[] = releaseData.releases;
