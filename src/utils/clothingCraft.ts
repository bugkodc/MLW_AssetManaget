import type {
  ClothingPiece,
  OutfitDefinition,
  RecipeDefinition,
  StudioBundle,
  ItemDefinition,
  CraftGridSlot,
} from '../types/schema';
import { slots, toolKinds } from '../types/schema';
import { aggregateGridToInputs, emptyCraftGrid } from './validation';

export const editableCraftGroups = {
  ...toolKinds,
  base: 'Dụng cụ & sơ chế',
  materials: 'Vật liệu',
};
export const craftGroups = {
  ...editableCraftGroups,
  ...slots,
};
export const threadId = 'mat_chi_tre';
const silk = 'ing_to_nhen_duong';
const positions = {
  head: [1, 4],
  top: [4, 1],
  bottom: [4, 7],
  feet: [6, 8],
  accessory: [4, 5],
};

export function gridFor(inputs: ClothingPiece['inputs'], first: number[] = []) {
  const grid = emptyCraftGrid();
  if (inputs.length > 9) throw Error('Lưới chế tạo chỉ có 9 ô.');
  const order = Array.from(new Set([...first, ...grid.map((_, i) => i)]));
  inputs.forEach(({ itemId, amount }, i) => {
    grid[order[i]] = { itemId, amount };
  });
  return grid;
}

function sameInputs(grid: CraftGridSlot[], piece: ClothingPiece) {
  const inputs = aggregateGridToInputs(grid, new Map());
  return (
    inputs.length === piece.inputs.length &&
    inputs.every((x) =>
      piece.inputs.some((y) => x.itemId === y.itemId && x.amount === y.amount),
    )
  );
}

export function syncOutfit(
  bundle: StudioBundle,
  previous?: OutfitDefinition,
  next?: OutfitDefinition,
): StudioBundle {
  const removed = new Set(previous?.pieces?.map((p) => p.id));
  const items = bundle.items.items.filter(
    (i) => !(removed.has(i.itemId) && i.group === 'clothing'),
  );
  const recipes = bundle.recipes.recipes.filter(
    (r) =>
      !(removed.has(r.outputItemId) && r.id === 'craft_wear_' + r.outputItemId),
  );
  const names = new Map(items.map((i) => [i.itemId, i.displayName]));
  for (const p of next?.pieces ?? []) {
    if (names.has(p.id) || recipes.some((r) => r.id === 'craft_wear_' + p.id))
      throw Error('Trùng mã trang phục: ' + p.id);
    if (
      p.inputs.some(
        (x) =>
          !names.has(x.itemId) ||
          x.itemId === p.id ||
          items.some((i) => i.itemId === x.itemId && i.group === 'clothing'),
      )
    )
      throw Error('Nguyên liệu không hợp lệ: ' + p.name);
    const existing = bundle.recipes.recipes.find(
      (r) => r.id === 'craft_wear_' + p.id,
    );
    const tier = next?.tier ?? 1;
    const cost = p.inputs.reduce(
      (sum, x) =>
        sum +
        x.amount * (items.find((i) => i.itemId === x.itemId)?.sellPrice ?? 0),
      0,
    );
    const sellPrice = Math.min(
      Math.floor(p.buyPrice / 5),
      Math.floor(cost / 2),
    );
    const item: ItemDefinition = {
      itemId: p.id,
      displayName: p.name,
      group: 'clothing',
      initial: 0,
      buyPrice: p.buyPrice,
      sellPrice,
      restoreHp: 0,
      restoreStamina: 0,
      isSeed: false,
    };
    items.push(item);
    const craftGrid =
      existing?.craftGrid && sameInputs(existing.craftGrid, p)
        ? existing.craftGrid
        : gridFor(p.inputs, positions[p.slot]);
    const inputs = aggregateGridToInputs(craftGrid, names);
    for (const input of inputs)
      if (
        input.itemId === silk &&
        names.has(threadId) &&
        !inputs.some((x) => x.itemId === threadId)
      ) {
        input.alternatives = [threadId];
        input.label += ' hoặc ' + names.get(threadId);
      }
    const recipe: RecipeDefinition = {
      id: 'craft_wear_' + p.id,
      kind: 0,
      craftGroup: p.slot,
      displayName:
        existing?.displayName === existing?.outputName || !existing
          ? p.name
          : existing.displayName,
      equipment: existing?.equipment ?? '',
      equipmentName: existing?.equipmentName ?? '',
      hours: existing?.hours ?? tier + Number(p.slot === 'top'),
      craftShaped: false,
      craftGrid,
      inputs,
      outputItemId: p.id,
      outputName: p.name,
      outputQty: 1,
      sellPrice,
      restoreHp: 0,
      restoreStamina: 0,
    };
    recipes.push(recipe);
  }
  // Keep the original ordering for existing inventory and recipe records.
  const byId = new Map(items.map((i) => [i.itemId, i]));
  const byRecipe = new Map(recipes.map((r) => [r.id, r]));
  const orderedItems = bundle.items.items.flatMap((i) => {
    const updated = byId.get(i.itemId);
    byId.delete(i.itemId);
    return updated ? [updated] : [];
  });
  const orderedRecipes = bundle.recipes.recipes.flatMap((r) => {
    const updated = byRecipe.get(r.id);
    byRecipe.delete(r.id);
    return updated ? [updated] : [];
  });
  return {
    ...bundle,
    items: { items: [...orderedItems, ...byId.values()] },
    recipes: { recipes: [...orderedRecipes, ...byRecipe.values()] },
  };
}

export function linkedOutfit(bundle: StudioBundle, id: string) {
  return bundle.outfits.outfits.find((o) => o.pieces?.some((p) => p.id === id));
}

export function syncRecipe(
  bundle: StudioBundle,
  recipe: RecipeDefinition,
): StudioBundle {
  const owner = linkedOutfit(bundle, recipe.outputItemId);
  if (!owner || recipe.id !== 'craft_wear_' + recipe.outputItemId)
    throw Error('Không tìm thấy mẫu trang phục.');
  if (
    !recipe.inputs.length ||
    recipe.inputs.some((x) => !Number.isSafeInteger(x.amount) || x.amount < 1)
  )
    throw Error('Số lượng nguyên liệu phải là số nguyên dương.');
  const replacement = {
    ...owner,
    pieces: owner.pieces?.map((p) =>
      p.id === recipe.outputItemId
        ? {
            ...p,
            inputs: recipe.inputs.map(({ itemId, amount }) => ({
              itemId,
              amount,
            })),
          }
        : p,
    ),
  };
  return syncOutfit(
    {
      ...bundle,
      outfits: {
        outfits: bundle.outfits.outfits.map((o) =>
          o === owner ? replacement : o,
        ),
      },
    },
    owner,
    replacement,
  );
}
