import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');

const mdPath = path.join(repoRoot, 'Docs/500-Mon-An-Vien-Tuong-MLW.md');
const itemsPath = path.join(repoRoot, 'MLW-Unity/Assets/MLW/Resources/VillageItems.json');
const recipesPath = path.join(repoRoot, 'MLW-Unity/Assets/MLW/Resources/VillageRecipes.json');
const metaPath = path.join(repoRoot, 'MLW-managerAsset/data/studio-meta.json');

function slugify(input) {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 44);
}

const CHAPTER_TO_GROUP = {
  1: 'com_xoi',
  2: 'lau_sup',
  3: 'nuong',
  4: 'mi_pho',
  5: 'con_trung',
  6: 'hai_san',
  7: 'banh_chien',
  8: 'chum_nia',
  9: 'trang_mieng',
  10: 'huyen_thoai',
};

const EQUIPMENT_MAP = {
  'Nồi đất': { id: 'clay_pot', name: 'Nồi đất' },
  'Vỉ nướng tre': { id: 'grill', name: 'Vỉ nướng tre' },
  'Cối giã gạo': { id: 'mortar', name: 'Cối giã gạo' },
  'Chum ủ': { id: 'jar', name: 'Chum ủ' },
  'Nia phơi': { id: 'tray', name: 'Nia phơi' },
  'Chảo gang': { id: 'iron_pan', name: 'Chảo gang' },
  'Mọi dụng cụ': { id: 'clay_pot', name: 'Nồi đất' },
};

const KNOWN_ITEM_ALIASES = new Map([
  ['lúa nước', 'rice'],
  ['ngô vàng', 'corn'],
  ['hạt ngô vàng', 'corn'],
  ['dưa leo', 'bean'],
  ['đậu dưa leo', 'bean'],
  ['trứng gà', 'egg'],
  ['trứng', 'egg'],
  ['muối', 'salt'],
  ['gỗ mít', 'wood'],
  ['đá cuội', 'stone'],
  ['cá rô đồng', 'fish_ro'],
  ['cá rô', 'fish_ro'],
  ['cá trê đen', 'fish_tre'],
  ['cá trê', 'fish_tre'],
  ['cá chép vàng', 'fish_chep'],
  ['cá chép', 'fish_chep'],
  ['tinh hoa rừng', 'essence'],
  ['vỏ cây cổ thụ', 'ancient_bark'],
  ['lõi cổ thụ rỗng', 'hollowroot_core'],
  ['lõi cổ thụ', 'hollowroot_core'],
  ['cỏ dại sạch', 'weeds'],
]);

function inferNewItemGroup(name, id) {
  const lower = name.toLowerCase();
  if (id.endsWith('_seed') || lower.includes('hạt giống')) return 'seed';
  if (lower.includes('chảo') || lower.includes('nồi') || lower.includes('dao') || lower.includes('ống tre')) return 'tool';
  if (
    lower.includes('cá ') ||
    lower.includes('tôm') ||
    lower.includes('cua') ||
    lower.includes('lươn') ||
    lower.includes('sò') ||
    lower.includes('hàu') ||
    lower.includes('mực') ||
    lower.includes('trứng') ||
    lower.includes('bắp') ||
    lower.includes('ngô') ||
    lower.includes('lúa') ||
    lower.includes('khoai') ||
    lower.includes('dưa') ||
    lower.includes('cải') ||
    lower.includes('chuối') ||
    lower.includes('bí ') ||
    lower.includes('táo') ||
    lower.includes('quả') ||
    lower.includes('nấm') ||
    lower.includes('gừng')
  ) {
    return 'crop';
  }
  return 'material';
}

function parseStat(desc, regex, fallback) {
  const m = desc.match(regex);
  return m ? Number(m[1]) : fallback;
}

