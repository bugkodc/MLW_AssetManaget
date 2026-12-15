import type { DatasetKey, StudioBundle } from '../types/schema';

export type StorageMode = 'local' | 'github';

export interface GitHubConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

export interface StorageAdapter {
  readonly mode: StorageMode;
  loadBundle(): Promise<StudioBundle>;
  saveDataset(key: DatasetKey, data: unknown, commitMessage?: string): Promise<void>;
  uploadConceptImage(relativePath: string, dataBase64: string): Promise<string>;
  deleteConceptImage(relativePath: string): Promise<void>;
  getConceptImageUrl(relativePath: string): Promise<string>;
}

export const REPO_PATHS: Record<DatasetKey | 'manifest', string> = {
  items: 'MLW-Unity/Assets/MLW/Resources/VillageItems.json',
  recipes: 'MLW-Unity/Assets/MLW/Resources/VillageRecipes.json',
  outfits: 'MLW-Unity/Assets/MLW/Resources/VillageOutfits.json',
  npcs: 'MLW-Unity/Assets/MLW/Resources/VillageNpcs.json',
  animals: 'MLW-Unity/Assets/MLW/Resources/VillageAnimals.json',
  stories: 'MLW-Unity/Assets/MLW/Resources/VillageStories.json',
  bosses: 'MLW-Unity/Assets/MLW/Resources/VillageBosses.json',
  reactions: 'MLW-Unity/Assets/MLW/Resources/VillageReactions.json',
  regions: 'MLW-Unity/Assets/MLW/Resources/VillageRegions.json',
  meta: 'MLW-managerAsset/data/studio-meta.json',
  manifest: 'MLW-Unity/Assets/MLW/Data/AssetManifest.json',
};

const GH_STORAGE_KEY = 'mlw_manager_github_cfg_v1';

export function loadSavedGitHubConfig(): GitHubConfig | null {
  try {
    const raw = localStorage.getItem(GH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GitHubConfig>;
    if (!parsed.owner || !parsed.repo || !parsed.token) return null;
    return {
      owner: parsed.owner.trim(),
      repo: parsed.repo.trim(),
      branch: (parsed.branch || 'main').trim(),
      token: parsed.token.trim(),
    };
  } catch {
    return null;
  }
}

export function saveGitHubConfig(cfg: GitHubConfig): void {
  localStorage.setItem(GH_STORAGE_KEY, JSON.stringify(cfg));
}

export function clearGitHubConfig(): void {
  localStorage.removeItem(GH_STORAGE_KEY);
}
