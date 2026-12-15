import { syncRecipe, syncOutfit } from '../src/utils/clothingCraft';
import { aggregateGridToInputs } from '../src/utils/validation';
import type { StudioBundle } from '../src/types/schema';
import { it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import {
  validateItem,
  validateRecipe,
  validateOutfit,
} from '../src/utils/validation';
import type { OutfitDefinition } from '../src/types/schema';
const file = 'MLW-Unity/Assets/MLW/Resources/Village';
it.skipIf(
  !existsSync('../' + file + 'Outfits.json') ||
    !existsSync('../MLW-GameData/' + file + 'Outfits.json'),
)('validates both catalogs', () => {
  const load = (dir: string, name: string) =>
    JSON.parse(readFileSync(dir + file + name + '.json', 'utf8'));

  for (const dir of ['../', '../MLW-GameData/']) {
    const outfits: OutfitDefinition[] = load(dir, 'Outfits').outfits;
    expect(outfits).toHaveLength(50);
    expect(
      new Set(outfits.flatMap((o) => o.pieces!.map((p) => p.id))).size,
    ).toBe(250);
    const { items } = load(dir, 'Items');
    const bundle = {
      items: { items },
      recipes: load(dir, 'Recipes'),
      outfits: { outfits },
    } as StudioBundle;
    const recipes = bundle.recipes.recipes;
    const mats = recipes.filter((r) => r.craftGroup === 'materials');
    expect(mats).toHaveLength(11);
    const reachable = new Set<string>(
      load(dir, 'Regions').regions.flatMap(
        (r: { resources: string[] }) => r.resources,
      ),
    );
    for (const r of mats) {
      expect(
        r.inputs.every((x) => reachable.has(x.itemId)),
        r.id,
      ).toBe(true);
      reachable.add(r.outputItemId);
    }
    for (const kind of ['hoe', 'axe', 'rod']) {
      const tools = bundle.items.items
        .filter((i) => i.toolStats?.kind === kind)
        .sort((a, b) => a.toolStats!.tier - b.toolStats!.tier);
      expect(tools.map((i) => i.toolStats!.tier)).toEqual([
        1, 2, 3, 4, 5, 6, 7,
      ]);
      for (const [index, item] of tools.entries()) {
        expect(validateItem(item, items, item.itemId)).toBeNull();
        const matches = recipes.filter((r) => r.outputItemId === item.itemId);
        expect(matches).toHaveLength(1);
        const r = matches[0];
        expect(validateRecipe(r, recipes, r.id)).toBeNull();
        expect(r.craftGroup).toBe(kind);
        expect(r.outputName).toBe(item.displayName);
        expect(
          r.inputs.every((x) => reachable.has(x.itemId)),
          r.id,
        ).toBe(true);
        expect(
          aggregateGridToInputs(
            r.craftGrid!,
            new Map(bundle.items.items.map((i) => [i.itemId, i.displayName])),
          ),
        ).toEqual(r.inputs);
        const cost = r.inputs.reduce(
          (acc, x) =>
            acc +
            x.amount *
              bundle.items.items.find((i) => i.itemId === x.itemId)!.sellPrice,
          0,
        );
        expect(cost).toBeGreaterThanOrEqual(item.sellPrice);
        expect(cost).toBeLessThan(item.buyPrice!);
        if (index)
          expect(item.toolStats!.power).toBeGreaterThan(
            tools[index - 1].toolStats!.power,
          );
      }
    }
    expect(recipes.filter((r) => r.id.startsWith('craft_wear_'))).toHaveLength(
      250,
    );
    for (const p of outfits.flatMap((o) => o.pieces!)) {
      const r = recipes.find((x) => x.id === 'craft_wear_' + p.id)!;
      expect(r.outputItemId).toBe(p.id);
      expect(bundle.items.items.find((x) => x.itemId === p.id)?.buyPrice).toBe(
        p.buyPrice,
      );
      expect(
        r.inputs.every((x) =>
          [x.itemId, ...x.alternatives].some((id) => reachable.has(id)),
        ),
        r.id,
      ).toBe(true);
      const counts = (list: { itemId: string; amount: number }[]) =>
        Object.fromEntries(list.map((x) => [x.itemId, x.amount]));
      expect(counts(r.inputs)).toEqual(counts(p.inputs));
      expect(counts(aggregateGridToInputs(r.craftGrid!, new Map()))).toEqual(
        counts(p.inputs),
      );
    }
    const o = outfits[0];
    const changed = structuredClone(o);
    changed.pieces![0].inputs[0].amount = 13;
    const updated = syncOutfit(bundle, o, changed);
    const r = updated.recipes.recipes.find(
      (x) => x.outputItemId === changed.pieces![0].id,
    )!;
    expect(r.inputs[0].amount).toBe(13);
    r.inputs[0].amount = 17;
    const result = syncRecipe(updated, r);
    expect(result.outfits.outfits[0].pieces![0].inputs[0].amount).toBe(17);
    expect(result.recipes.recipes.map((x) => x.id)).toEqual(
      recipes.map((x) => x.id),
    );
    for (const o of outfits)
      expect(validateOutfit(o, outfits, o.id, items)).toBeNull();
  }
});
