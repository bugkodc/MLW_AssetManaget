import { describe, expect, it } from 'vitest';
import { validateOutfit } from '../src/utils/validation';
import { slots, type OutfitDefinition } from '../src/types/schema';

const sample: OutfitDefinition = {
  id: 'tea',
  title: 'Trà',
  tier: 1,
  topColor: '#abcdef',
  bottomColor: '#ffffff',
  hatKey: '',
  useDefaultTint: false,
  pieces: (Object.keys(slots) as (keyof typeof slots)[]).map((slot) => ({
    slot,
    id: 'tea_' + slot,
    name: slots[slot],
    color: '#abcdef',
    stat: 'hp',
    value: 1,
    buyPrice: 50,
    inputs: [{ itemId: 'wood', amount: 1 }],
  })),
};

describe('wardrobe', () => {
  it('accepts a complete template and legacy outfits', () => {
    expect(validateOutfit(sample, [])).toBeNull();
    expect(validateOutfit({ ...sample, pieces: undefined }, [])).toBeNull();
  });
  it('rejects duplicate slots, missing materials and invalid prices', () => {
    const pieces = sample.pieces!;
    expect(
      validateOutfit({ ...sample, pieces: pieces.map(() => pieces[0]) }, []),
    ).toBeTruthy();
    expect(validateOutfit(sample, [], undefined, [])).toBeTruthy();
    expect(
      validateOutfit(
        { ...sample, pieces: pieces.map((p) => ({ ...p, buyPrice: 0 })) },
        [],
      ),
    ).toBeTruthy();
  });
});
