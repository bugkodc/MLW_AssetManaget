export type CategoryId = 'items' | 'cook' | 'craft' | 'outfits' | 'npcs' | 'animals' | 'bosses' | 'regions' | 'reactions' | 'stories';

export type ProductionStatus = 'idea' | 'concept' | 'modeling' | 'ready';

export type ItemGroup = 'seed' | 'crop' | 'material' | 'boss_drop' | 'region_drop' | 'food' | 'tool' | 'clothing' | 'other';

export const toolKinds = {hoe:'Cuốc',axe:'Rìu',rod:'Cần câu'} as const;
export type ToolKind = keyof typeof toolKinds;
export interface ToolStats {
  kind: ToolKind;
  tier: number;
  power: number;
  staminaCost: number;
  timeReductionPct: number;
  bonusChancePct: number;
}
export interface ItemDefinition {
  toolStats?: ToolStats;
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
  material: 'Gỗ, Đá & Khoáng thạch',
  boss_drop: 'Vật phẩm từ Boss',
  region_drop: 'Đặc sản Vùng đất',
  food: 'Món ăn & Đồ uống',
  tool: 'Công cụ & Vũ khí',
  clothing: 'Trang phục',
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
  craftGroup?: ToolKind | keyof typeof slots | "materials" | "base";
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

export const slots = {head:'Đầu', top:'Áo', bottom:'Quần / váy', feet:'Giày', accessory:'Phụ kiện'} as const;
export const bonuses = {
  hp:'Máu', stamina:'Thể lực', defense:'Phòng thủ', speed:'Tốc độ (%)',
  harvest:'Thu hoạch thêm (%)', fishing:'Câu nhanh (%)', craft:'Chế tạo nhanh (%)',
  cooking:'Nấu nhanh (%)', mining:'Khai khoáng thêm (%)', heat:'Kháng nóng (%)', cold:'Kháng lạnh (%)'
} as const;
export interface ClothingPiece {
  id: string;
  slot: keyof typeof slots;
  name: string;
  color: string;
  stat: keyof typeof bonuses;
  value: number;
  buyPrice: number;
  inputs: {itemId:string; amount:number}[];
}
export interface OutfitDefinition {
  tier?: number;
  pieces?: ClothingPiece[];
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

export interface StoryPageDefinition {
  title: string;
  narration: string;
  imagePath?: string;
  artNote?: string;
}

export interface StorySceneDefinition {
  id: string;
  chapter: string;
  title: string;
  location: string;
  trigger: string;
  summary: string;
  pages?: StoryPageDefinition[];
  lines: DialogueLine[];
}

export type BossTier = 'main_boss' | 'mini_boss' | 'unique_weather' | 'elite';

export type BossSkillShape =
  | 'arc'
  | 'circle'
  | 'line'
  | 'ring'
  | 'cross'
  | 'cone'
  | 'pull'
  | 'summon'
  | 'counter'
  | 'phase_shift';

export interface Reaction {
  id:string; name:string; effect:string; inputs:string[];
  links:{from:string;add:string}[];
}
export interface ReactionCatalog {
  elements:{id:string;name:string;status:string}[];
  damageTypes:{id:string;name:string}[];
  reactions:Reaction[];
  weather:{name:string;changes:{id:string;pct:number}[]}[];
  protection:{itemId:string;element:string;pct:number}[];
  food:{recipeId:string;element:string;pct:number}[];
}
export interface BossPhaseDefinition {
  affinities?:string[];
  weaknesses?:string[];
  phaseNumber: number;
  hpThresholdPercent: number;
  formName: string;
  formDescription: string;
  specialRule: string;
}

export interface BossSkillDefinition {
  elements?:string[];
  damageType?:string;
  id: string;
  name: string;
  minPhase: number;
  shape: BossSkillShape;
  minRange: number;
  maxRange: number;
  telegraph: number;
  active: number;
  recovery: number;
  cooldown: number;
  radius: number;
  width: number;
  length: number;
  baseDamage: number;
  effectNote?: string;
}

export interface BossDefinition {
  affinities?:string[];
  resistances?:{id:string;pct:number}[];
  id: string;
  name: string;
  title: string;
  region: string;
  tier: BossTier;
  maxHp: number;
  moveSpeed: number;
  lore: string;
  dropItemIds: string[];
  phases: BossPhaseDefinition[];
  skills: BossSkillDefinition[];
}

export const BOSS_TIER_LABELS: Record<BossTier, string> = {
  main_boss: 'Main Boss',
  mini_boss: 'Mini-Boss',
  unique_weather: 'Unique Thời Tiết',
  elite: 'Quái Elite',
};

export const BOSS_SHAPE_LABELS: Record<BossSkillShape, string> = {
  arc: 'Quạt (arc)',
  circle: 'Vòng tròn (circle)',
  line: 'Đường thẳng (line)',
  ring: 'Vòng rỗng tâm (ring)',
  cross: 'Chữ thập (cross)',
  cone: 'Hình nón (cone)',
  pull: 'Hút vào tâm (pull)',
  summon: 'Triệu hồi (summon)',
  counter: 'Phản đòn (counter)',
  phase_shift: 'Chuyển pha (phase_shift)',
};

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

export type RegionTier = 'vung_1_khoi_dau' | 'vung_2_rung_dam' | 'vung_3_hang_nui' | 'vung_4_huyen_thoai';

export interface RegionDefinition {
  id: string;
  name: string;
  tier: RegionTier;
  recommendedGearTier: string;
  weatherModes: string[];
  unlockCondition: string;
  description: string;
  resources: string[];
  bossIds: string[];
}

export const REGION_TIER_LABELS: Record<RegionTier, string> = {
  vung_1_khoi_dau: 'Vùng 1 · Khởi Đầu',
  vung_2_rung_dam: 'Vùng 2 · Rừng & Đầm Sương',
  vung_3_hang_nui: 'Vùng 3 · Hang Sâu & Biển',
  vung_4_huyen_thoai: 'Vùng 4 · Huyền Thoại',
};

export interface StudioBundle {
  items: { items: ItemDefinition[] };
  recipes: { recipes: RecipeDefinition[] };
  outfits: { outfits: OutfitDefinition[] };
  npcs: { npcs: NpcDefinition[] };
  animals: { animals: AnimalDefinition[] };
  stories: { stories: StorySceneDefinition[] };
  bosses: { bosses: BossDefinition[] };
  reactions: ReactionCatalog;
  regions: { regions: RegionDefinition[] };
  meta: StudioMetaFile;
  manifest: AssetManifestEntry[];
}

export type DatasetKey = 'items' | 'recipes' | 'outfits' | 'npcs' | 'animals' | 'stories' | 'bosses' | 'regions' | 'reactions' | 'meta';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  items: 'Items',
  cook: 'Nấu ăn',
  craft: 'Craft',
  outfits: 'Trang phục (Player)',
  npcs: 'NPC',
  animals: 'Động vật & Côn trùng',
  bosses: 'Boss & Skill Boss',
  reactions: 'Phản ứng nguyên tố',
  regions: 'Vùng đất (Biomes)',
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
