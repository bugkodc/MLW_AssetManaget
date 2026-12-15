import { slots, bonuses, toolKinds } from '../types/schema';
import type {
  AnimalDefinition,
  BossDefinition,
  CategoryId,
  CraftGridSlot,
  IngredientStack,
  ItemDefinition,
  NpcDefinition,
  OutfitDefinition,
  RecipeDefinition,
  RegionDefinition,
  StorySceneDefinition,
  StudioBundle,
} from '../types/schema';

export function emptyCraftGrid(): CraftGridSlot[] {
  return Array.from({ length: 9 }, () => ({ itemId: '', amount: 0 }));
}

export function normalizeCraftGrid(grid?: CraftGridSlot[]): CraftGridSlot[] {
  const base = emptyCraftGrid();
  if (!grid) return base;
  for (let i = 0; i < 9; i++) {
    if (grid[i]?.itemId) {
      base[i] = { itemId: grid[i].itemId, amount: Math.max(1, grid[i].amount || 1) };
    }
  }
  return base;
}

export function aggregateGridToInputs(
  grid: CraftGridSlot[],
  itemNameMap: Map<string, string>
): IngredientStack[] {
  const totals = new Map<string, number>();
  for (const slot of grid) {
    const id = slot.itemId.trim();
    if (!id) continue;
    totals.set(id, (totals.get(id) ?? 0) + Math.max(1, slot.amount || 1));
  }
  return Array.from(totals.entries()).map(([itemId, amount]) => ({
    itemId,
    alternatives: [],
    label: itemNameMap.get(itemId) ?? itemId,
    amount,
  }));
}

