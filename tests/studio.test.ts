import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveSafeConceptPath } from '../server/local-api';
import { metaKey } from '../src/types/schema';
import { aggregateGridToInputs, emptyCraftGrid, slugifyId, validateBoss, validateItem, validateRecipe, validateStory } from '../src/utils/validation';

describe('local-api path safety', () => {
  const root = path.resolve('/tmp/concept-art');

  it('allows nested safe paths', () => {
    const resolved = resolveSafeConceptPath(root, 'items/boiled_corn-1.png');
    expect(resolved).toBe(path.join(root, 'items', 'boiled_corn-1.png'));
  });

  it('blocks directory traversal', () => {
    expect(resolveSafeConceptPath(root, '../secret.json')).toBeNull();
    expect(resolveSafeConceptPath(root, 'items/../../etc/passwd')).toBeNull();
    expect(resolveSafeConceptPath(root, '')).toBeNull();
  });
});

describe('validation & helpers', () => {
  it('slugifies Vietnamese display names into clean Unity IDs', () => {
    expect(slugifyId('Canh Trứng Dưa Leo')).toBe('canh_trung_dua_leo');
    expect(slugifyId('Đèn Lồng Tre')).toBe('den_long_tre');
  });

  it('rejects duplicate or negative items', () => {
    const existing = [
      { itemId: 'wood', displayName: 'Gỗ mít', initial: 6, sellPrice: 4, restoreHp: 0, restoreStamina: 0, isSeed: false },
    ];
    expect(validateItem({ ...existing[0] }, existing)).toContain('đã tồn tại');
    expect(validateItem({ ...existing[0], itemId: 'wood_new', sellPrice: -1 }, existing)).toContain('không được âm');
    expect(validateItem({ ...existing[0], itemId: 'wood_new' }, existing)).toBeNull();
  });

  it('validates recipe inputs and output', () => {
    const recipe = {
      id: 'cook_pho',
      displayName: 'Phở Gà',
      equipment: 'clay_pot',
      equipmentName: 'Nồi đất',
      kind: 1 as const,
      hours: 2,
      inputs: [{ itemId: 'rice', alternatives: [], label: 'Gạo', amount: 2 }],
      outputItemId: 'pho_ga',
      outputName: 'Phở Gà',
      outputQty: 1,
      sellPrice: 45,
      restoreHp: 35,
      restoreStamina: 70,
    };
    expect(validateRecipe(recipe, [])).toBeNull();
    expect(validateRecipe({ ...recipe, inputs: [] }, [])).toContain('ít nhất 1 nguyên liệu');
  });

  it('normalizes cook and craft meta keys under recipe namespace', () => {
    expect(metaKey('cook', 'cook_pho')).toBe('recipe:cook_pho');
    expect(metaKey('craft', 'craft_grill')).toBe('recipe:craft_grill');
    expect(metaKey('items', 'wood')).toBe('items:wood');
  });

  it('validates story scenes', () => {
    const scene = {
      id: 'ch1_intro',
      chapter: 'Chương 1',
      title: 'Khởi đầu',
      location: 'Sân nhà',
      trigger: 'Ngày 1',
      summary: 'Mở đầu',
      lines: [],
    };
    expect(validateStory(scene, [])).toBeNull();
    expect(validateStory({ ...scene, title: '' }, [])).toContain('không được để trống');
    expect(validateStory(scene, [scene])).toContain('đã tồn tại');
  });

  it('aggregates 3x3 craft grid slots into Unity inputs list', () => {
    const grid = emptyCraftGrid();
    grid[0] = { itemId: 'wood', amount: 1 };
    grid[4] = { itemId: 'wood', amount: 2 };
    grid[8] = { itemId: 'stone', amount: 1 };
    const names = new Map([['wood', 'Gỗ mít'], ['stone', 'Đá cuội']]);
    const inputs = aggregateGridToInputs(grid, names);
    expect(inputs).toEqual([
      { itemId: 'wood', alternatives: [], label: 'Gỗ mít', amount: 3 },
      { itemId: 'stone', alternatives: [], label: 'Đá cuội', amount: 1 },
    ]);
  });

  it('validates boss definitions', () => {
    const boss = {
      id: 'boss_test',
      name: 'Boss Test',
      title: 'Kẻ Thử Nghiệm',
      region: 'Rừng Cổ',
      tier: 'main_boss' as const,
      maxHp: 1000,
      moveSpeed: 1.5,
      lore: '',
      dropItemIds: [],
      phases: [],
      skills: [],
    };
    expect(validateBoss(boss, [])).toBeNull();
    expect(validateBoss({ ...boss, maxHp: 0 }, [])).toContain('HP tối đa');
    expect(validateBoss(boss, [boss])).toContain('đã tồn tại');
  });
});
