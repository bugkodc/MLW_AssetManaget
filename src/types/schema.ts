export type CategoryId = 'items' | 'cook' | 'craft' | 'outfits' | 'npcs' | 'animals';

export type ProductionStatus = 'idea' | 'concept' | 'modeling' | 'ready';

export interface ItemDefinition {
  itemId: string;
  displayName: string;
  initial: number;
  buyPrice?: number;
  sellPrice: number;
  restoreHp: number;
  restoreStamina: number;
  isSeed: boolean;
}

export interface IngredientStack {
  itemId: string;
  alternatives: string[];
  label: string;
  amount: number;
}

export interface RecipeDefinition {
  id: string;
  displayName: string;
  equipment: string;
  equipmentName: string;
  kind: 0 | 1; // 0 = Craft, 1 = Cook
  hours: number;
  inputs: IngredientStack[];
  outputItemId: string;
  outputName: string;
  outputQty: number;
  sellPrice: number;
  restoreHp: number;
  restoreStamina: number;
}

export interface OutfitDefinition {
  id: string;
  title: string;
  topColor: string;
  bottomColor: string;
  hatKey: string;
  useDefaultTint: boolean;
}

export interface NpcDefinition {
  id: string;
  name: string;
  role: string;
  isShopkeeper: boolean;
  homeX: number;
  homeY: number;
  workX: number;
  workY: number;
  tip: string;
  dialogLines: string[];
}

export interface AnimalDefinition {
  species: string;
  displayName: string;
  prompt: string;
  wanderRadius: number;
  moveSpeed: number;
  initialTrust: number;
  petTrustGain: number;
  restoreHp: number;
  restoreStamina: number;
  dropItemId: string;
}

export interface AssetManifestEntry {
  key: string;
  category: string;
  path: string;
}

export interface ConceptMetaEntry {
  status: ProductionStatus;
  modelKey: string;
  conceptImages: string[];
  notes: string;
  tags: string[];
  updatedAt: string;
}

export interface StudioMetaFile {
  entries: Record<string, ConceptMetaEntry>;
}

export interface StudioBundle {
  items: { items: ItemDefinition[] };
  recipes: { recipes: RecipeDefinition[] };
  outfits: { outfits: OutfitDefinition[] };
  npcs: { npcs: NpcDefinition[] };
  animals: { animals: AnimalDefinition[] };
  meta: StudioMetaFile;
  manifest: AssetManifestEntry[];
}

export type DatasetKey = 'items' | 'recipes' | 'outfits' | 'npcs' | 'animals' | 'meta';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  items: 'Items',
  cook: 'Nấu ăn',
  craft: 'Craft',
  outfits: 'Trang phục',
  npcs: 'NPC',
  animals: 'Động vật',
};

export const STATUS_LABELS: Record<ProductionStatus, string> = {
  idea: 'Ý tưởng',
  concept: 'Có Concept Art',
  modeling: 'Đang làm 3D',
  ready: 'Đã có trong Unity',
};

export function metaKey(category: CategoryId, id: string): string {
  const normalized = category === 'cook' || category === 'craft' ? 'recipe' : category;
  return `${normalized}:${id}`;
}

export function defaultMetaEntry(): ConceptMetaEntry {
  return {
    status: 'idea',
    modelKey: '',
    conceptImages: [],
    notes: '',
    tags: [],
    updatedAt: new Date().toISOString(),
  };
}