async function main() {
  const md = await fs.readFile(mdPath, 'utf-8');
  const itemsJson = JSON.parse(await fs.readFile(itemsPath, 'utf-8'));
  const recipesJson = JSON.parse(await fs.readFile(recipesPath, 'utf-8'));
  const metaJson = JSON.parse(await fs.readFile(metaPath, 'utf-8'));

  const itemById = new Map(itemsJson.items.map((it) => [it.itemId, it]));
  const recipeById = new Map(recipesJson.recipes.map((r) => [r.id, r]));

  // Ensure iron_pan tool exists
  if (!itemById.has('iron_pan')) {
    const pan = {
      itemId: 'iron_pan',
      displayName: 'Chảo gang',
      group: 'tool',
      initial: 0,
      buyPrice: 18,
      sellPrice: 9,
      restoreHp: 0,
      restoreStamina: 0,
      isSeed: false,
    };
    itemsJson.items.push(pan);
    itemById.set(pan.itemId, pan);
  }

  let currentChapter = 1;
  let addedRecipes = 0;
  let addedItems = 0;

  for (const line of md.split(/\r?\n/)) {
    const chapMatch = line.match(/^## Chương (\d+):/);
    if (chapMatch) {
      currentChapter = Number(chapMatch[1]);
      continue;
    }

    const rowMatch = line.match(/^\|\s*(\d{3})\s*\|\s*\*\*(.+?)\*\*\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|$/);
    if (!rowMatch) continue;

    const [, numStr, rawName, rawIngs, rawEquip, rawDesc] = rowMatch;
    const dishNum = Number(numStr);
    const displayName = rawName.trim();
    const baseSlug = slugify(displayName);
    const recipeId = `cook_f${numStr}_${baseSlug}`.slice(0, 52);
    const outputItemId = `dish_f${numStr}_${baseSlug}`.slice(0, 52);
    const equip = EQUIPMENT_MAP[rawEquip.trim()] ?? { id: 'clay_pot', name: 'Nồi đất' };
    const cookGroup = CHAPTER_TO_GROUP[currentChapter] ?? 'com_xoi';

    // Parse ingredients
    const rawParts = rawIngs
      .split(',')
      .map((s) => s.replace(/\(.*?\)/g, '').trim())
      .filter(Boolean)
      .slice(0, 5);

    const inputs = [];
    for (let i = 0; i < rawParts.length; i++) {
      const partName = rawParts[i];
      const lower = partName.toLowerCase();
      let itemId = KNOWN_ITEM_ALIASES.get(lower);
      if (!itemId) {
        itemId = `ing_${slugify(partName)}`;
        if (!itemById.has(itemId)) {
          const newItem = {
            itemId,
            displayName: partName,
            group: inferNewItemGroup(partName, itemId),
            initial: 0,
            buyPrice: 0,
            sellPrice: 8 + (currentChapter * 2),
            restoreHp: 0,
            restoreStamina: 0,
            isSeed: false,
          };
          itemsJson.items.push(newItem);
          itemById.set(itemId, newItem);
          addedItems++;
        }
      }
      inputs.push({
        itemId,
        alternatives: [],
        label: itemById.get(itemId)?.displayName ?? partName,
        amount: 1,
        stepNote: i === 0 ? `Sơ chế ${partName}` : i === rawParts.length - 1 ? `Hoàn thiện bằng ${equip.name}` : `Cho ${partName} vào theo thứ tự`,
      });
    }

    if (inputs.length === 0) {
      inputs.push({ itemId: 'salt', alternatives: [], label: 'Muối', amount: 1, stepNote: 'Nêm gia vị' });
    }

    const restoreHp = parseStat(rawDesc, /\+(\d+)\s*HP/i, 20 + currentChapter * 4);
    const restoreStamina = parseStat(rawDesc, /\+(\d+)\s*Stamina/i, 35 + currentChapter * 5);
    const sellPrice = Math.round((restoreHp * 0.6 + restoreStamina * 0.5 + currentChapter * 6));
    const hours = currentChapter >= 10 ? 3 : currentChapter >= 8 ? 2 : 1;

    const recipe = {
      id: recipeId,
      displayName,
      cookGroup,
      equipment: equip.id,
      equipmentName: equip.name,
      kind: 1,
      hours,
      orderedSteps: true,
      inputs,
      outputItemId,
      outputName: displayName,
      outputQty: 1,
      sellPrice,
      restoreHp,
      restoreStamina,
    };

    if (!recipeById.has(recipeId)) {
      recipesJson.recipes.push(recipe);
      recipeById.set(recipeId, recipe);
      addedRecipes++;
    } else {
      const idx = recipesJson.recipes.findIndex((r) => r.id === recipeId);
      recipesJson.recipes[idx] = recipe;
    }

    const mKey = `recipe:${recipeId}`;
    if (!metaJson.entries[mKey]) {
      metaJson.entries[mKey] = {
        status: 'idea',
        modelKey: '',
        conceptImages: [],
        notes: `[#${numStr}] ${rawDesc.trim()}`,
        tags: [cookGroup],
        updatedAt: '2026-12-15T05:58:00.000Z',
      };
    }
  }

  await fs.writeFile(itemsPath, JSON.stringify(itemsJson, null, 2) + '\n', 'utf-8');
  await fs.writeFile(recipesPath, JSON.stringify(recipesJson, null, 2) + '\n', 'utf-8');
  await fs.writeFile(metaPath, JSON.stringify(metaJson, null, 2) + '\n', 'utf-8');

  const recSize = (await fs.stat(recipesPath)).size;
  const itemSize = (await fs.stat(itemsPath)).size;
  const metaSize = (await fs.stat(metaPath)).size;
  console.log(
    `IMPORTED: +${addedRecipes} recipes (total=${recipesJson.recipes.length}, ${Math.round(recSize / 1024)}KB), +${addedItems} items (total=${itemsJson.items.length}, ${Math.round(itemSize / 1024)}KB), meta=${Math.round(metaSize / 1024)}KB`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
