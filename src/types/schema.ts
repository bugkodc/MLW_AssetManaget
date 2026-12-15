export type CategoryId = 'items' | 'cook' | 'craft' | 'outfits' | 'npcs' | 'animals' | 'stories';

export type ProductionStatus = 'idea' | 'concept' | 'modeling' | 'ready';

export type ItemGroup = 'seed' | 'crop' | 'material' | 'food' | 'tool' | 'other';

export interface ItemDefinition {
  itemId: string;
  displayName: string;
  group?: ItemGroup;
  initial: number;
  buyPrice?: number;
  sellPrice: number;
  restoreHp: number;
  restoreStamina: number;
  isSeed: boolean;
}

export const ITEM_GROUP_LABELS: Record<ItemGroup, string> = {
  seed: 'Hạt giống',
  crop: 'Nông sản & Thủy sản',
  material: 'Nguyên liệu & Khoáng sản',
  food: 'Món ăn & Đồ uống',
  tool: 'Nông cụ & Dụng cụ',
  other: 'Khác',
};

export function inferItemGroup(item: ItemDefinition): ItemGroup {
  if (item.group) return item.group;
  if (item.isSeed || item.itemId.endsWith('_seed')) return 'seed';
  if (item.restoreHp > 0 || item.restoreStamina > 0) return 'food';
  if (item.itemId.startsWith('fish_') || item.itemId === 'egg') return 'crop';
  if (item.itemId.startsWith('tool_') || item.itemId === 'clay_pot' || item.itemId === 'jar') return 'tool';
  return 'material';
}

export interface IngredientStack {
  itemId: string;
  alternatives: string[];
  label: string;
  amount: number;
  stepNote?: string;
}

export interface CraftGridSlot {
  itemId: string;
  amount: number;
}

export type CookGroup =
  | 'co_ban'
  | 'com_xoi'
  | 'lau_sup'
  | 'nuong'
  | 'mi_pho'
  | 'con_trung'
  | 'hai_san'
  | 'banh_chien'
  | 'chum_nia'
  | 'trang_mieng'
  | 'huyen_thoai';

export const COOK_GROUP_LABELS: Record<CookGroup, string> = {
  co_ban: 'Cơ bản (Làng Giấy)',
  com_xoi: 'Cơm, Xôi & Cháo',
  lau_sup: 'Lẩu, Súp & Canh Hầm',
  nuong: 'Đồ Nướng & Bít Tết',
  mi_pho: 'Mì, Phở & Bún',
  con_trung: 'Côn Trùng & Đầm Lầy',
  hai_san: 'Hải Sản Dị Giới',
  banh_chien: 'Bánh & Đồ Chiên',
  chum_nia: 'Phơi Nia & Chum Ủ',
  trang_mieng: 'Tráng Miệng & Đồ Uống',
  huyen_thoai: 'Full Course & Boss',
};

export interface RecipeDefinition {
  id: string;
  displayName: string;
  cookGroup?: CookGroup;
  equipment: string;
  equipmentName: string;
  kind: 0 | 1; // 0 = Craft, 1 = Cook
  hours: number;
  inputs: IngredientStack[];
  craftShaped?: boolean;
  craftGrid?: CraftGridSlot[]; // 9 slots (3x3), index 0..8
  orderedSteps?: boolean; // Cook: ingredients must be added in order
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

export type AnimalKind = 'animal' | 'critter' | 'enemy';

export interface AnimalDefinition {
  species: string;
  displayName: string;
  kind?: AnimalKind;
  prompt: string;
  wanderRadius: number;
  moveSpeed: number;
  initialTrust: number;
  petTrustGain: number;
  restoreHp: number;
  restoreStamina: number;
  dropItemId: string;
}

export const ANIMAL_KIND_LABELS: Record<AnimalKind, string> = {
  animal: 'Vật nuôi',
  critter: 'Côn trùng & Sinh vật',
  enemy: 'Quái vật & Boss',
};

export type DialogueEmotion = 'binh_thuong' | 'vui' | 'ngac_nhien' | 'buon' | 'tuc_gian' | 'suy_nghi';

export interface DialogueLine {
  speakerId: string;
  speakerName: string;
  emotion: DialogueEmotion;
  text: string;
}

export interface StorySceneDefinition {
  id: string;
  chapter: string;
  title: string;
  location: string;
  trigger: string;
  summary: string;
  lines: DialogueLine[];
}

export type AnimationStatus = 'idea' | 'blocking' | 'done';

export interface AnimationConcept {
  name: string;
  loop: boolean;
  duration: string;
  status: AnimationStatus;
  notes: string;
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
  animations?: AnimationConcept[];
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
  stories: { stories: StorySceneDefinition[] };
  meta: StudioMetaFile;
  manifest: AssetManifestEntry[];
}

export type DatasetKey = 'items' | 'recipes' | 'outfits' | 'npcs' | 'animals' | 'stories' | 'meta';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  items: 'Items',
  cook: 'Nấu ăn',
  craft: 'Craft',
  outfits: 'Trang phục (Player)',
  npcs: 'NPC',
  animals: 'Động vật & Côn trùng',
  stories: 'Cốt truyện & Thoại',
};

export const EMOTION_LABELS: Record<DialogueEmotion, string> = {
  binh_thuong: 'Bình thường',
  vui: 'Vui vẻ',
  ngac_nhien: 'Ngạc nhiên',
  buon: 'Buồn',
  tuc_gian: 'Tức giận',
  suy_nghi: 'Suy nghĩ',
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