export function slugifyId(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

export function validateItem(item: ItemDefinition, allItems: ItemDefinition[], originalId?: string): string | null {
  if (!item.itemId.trim()) return 'ID item không được để trống.';
  if (!/^[a-z0-9_]+$/.test(item.itemId)) return 'ID chỉ nên dùng chữ thường, số và dấu gạch dưới (_).';
  if (!item.displayName.trim()) return 'Tên hiển thị không được để trống.';
  if (item.initial < 0 || (item.buyPrice ?? 0) < 0 || item.sellPrice < 0) return 'Số lượng và giá không được âm.';
  const stats = item.toolStats;
  if (stats) {
    if (item.group !== 'tool' || !Object.hasOwn(toolKinds,stats.kind)) return 'Loại công cụ không hợp lệ.';
    if (!Number.isInteger(stats.tier) || stats.tier < 1 || stats.tier > 7) return 'Bậc công cụ phải từ 1 đến 7.';
    if (![stats.power,stats.staminaCost].every(x=>Number.isSafeInteger(x) && x>0)) return 'Sức mạnh và thể lực cần là số nguyên dương.';
    if (![stats.timeReductionPct,stats.bonusChancePct].every(x=>Number.isFinite(x)&&x>=0&&x<=100) || stats.timeReductionPct===100) return 'Kiểm tra tỷ lệ thưởng và giảm thời gian.';
  }
  const duplicate = allItems.some((x) => x.itemId === item.itemId && x.itemId !== originalId);
  if (duplicate) return `ID "${item.itemId}" đã tồn tại.`;
  return null;
}

export function validateRecipe(recipe: RecipeDefinition, allRecipes: RecipeDefinition[], originalId?: string): string | null {
  if (!recipe.id.trim()) return 'ID công thức không được để trống.';
  if (!/^[a-z0-9_]+$/.test(recipe.id)) return 'ID chỉ nên dùng chữ thường, số và dấu gạch dưới (_).';
  if (!recipe.displayName.trim()) return 'Tên công thức không được để trống.';
  if (recipe.hours < 0 || recipe.outputQty < 1) return 'Thời gian >= 0 và số lượng đầu ra >= 1.';
  if (!recipe.outputItemId.trim()) return 'Cần chọn hoặc nhập ID vật phẩm đầu ra.';
  if (recipe.inputs.length === 0) return 'Cần ít nhất 1 nguyên liệu đầu vào.';
  for (const ing of recipe.inputs) {
    if (!ing.itemId.trim() || ing.amount < 1) return 'Mỗi nguyên liệu cần ID hợp lệ và số lượng >= 1.';
  }
  const duplicate = allRecipes.some((x) => x.id === recipe.id && x.id !== originalId);
  if (duplicate) return `ID "${recipe.id}" đã tồn tại.`;
  return null;
}

export function validateOutfit(outfit: OutfitDefinition, all: OutfitDefinition[], originalId?: string, items?: ItemDefinition[]): string | null {
  if (!outfit.id.trim() || !/^[a-z0-9_]+$/.test(outfit.id)) return 'ID trang phục không hợp lệ (chữ thường, số, _).';
  if (!outfit.title.trim()) return 'Tên trang phục không được để trống.';
  if (outfit.pieces) {
    const positive = (n: number) => Number.isSafeInteger(n) && n > 0;
    if (!positive(outfit.tier ?? 0) || outfit.tier! > 5) return 'Chọn bậc từ 1 đến 5.';
    if (outfit.pieces.length !== 5 || new Set(outfit.pieces.map(p=>p.slot)).size !== 5)
      return 'Cần đủ 5 vị trí khác nhau.';
    for (const p of outfit.pieces) {
      if (!Object.hasOwn(slots,p.slot) || p.id !== outfit.id+'_'+p.slot || !p.name.trim() || !/^#[a-f0-9]{6}$/i.test(p.color))
        return 'Kiểm tra ID, tên và màu từng món.';
      if (!Object.hasOwn(bonuses,p.stat) || !positive(p.value) || !positive(p.buyPrice))
        return 'Chỉ số và giá mua phải là số nguyên dương.';
      if (p.inputs.length>9) return "Tối đa 9 nguyên liệu mỗi món.";
      if (!p.inputs.length || new Set(p.inputs.map(x=>x.itemId)).size !== p.inputs.length ||
          p.inputs.some(x=>!positive(x.amount) || !x.itemId || (items && !items.some(i=>i.itemId===x.itemId))))
        return 'Kiểm tra nguyên liệu, số lượng hoặc nguyên liệu trùng ở '+p.name;
    }
  }
  if (all.some((x) => x.id === outfit.id && x.id !== originalId)) return `ID "${outfit.id}" đã tồn tại.`;
  return null;
}

export function validateNpc(npc: NpcDefinition, all: NpcDefinition[], originalId?: string): string | null {
  if (!npc.id.trim() || !/^[a-z0-9_]+$/.test(npc.id)) return 'ID NPC không hợp lệ (chữ thường, số, _).';
  if (!npc.name.trim()) return 'Tên NPC không được để trống.';
  if (all.some((x) => x.id === npc.id && x.id !== originalId)) return `ID "${npc.id}" đã tồn tại.`;
  return null;
}

export function validateAnimal(animal: AnimalDefinition, all: AnimalDefinition[], originalSpecies?: string): string | null {
  if (!animal.species.trim() || !/^[a-z0-9_]+$/.test(animal.species)) return 'Mã loài (species) không hợp lệ.';
  if (!animal.displayName.trim()) return 'Tên sinh vật không được để trống.';
  if (animal.wanderRadius <= 0 || animal.moveSpeed <= 0) return 'Bán kính di chuyển và tốc độ phải > 0.';
  if (all.some((x) => x.species === animal.species && x.species !== originalSpecies)) return `Loài "${animal.species}" đã tồn tại.`;
  return null;
}

export function validateStory(story: StorySceneDefinition, all: StorySceneDefinition[], originalId?: string): string | null {
  if (!story.id.trim() || !/^[a-z0-9_]+$/.test(story.id)) return 'ID cảnh cốt truyện không hợp lệ (chữ thường, số, _).';
  if (!story.title.trim()) return 'Tiêu đề cảnh cốt truyện không được để trống.';
  if (all.some((x) => x.id === story.id && x.id !== originalId)) return `ID "${story.id}" đã tồn tại.`;
  return null;
}

export function validateBoss(boss: BossDefinition, all: BossDefinition[], originalId?: string): string | null {
  if (!boss.id.trim() || !/^[a-z0-9_]+$/.test(boss.id)) return 'ID Boss không hợp lệ (chữ thường, số, _).';
  if (!boss.name.trim()) return 'Tên Boss không được để trống.';
  if (boss.maxHp <= 0) return 'HP tối đa của Boss phải > 0.';
  if (all.some((x) => x.id === boss.id && x.id !== originalId)) return `ID Boss "${boss.id}" đã tồn tại.`;
  return null;
}

export function validateRegion(region: RegionDefinition, all: RegionDefinition[], originalId?: string): string | null {
  if (!region.id.trim() || !/^[a-z0-9_]+$/.test(region.id)) return 'ID vùng đất không hợp lệ (chữ thường, số, _).';
  if (!region.name.trim()) return 'Tên vùng đất không được để trống.';
  if (all.some((x) => x.id === region.id && x.id !== originalId)) return `ID vùng "${region.id}" đã tồn tại.`;
  return null;
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportFilenameForCategory(category: CategoryId): string {
  switch (category) {
    case 'items': return 'VillageItems.json';
    case 'cook':
    case 'craft': return 'VillageRecipes.json';
    case 'outfits': return 'VillageOutfits.json';
    case 'npcs': return 'VillageNpcs.json';
    case 'animals': return 'VillageAnimals.json';
    case 'stories': return 'VillageStories.json';
    case 'bosses': return 'VillageBosses.json';
    case 'reactions': return 'VillageReactions.json';
    case 'regions': return 'VillageRegions.json';
  }
}

export function datasetPayloadForCategory(category: CategoryId, bundle: StudioBundle): unknown {
  switch (category) {
    case 'items': return bundle.items;
    case 'cook':
    case 'craft': return bundle.recipes;
    case 'outfits': return bundle.outfits;
    case 'npcs': return bundle.npcs;
    case 'animals': return bundle.animals;
    case 'stories': return bundle.stories;
    case 'bosses': return bundle.bosses;
    case 'reactions': return bundle.reactions;
    case 'regions': return bundle.regions;
  }
}
