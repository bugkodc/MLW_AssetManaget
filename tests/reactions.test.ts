import { it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { combine, checkRules } from '../src/utils/reactions';
import type { ReactionCatalog, BossDefinition } from '../src/types/schema';
const path = 'MLW-Unity/Assets/MLW/Resources/Village';
const load = (dir: string, key: string) =>
  JSON.parse(readFileSync(dir + path + key + '.json', 'utf8'));
it('rejects invalid sizes, duplicates and missing links', () => {
  const r = {
    id: 'steam',
    name: 'steam',
    effect: 'steam',
    inputs: ['a', 'b'],
    links: [{ from: 'steam', add: 'c' }],
  };
  const c = {
    elements: ['a', 'b', 'c'].map((id) => ({ id, name: id, status: id })),
    reactions: [r],
    damageTypes: [],
    weather: [],
    food: [],
    protection: [],
  };
  expect(checkRules(c)).toBeNull();
  for (const inputs of [[], ['a'], ['a', 'a'], ['a', 'b', 'c', 'd']])
    expect(combine([r], inputs)).toBeUndefined();
  expect(combine([r], ['a', 'b'], 'steam')).toBeUndefined();
  expect(
    checkRules({ ...c, reactions: [r, { ...r, id: 'x', inputs: ['b', 'a'] }] }),
  ).toBeTruthy();
  expect(
    checkRules({ ...c, reactions: [r, { ...r, id: 'x', inputs: ['b', 'c'] }] }),
  ).toBeTruthy();
  expect(
    checkRules({
      ...c,
      reactions: [{ ...r, links: [{ from: 'missing', add: 'c' }] }],
    }),
  ).toBeTruthy();
});
for (const dir of ['../', '../MLW-GameData/'])
  it.skipIf(!existsSync(dir + path + 'Reactions.json'))(
    'checks all element routes and bosses ' + dir,
    () => {
      const c: ReactionCatalog = load(dir, 'Reactions');
      expect(checkRules(c)).toBeNull();
      expect(c.elements).toHaveLength(16);
      expect(c.damageTypes).toHaveLength(6);
      const rules = c.reactions;
      for (const r of rules) {
        expect(combine(rules, [...r.inputs].reverse())).toBe(r);
        expect(
          rules.some((x) => x.links.some((l) => l.from === r.id)),
          r.id,
        ).toBe(true);
        for (const l of r.links)
          expect(combine(rules, [l.add], l.from)).toBe(r);
        if (r.inputs.length === 3)
          for (const p of rules.filter(
            (p) =>
              p.inputs.length === 2 &&
              p.inputs.every((id) => r.inputs.includes(id)),
          )) {
            expect(
              combine(
                rules,
                r.inputs.filter((x) => !p.inputs.includes(x)),
                p.id,
              ),
            ).toBe(r);
          }
      }
      let state = combine(rules, ['water', 'fire']);
      for (let n = 0; n < 100; n++) {
        for (const add of ['lightning', 'ice', 'wind', 'fire'])
          state = combine(rules, [add], state?.id);
        expect(state?.id).toBe('steam');
      }
      const bosses: BossDefinition[] = load(dir, 'Bosses').bosses;
      expect(bosses).toHaveLength(50);
      const ids = new Set([...c.elements, ...c.damageTypes].map((e) => e.id));
      for (const b of bosses) {
        expect(b.resistances?.every((r) => ids.has(r.id))).toBe(true);
        for (const s of b.skills)
          expect(
            s.elements?.length &&
              s.elements.length <= 3 &&
              s.elements.every((e) => c.elements.some((x) => x.id === e)) &&
              c.damageTypes.some((d) => d.id === s.damageType),
          ).toBe(true);
      }
      for (const x of c.protection)
        expect(
          load(dir, 'Items').items.some(
            (i: { itemId: string }) => i.itemId === x.itemId,
          ),
        ).toBe(true);
      for (const x of c.food)
        expect(
          load(dir, 'Recipes').recipes.some(
            (r: { id: string }) => r.id === x.recipeId,
          ),
        ).toBe(true);
    },
  );
