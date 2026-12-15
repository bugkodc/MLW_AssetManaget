import {ReactionEditor,BossElements} from './ReactionEditor';
import type {Reaction,ReactionCatalog} from '../types/schema';
import {ToolStatsPanel} from './ToolStatsPanel';
import {editableCraftGroups,gridFor} from '../utils/clothingCraft';
import { Wardrobe } from './Wardrobe';
import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import type { StorageAdapter } from '../adapters/storage';
import {
  ANIMAL_KIND_LABELS,
  BOSS_SHAPE_LABELS,
  BOSS_TIER_LABELS,
  COOK_GROUP_LABELS,
  EMOTION_LABELS,
  inferItemGroup,
  ITEM_GROUP_LABELS,
  REGION_TIER_LABELS,
  type AnimalDefinition,
  type AnimalKind,
  type AssetManifestEntry,
  type BossDefinition,
  type BossSkillShape,
  type BossTier,
  type CategoryId,
  type ConceptMetaEntry,
  type CookGroup,
  type DialogueEmotion,
  type ItemDefinition,
  type ItemGroup,
  type NpcDefinition,
  type OutfitDefinition,
  type RecipeDefinition,
  type RegionDefinition,
  type RegionTier,
  type StorySceneDefinition,
} from '../types/schema';
import { aggregateGridToInputs, emptyCraftGrid, normalizeCraftGrid, slugifyId } from '../utils/validation';
import { AnimationPlanSection } from './AnimationPlanSection';
import { ConceptArtSection } from './ConceptArtSection';
import { StoryBookView } from './StoryBookView';

export type EditableRecord =
  | ItemDefinition
  | RecipeDefinition
  | OutfitDefinition
  | NpcDefinition
  | AnimalDefinition
  | StorySceneDefinition
  | BossDefinition
  | Reaction
  | RegionDefinition;

interface DetailEditorProps {
  combat:ReactionCatalog;
  category: CategoryId;
  record: EditableRecord;
  isNew: boolean;
  dirty: boolean;
  saving: boolean;
  error: string | null;
  allOutfits: OutfitDefinition[];
  allItems: ItemDefinition[];
  allNpcs: NpcDefinition[];
  allAnimals: AnimalDefinition[];
  manifest: AssetManifestEntry[];
  meta: ConceptMetaEntry;
  adapter: StorageAdapter | null;
  onChangeRecord: (next: EditableRecord) => void;
  onChangeMeta: (next: ConceptMetaEntry) => void;
  onSave: () => void;
  onDelete: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

function num(value: string, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function DetailEditor({
  combat,
  category,
  record,
  isNew,
  dirty,
  saving,
  error,
  allOutfits,
  allItems,
  allNpcs,
  allAnimals,
  manifest,
  meta,
  adapter,
  onChangeRecord,
  onChangeMeta,
  onSave,
  onDelete,
  onToast,
}: DetailEditorProps) {
  const entryId =
    category === 'items'
      ? (record as ItemDefinition).itemId
      : category === 'animals'
        ? (record as AnimalDefinition).species
        : (record as RecipeDefinition | OutfitDefinition | NpcDefinition | StorySceneDefinition | BossDefinition | RegionDefinition).id;

  const linkedItem = category==='items' && allOutfits.some(o=>o.pieces?.some(p=>p.id===entryId));
  const linkedRecipe = category==='craft' && entryId.startsWith('craft_wear_');
  const heading =
    category === 'items'
      ? (record as ItemDefinition).displayName || 'Item mới'
      : category === 'outfits'
        ? (record as OutfitDefinition).title || 'Trang phục mới'
        : category === 'npcs'
          ? (record as NpcDefinition).name || 'NPC mới'
          : category === 'animals'
            ? (record as AnimalDefinition).displayName || 'Sinh vật mới'
            : category === 'reactions' ? (record as Reaction).name || 'Phản ứng mới'
            : category === 'bosses'
              ? (record as BossDefinition).name || 'Boss mới'
              : category === 'regions'
                ? (record as RegionDefinition).name || 'Vùng đất mới'
                : category === 'stories'
                  ? (record as StorySceneDefinition).title || 'Cảnh cốt truyện mới'
                  : (record as RecipeDefinition).displayName || 'Công thức mới';

  return (
    <div className="detail-wrap">
      <div className="detail-topbar">
        <div>
          <h2 className="detail-heading">{heading}</h2>
          <div className="item-id">
            {isNew ? 'Đang tạo mới' : `ID: ${entryId}`} {dirty ? '· Chưa lưu' : ''}
          </div>
        </div>
        <div className="detail-actions">
          {!isNew && !linkedRecipe && !linkedItem && (
            <button type="button" className="btn btn-danger" onClick={onDelete} disabled={saving}>
              <Trash2 size={15} /> Xóa
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onSave} disabled={saving}>
            <Save size={15} /> {saving ? 'Đang lưu...' : 'Lưu (Ctrl+S)'}
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {category === 'items' && (
        <div>
          {linkedItem && <p>Chỉnh tên và giá mua trong Trang phục. Giá bán được tính theo chi phí nguyên liệu.</p>}
          <fieldset disabled={linkedItem} style={{border:0,padding:0,minWidth:0}}>
            <ItemForm item={record as ItemDefinition} isNew={isNew} onChange={onChangeRecord} />
          </fieldset>
        </div>
      )}

      {(category === 'cook' || category === 'craft') && (
        <RecipeForm
          recipe={record as RecipeDefinition}
          isNew={isNew}
          allItems={allItems}
          onChange={onChangeRecord}
        />
      )}

      {category === 'outfits' && (
        <OutfitForm all={allOutfits} items={allItems} outfit={record as OutfitDefinition} isNew={isNew} onChange={onChangeRecord} />
      )}

      {category === 'npcs' && (
        <NpcForm npc={record as NpcDefinition} isNew={isNew} onChange={onChangeRecord} />
      )}

      {category === 'animals' && (
        <AnimalForm
          animal={record as AnimalDefinition}
          isNew={isNew}
          allItems={allItems}
          onChange={onChangeRecord}
        />
      )}

      {category === 'stories' && (
        <StoryForm
          story={record as StorySceneDefinition}
          isNew={isNew}
          allNpcs={allNpcs}
          allAnimals={allAnimals}
          adapter={adapter}
          onToast={onToast}
          onChange={onChangeRecord}
        />
      )}

      {category==='reactions' && <ReactionEditor key={isNew?'new':entryId} catalog={combat} rule={record as Reaction} isNew={isNew} update={onChangeRecord}/>}
      {category==='bosses' && combat?.elements?.length>0 && <BossElements catalog={combat} boss={record as BossDefinition} update={onChangeRecord}/>}
      {category === 'bosses' && (
        <BossForm
          boss={record as BossDefinition}
          isNew={isNew}
          allItems={allItems}
          onChange={onChangeRecord}
        />
      )}

      {category === 'regions' && (
        <RegionForm
          region={record as RegionDefinition}
          isNew={isNew}
          allItems={allItems}
          onChange={onChangeRecord}
        />
      )}

      <AnimationPlanSection category={category} meta={meta} onChangeMeta={onChangeMeta} />

      <ConceptArtSection
        category={category}
        entryId={entryId}
        meta={meta}
        manifest={manifest}
        adapter={adapter}
        onChangeMeta={onChangeMeta}
        onToast={onToast}
      />
    </div>
  );
}

function ItemForm({
  item,
  isNew,
  onChange,
}: {
  item: ItemDefinition;
  isNew: boolean;
  onChange: (next: ItemDefinition) => void;
}) {
  return (
    <section className="card">
      <h3 className="card-title">Thông số Item</h3>
      <div className="grid-3">
        <div className="field">
          <label>Tên hiển thị</label>
          <input
            className="input"
            value={item.displayName}
            onChange={(e) => {
              const displayName = e.target.value;
              onChange({
                ...item,
                displayName,
                ...(isNew && !item.itemId ? { itemId: slugifyId(displayName) } : {}),
              });
            }}
          />
        </div>
        <div className="field">
          <label>Item ID (khớp Unity)</label>
          <input
            className="input"
            disabled={!!item.toolStats} value={item.itemId}
            onChange={(e) => onChange({ ...item, itemId: e.target.value.trim() })}
          />
        </div>
        <div className="field">
          <label>Nhóm Item</label>
          <select
            className="select"
            disabled={!!item.toolStats} value={inferItemGroup(item)}
            onChange={(e) => {
              const group = e.target.value as ItemGroup;
              onChange({ ...item, group, isSeed: group === 'seed' ? true : item.isSeed });
            }}
          >
            {(Object.keys(ITEM_GROUP_LABELS) as ItemGroup[]).map((g) => (
              <option key={g} value={g}>
                {ITEM_GROUP_LABELS[g]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-3">
        <div className="field">
          <label>Giá mua (xu)</label>
          <input
            className="input"
            type="number"
            min={0}
            value={item.buyPrice ?? 0}
            onChange={(e) => onChange({ ...item, buyPrice: num(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Giá bán (xu)</label>
          <input
            className="input"
            type="number"
            min={0}
            value={item.sellPrice}
            onChange={(e) => onChange({ ...item, sellPrice: num(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Số lượng khởi đầu</label>
          <input
            className="input"
            type="number"
            min={0}
            value={item.initial}
            onChange={(e) => onChange({ ...item, initial: num(e.target.value) })}
          />
        </div>
      </div>

      <div className="grid-3">
        <div className="field">
          <label>Hồi HP</label>
          <input
            className="input"
            type="number"
            value={item.restoreHp}
            onChange={(e) => onChange({ ...item, restoreHp: num(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Hồi Thể lực (Stamina)</label>
          <input
            className="input"
            type="number"
            value={item.restoreStamina}
            onChange={(e) => onChange({ ...item, restoreStamina: num(e.target.value) })}
          />
        </div>
        <div className="field" style={{ justifyContent: 'flex-end' }}>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={item.isSeed}
              onChange={(e) => onChange({ ...item, isSeed: e.target.checked })}
            />
            Là hạt giống (isSeed)
          </label>
        </div>
      </div>
      {item.toolStats && <ToolStatsPanel stats={item.toolStats} onChange={toolStats=>onChange({...item,toolStats})} />}
    </section>
  );
}

function RecipeForm({
  recipe,
  isNew,
  allItems,
  onChange,
}: {
  recipe: RecipeDefinition;
  isNew: boolean;
  allItems: ItemDefinition[];
  onChange: (next: RecipeDefinition) => void;
}) {
  const [activeSlot, setActiveSlot] = useState(0);
  const isCook = recipe.kind === 1;
  const prefix = isCook ? 'cook_' : 'craft_';
  const itemNameMap = new Map(allItems.map((i) => [i.itemId, i.displayName]));
  const linked = !isNew && recipe.id.startsWith('craft_wear_');
  const grid = !isCook && !recipe.craftGrid && recipe.inputs.length<=9 ? gridFor(recipe.inputs) : normalizeCraftGrid(recipe.craftGrid);
  const currentSlot = grid[activeSlot];
  const stats = allItems.find(i=>i.itemId===recipe.outputItemId)?.toolStats;

  const updateInput = (index: number, patch: Partial<RecipeDefinition['inputs'][number]>) => {
    const inputs = recipe.inputs.map((row, idx) => (idx === index ? { ...row, ...patch } : row));
    onChange({ ...recipe, inputs });
  };

  const moveInput = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= recipe.inputs.length) return;
    const copy = [...recipe.inputs];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    onChange({ ...recipe, inputs: copy });
  };

  const updateGridSlot = (slotIdx: number, itemId: string, amount: number) => {
    const nextGrid = grid.map((s, idx) =>
      idx === slotIdx ? { itemId: itemId.trim(), amount: itemId.trim() ? Math.max(1, amount) : 0 } : s
    );
    const aggregated = aggregateGridToInputs(nextGrid, itemNameMap);
    onChange({
      ...recipe,
      craftShaped: recipe.craftShaped ?? true,
      craftGrid: nextGrid,
      inputs: aggregated,
    });
  };

  const clearGrid = () => {
    onChange({ ...recipe, craftGrid: emptyCraftGrid(), inputs: [] });
  };

  return (
    <section className="card">
      <h3 className="card-title">{isCook ? 'Công thức Nấu ăn (Theo thứ tự)' : 'Công thức Craft (Lưới 3×3)'}</h3>

      {linked && <p>Nguyên liệu sẽ đồng bộ với Trang phục khi lưu. Có thể thay Tơ Nhện Đường bằng cùng số lượng Chỉ Tre. Unity tính tổng nguyên liệu, không yêu cầu đúng vị trí.</p>}
      {!isCook && stats && <ToolStatsPanel stats={stats} />}
      {!isCook && !linked && <label>Nhóm chế tạo
        <select className="input" value={recipe.craftGroup??'base'} onChange={e=>onChange({...recipe,craftGroup:e.target.value as RecipeDefinition['craftGroup']})}>
          {Object.entries(editableCraftGroups).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select></label>}
      <div className={isCook ? 'grid-3' : 'grid-2'}>
        <div className="field">
          <label>Tên công thức</label>
          <input
            className="input"
            value={recipe.displayName}
            onChange={(e) => {
              const displayName = e.target.value;
              onChange({
                ...recipe,
                displayName,
                ...(isNew && !recipe.id ? { id: prefix + slugifyId(displayName) } : {}),
              });
            }}
          />
        </div>
        <div className="field">
          <label>Recipe ID</label>
          <input
            className="input"
            disabled={linked} value={recipe.id}
            onChange={(e) => onChange({ ...recipe, id: e.target.value.trim() })}
          />
        </div>
        {isCook && (
          <div className="field">
            <label>Nhóm món ăn</label>
            <select
              className="select"
              value={recipe.cookGroup ?? 'co_ban'}
              onChange={(e) => onChange({ ...recipe, cookGroup: e.target.value as CookGroup })}
            >
              {(Object.keys(COOK_GROUP_LABELS) as CookGroup[]).map((g) => (
                <option key={g} value={g}>
                  {COOK_GROUP_LABELS[g]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid-3">
        <div className="field">
          <label>Thời gian (giờ game)</label>
          <input
            className="input"
            type="number"
            step="0.5"
            min={0}
            value={recipe.hours}
            onChange={(e) => onChange({ ...recipe, hours: num(e.target.value, 1) })}
          />
        </div>
        <div className="field">
          <label>Dụng cụ yêu cầu (ID)</label>
          <input
            className="input"
            list="mlw-item-ids"
            placeholder="Trống = không cần"
            value={recipe.equipment}
            onChange={(e) => {
              const equipment = e.target.value.trim();
              onChange({
                ...recipe,
                equipment,
                equipmentName: itemNameMap.get(equipment) ?? recipe.equipmentName,
              });
            }}
          />
        </div>
        <div className="field">
          <label>Tên dụng cụ</label>
          <input
            className="input"
            value={recipe.equipmentName}
            onChange={(e) => onChange({ ...recipe, equipmentName: e.target.value })}
          />
        </div>
      </div>

      <div className="grid-3">
        <div className="field">
          <label>Item đầu ra (ID)</label>
          <input
            className="input"
            list="mlw-item-ids"
            disabled={linked} value={recipe.outputItemId}
            onChange={(e) => {
              const outputItemId = e.target.value.trim();
              onChange({
                ...recipe,
                outputItemId,
                outputName: itemNameMap.get(outputItemId) ?? recipe.outputName,
              });
            }}
          />
        </div>
        <div className="field">
          <label>Tên đầu ra</label>
          <input
            className="input"
            disabled={linked} value={recipe.outputName}
            onChange={(e) => onChange({ ...recipe, outputName: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Số lượng đầu ra</label>
          <input
            className="input"
            type="number"
            min={1}
            disabled={linked} value={recipe.outputQty}
            onChange={(e) => onChange({ ...recipe, outputQty: num(e.target.value, 1) })}
          />
        </div>
      </div>

      <div className="grid-3">
        <div className="field">
          <label>Giá bán (xu)</label>
          <input
            className="input"
            type="number"
            min={0}
            disabled={linked} value={recipe.sellPrice}
            onChange={(e) => onChange({ ...recipe, sellPrice: num(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Hồi HP</label>
          <input
            className="input"
            type="number"
            disabled={linked} value={recipe.restoreHp}
            onChange={(e) => onChange({ ...recipe, restoreHp: num(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Hồi Thể lực</label>
          <input
            className="input"
            type="number"
            disabled={linked} value={recipe.restoreStamina}
            onChange={(e) => onChange({ ...recipe, restoreStamina: num(e.target.value) })}
          />
        </div>
      </div>

      {!isCook ? (
        <div className="field" style={{ gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <label style={{ fontWeight: 600, color: 'var(--text)' }}>Lưới Craft 9 ô (3×3)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="checkbox-row" style={{ paddingTop: 0 }}>
                <input
                  type="checkbox"
                  disabled={linked} checked={recipe.craftShaped ?? true}
                  onChange={(e) => onChange({ ...recipe, craftShaped: e.target.checked })}
                />
                Yêu cầu đúng vị trí (Shaped)
              </label>
              <button type="button" className="btn btn-sm" onClick={clearGrid}>
                Xóa lưới
              </button>
            </div>
          </div>

          <div className="craft-layout">
            <div className="craft-grid">
              {grid.map((slot, idx) => {
                const label = slot.itemId ? itemNameMap.get(slot.itemId) ?? slot.itemId : '';
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`craft-cell ${activeSlot === idx ? 'active' : ''} ${slot.itemId ? 'filled' : ''}`}
                    onClick={() => setActiveSlot(idx)}
                  >
                    <span className="craft-slot-num">Ô {idx + 1}</span>
                    {slot.itemId && <span className="craft-slot-qty">×{slot.amount}</span>}
                    <span className="craft-slot-item">{label || 'Trống'}</span>
                  </button>
                );
              })}
            </div>

            <div className="craft-slot-editor">
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>Chỉnh Ô {activeSlot + 1}</div>
              <div className="field">
                <label>Item đặt vào ô</label>
                <input
                  className="input"
                  list="mlw-item-ids"
                  placeholder="Chọn hoặc nhập Item ID (vd: wood)"
                  value={currentSlot.itemId}
                  onChange={(e) => updateGridSlot(activeSlot, e.target.value, currentSlot.amount || 1)}
                />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Số lượng</label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    disabled={!currentSlot.itemId}
                    value={currentSlot.itemId ? currentSlot.amount : 0}
                    onChange={(e) => updateGridSlot(activeSlot, currentSlot.itemId, num(e.target.value, 1))}
                  />
                </div>
                <div className="field" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    disabled={!currentSlot.itemId}
                    onClick={() => updateGridSlot(activeSlot, '', 0)}
                  >
                    Xóa ô này
                  </button>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Tổng nguyên liệu tự đồng bộ sang Unity:{' '}
                {recipe.inputs.length > 0
                  ? recipe.inputs.map((i) => `${i.label || i.itemId} ×${i.amount}`).join(', ')
                  : 'Chưa có nguyên liệu'}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="field" style={{ gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <label style={{ fontWeight: 600, color: 'var(--text)' }}>Thứ tự nấu ăn ({recipe.inputs.length} bước)</label>
              <label className="checkbox-row" style={{ paddingTop: 0 }}>
                <input
                  type="checkbox"
                  checked={recipe.orderedSteps ?? true}
                  onChange={(e) => onChange({ ...recipe, orderedSteps: e.target.checked })}
                />
                Bắt buộc đúng thứ tự
              </label>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() =>
                onChange({
                  ...recipe,
                  orderedSteps: recipe.orderedSteps ?? true,
                  inputs: [...recipe.inputs, { itemId: '', alternatives: [], label: '', amount: 1, stepNote: '' }],
                })
              }
            >
              <Plus size={13} /> Thêm bước
            </button>
          </div>

          <div className="ingredient-list">
            {recipe.inputs.map((ing, idx) => (
              <div key={idx} className="cook-step-row">
                <div className="cook-step-top">
                  <span className="step-badge">Bước {idx + 1}</span>
                  <input
                    className="input"
                    list="mlw-item-ids"
                    placeholder="Item ID (vd: rice)"
                    value={ing.itemId}
                    onChange={(e) => {
                      const itemId = e.target.value.trim();
                      updateInput(idx, { itemId, label: itemNameMap.get(itemId) ?? ing.label });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Tên nguyên liệu"
                    value={ing.label}
                    onChange={(e) => updateInput(idx, { label: e.target.value })}
                  />
                  <input
                    className="input"
                    type="number"
                    min={1}
                    value={ing.amount}
                    onChange={(e) => updateInput(idx, { amount: num(e.target.value, 1) })}
                  />
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={idx === 0}
                      title="Đưa lên"
                      onClick={() => moveInput(idx, -1)}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={idx === recipe.inputs.length - 1}
                      title="Đưa xuống"
                      onClick={() => moveInput(idx, 1)}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        onChange({
                          ...recipe,
                          inputs: recipe.inputs.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <input
                  className="input"
                  placeholder="Thao tác bước này (vd: Cho vào nồi đun sôi, đảo đều, nêm gia vị...)"
                  value={ing.stepNote ?? ''}
                  onChange={(e) => updateInput(idx, { stepNote: e.target.value })}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <datalist id="mlw-item-ids">
        {allItems.map((i) => (
          <option key={i.itemId} value={i.itemId}>
            {i.displayName}
          </option>
        ))}
      </datalist>
    </section>
  );
}

function OutfitForm({
  all, items,
  outfit,
  isNew,
  onChange,
}: {
  all: OutfitDefinition[]; items: ItemDefinition[];
  outfit: OutfitDefinition;
  isNew: boolean;
  onChange: (next: OutfitDefinition) => void;
}) {
  return (
    <section className="card">
      <h3 className="card-title">Thông số Trang phục</h3>
      <div className="grid-2">
        <div className="field">
          <label>Tên trang phục</label>
          <input
            className="input"
            value={outfit.title}
            onChange={(e) => {
              const title = e.target.value;
              onChange({
                ...outfit,
                title,
                ...(isNew && !outfit.id ? { id: slugifyId(title) } : {}),
              });
            }}
          />
        </div>
        <div className="field">
          <label>Outfit ID</label>
          <input
            className="input"
            disabled={!isNew || !!outfit.pieces}
            value={outfit.id}
            onChange={(e) => onChange({ ...outfit, id: e.target.value.trim() })}
          />
        </div>
      </div>

      <Wardrobe key={outfit.id} {...{all, items, outfit, onChange}} />
      {!outfit.pieces && <div className="grid-3">
        <div className="field">
          <label>Màu áo (topColor)</label>
          <div className="color-row">
            <input
              className="color-picker"
              type="color"
              value={outfit.topColor || '#5878a6'}
              onChange={(e) => onChange({ ...outfit, topColor: e.target.value })}
            />
            <input
              className="input"
              value={outfit.topColor}
              onChange={(e) => onChange({ ...outfit, topColor: e.target.value })}
            />
          </div>
        </div>
        <div className="field">
          <label>Màu quần (bottomColor)</label>
          <div className="color-row">
            <input
              className="color-picker"
              type="color"
              value={outfit.bottomColor || '#a4533b'}
              onChange={(e) => onChange({ ...outfit, bottomColor: e.target.value })}
            />
            <input
              className="input"
              value={outfit.bottomColor}
              onChange={(e) => onChange({ ...outfit, bottomColor: e.target.value })}
            />
          </div>
        </div>
      </div>}
        <div className="field"><label>Mũ / Phụ kiện đầu (hatKey)</label>
          <input
            className="input"
            placeholder="vd: hat_nonla (để trống = không đội)"
            value={outfit.hatKey}
            onChange={(e) => onChange({ ...outfit, hatKey: e.target.value.trim() })}
          />
        </div>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={outfit.useDefaultTint}
          onChange={(e) => onChange({ ...outfit, useDefaultTint: e.target.checked })}
        />
        Dùng màu gốc của texture (không phủ tint màu)
      </label>
    </section>
  );
}

function NpcForm({
  npc,
  isNew,
  onChange,
}: {
  npc: NpcDefinition;
  isNew: boolean;
  onChange: (next: NpcDefinition) => void;
}) {
  return (
    <section className="card">
      <h3 className="card-title">Thông số NPC</h3>
      <div className="grid-3">
        <div className="field">
          <label>Tên NPC</label>
          <input
            className="input"
            value={npc.name}
            onChange={(e) => {
              const name = e.target.value;
              onChange({
                ...npc,
                name,
                ...(isNew && !npc.id ? { id: slugifyId(name) } : {}),
              });
            }}
          />
        </div>
        <div className="field">
          <label>NPC ID</label>
          <input
            className="input"
            value={npc.id}
            onChange={(e) => onChange({ ...npc, id: e.target.value.trim() })}
          />
        </div>
        <div className="field">
          <label>Vai trò</label>
          <input
            className="input"
            value={npc.role}
            onChange={(e) => onChange({ ...npc, role: e.target.value })}
          />
        </div>
      </div>

      <div className="grid-2">
        <div className="grid-2">
          <div className="field">
            <label>Nhà X</label>
            <input
              className="input"
              type="number"
              value={npc.homeX}
              onChange={(e) => onChange({ ...npc, homeX: num(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>Nhà Y</label>
            <input
              className="input"
              type="number"
              value={npc.homeY}
              onChange={(e) => onChange({ ...npc, homeY: num(e.target.value) })}
            />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Chỗ làm X</label>
            <input
              className="input"
              type="number"
              value={npc.workX}
              onChange={(e) => onChange({ ...npc, workX: num(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>Chỗ làm Y</label>
            <input
              className="input"
              type="number"
              value={npc.workY}
              onChange={(e) => onChange({ ...npc, workY: num(e.target.value) })}
            />
          </div>
        </div>
      </div>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={npc.isShopkeeper}
          onChange={(e) => onChange({ ...npc, isShopkeeper: e.target.checked })}
        />
        Là chủ tiệm tạp hóa (isShopkeeper)
      </label>

      <div className="field">
        <label>Mẹo / Gợi ý thiên nhiên (Tip)</label>
        <textarea
          className="textarea"
          value={npc.tip}
          onChange={(e) => onChange({ ...npc, tip: e.target.value })}
        />
      </div>

      <div className="field">
        <label>Lời thoại (mỗi dòng 1 câu)</label>
        <textarea
          className="textarea"
          value={npc.dialogLines.join('\n')}
          onChange={(e) =>
            onChange({
              ...npc,
              dialogLines: e.target.value.split('\n').filter((line) => line.trim().length > 0),
            })
          }
        />
      </div>
    </section>
  );
}

function AnimalForm({
  animal,
  isNew,
  allItems,
  onChange,
}: {
  animal: AnimalDefinition;
  isNew: boolean;
  allItems: ItemDefinition[];
  onChange: (next: AnimalDefinition) => void;
}) {
  return (
    <section className="card">
      <h3 className="card-title">Thông số Động vật & Côn trùng</h3>
      <div className="grid-3">
        <div className="field">
          <label>Tên hiển thị</label>
          <input
            className="input"
            value={animal.displayName}
            onChange={(e) => {
              const displayName = e.target.value;
              onChange({
                ...animal,
                displayName,
                ...(isNew && !animal.species ? { species: slugifyId(displayName) } : {}),
              });
            }}
          />
        </div>
        <div className="field">
          <label>Mã loài (species)</label>
          <input
            className="input"
            value={animal.species}
            onChange={(e) => onChange({ ...animal, species: e.target.value.trim() })}
          />
        </div>
        <div className="field">
          <label>Phân loại</label>
          <select
            className="select"
            value={animal.kind ?? 'animal'}
            onChange={(e) => onChange({ ...animal, kind: e.target.value as AnimalKind })}
          >
            {(Object.keys(ANIMAL_KIND_LABELS) as AnimalKind[]).map((k) => (
              <option key={k} value={k}>
                {ANIMAL_KIND_LABELS[k]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Dòng tương tác (Prompt)</label>
        <input
          className="input"
          placeholder="[E] Vuốt ve..."
          value={animal.prompt}
          onChange={(e) => onChange({ ...animal, prompt: e.target.value })}
        />
      </div>

      <div className="grid-3">
        <div className="field">
          <label>Bán kính đi lại</label>
          <input
            className="input"
            type="number"
            step="0.1"
            min={0.1}
            value={animal.wanderRadius}
            onChange={(e) => onChange({ ...animal, wanderRadius: num(e.target.value, 2.5) })}
          />
        </div>
        <div className="field">
          <label>Tốc độ di chuyển</label>
          <input
            className="input"
            type="number"
            step="0.1"
            min={0.1}
            value={animal.moveSpeed}
            onChange={(e) => onChange({ ...animal, moveSpeed: num(e.target.value, 1.3) })}
          />
        </div>
        <div className="field">
          <label>Vật phẩm rơi (dropItemId)</label>
          <input
            className="input"
            list="mlw-animal-drops"
            placeholder="vd: egg"
            value={animal.dropItemId}
            onChange={(e) => onChange({ ...animal, dropItemId: e.target.value.trim() })}
          />
          <datalist id="mlw-animal-drops">
            {allItems.map((i) => (
              <option key={i.itemId} value={i.itemId}>
                {i.displayName}
              </option>
            ))}
          </datalist>
        </div>
      </div>

      <div className="grid-3">
        <div className="field">
          <label>Tin cậy khởi đầu</label>
          <input
            className="input"
            type="number"
            min={0}
            max={100}
            value={animal.initialTrust}
            onChange={(e) => onChange({ ...animal, initialTrust: num(e.target.value, 30) })}
          />
        </div>
        <div className="field">
          <label>Tăng tin cậy / ngày</label>
          <input
            className="input"
            type="number"
            min={0}
            value={animal.petTrustGain}
            onChange={(e) => onChange({ ...animal, petTrustGain: num(e.target.value, 5) })}
          />
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Hồi HP</label>
            <input
              className="input"
              type="number"
              value={animal.restoreHp}
              onChange={(e) => onChange({ ...animal, restoreHp: num(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>Stamina</label>
            <input
              className="input"
              type="number"
              value={animal.restoreStamina}
              onChange={(e) => onChange({ ...animal, restoreStamina: num(e.target.value) })}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const EMOTIONS: DialogueEmotion[] = ['binh_thuong', 'vui', 'ngac_nhien', 'buon', 'tuc_gian', 'suy_nghi'];

function StoryForm({
  story,
  isNew,
  allNpcs,
  allAnimals,
  adapter,
  onToast,
  onChange,
}: {
  story: StorySceneDefinition;
  isNew: boolean;
  allNpcs: NpcDefinition[];
  allAnimals: AnimalDefinition[];
  adapter: StorageAdapter | null;
  onToast: (msg: string, isError?: boolean) => void;
  onChange: (next: StorySceneDefinition) => void;
}) {
  const speakers = [
    { id: 'player', name: 'Nhân vật chính (Player)' },
    { id: 'narrator', name: 'Dẫn chuyện' },
    ...allNpcs.map((n) => ({ id: `npc:${n.id}`, name: `NPC · ${n.name}` })),
    ...allAnimals.map((a) => ({ id: `animal:${a.species}`, name: `Sinh vật · ${a.displayName}` })),
  ];

  const speakerNameById = new Map<string, string>([
    ['player', 'Nhân vật chính'],
    ['narrator', 'Dẫn chuyện'],
    ...allNpcs.map((n) => [`npc:${n.id}`, n.name] as const),
    ...allAnimals.map((a) => [`animal:${a.species}`, a.displayName] as const),
  ]);

  const updateLine = (index: number, patch: Partial<StorySceneDefinition['lines'][number]>) => {
    onChange({
      ...story,
      lines: story.lines.map((row, idx) => (idx === index ? { ...row, ...patch } : row)),
    });
  };

  const moveLine = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= story.lines.length) return;
    const copy = [...story.lines];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    onChange({ ...story, lines: copy });
  };

  return (
    <>
      <StoryBookView
        storyId={story.id}
        pages={story.pages ?? []}
        adapter={adapter}
        onChangePages={(pages) => onChange({ ...story, pages })}
        onToast={onToast}
      />

      <section className="card">
        <h3 className="card-title">Thông tin Cảnh cốt truyện</h3>
        <div className="grid-3">
          <div className="field">
            <label>Chương / Nhóm</label>
            <input
              className="input"
              placeholder="vd: Chương 1, Sự kiện mùa xuân"
              value={story.chapter}
              onChange={(e) => onChange({ ...story, chapter: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Tiêu đề cảnh</label>
            <input
              className="input"
              value={story.title}
              onChange={(e) => {
                const title = e.target.value;
                onChange({
                  ...story,
                  title,
                  ...(isNew && !story.id ? { id: slugifyId(title) } : {}),
                });
              }}
            />
          </div>
          <div className="field">
            <label>Scene ID</label>
            <input
              className="input"
              value={story.id}
              onChange={(e) => onChange({ ...story, id: e.target.value.trim() })}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Bối cảnh / Địa điểm</label>
            <input
              className="input"
              placeholder="vd: Sân Nhà Tranh, Bờ Ao, Rừng Cổ"
              value={story.location}
              onChange={(e) => onChange({ ...story, location: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Điều kiện kích hoạt (Trigger)</label>
            <input
              className="input"
              placeholder="vd: Ngày 1 sáng, hoặc sau khi gặp Cô Mai"
              value={story.trigger}
              onChange={(e) => onChange({ ...story, trigger: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label>Tóm tắt diễn biến</label>
          <textarea
            className="textarea"
            placeholder="Mục đích của cảnh này, diễn biến chính, phần thưởng hoặc mở khóa sau cảnh..."
            value={story.summary}
            onChange={(e) => onChange({ ...story, summary: e.target.value })}
          />
        </div>
      </section>

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <h3 className="card-title">Kịch bản thoại ({story.lines.length} câu)</h3>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() =>
              onChange({
                ...story,
                lines: [
                  ...story.lines,
                  { speakerId: 'player', speakerName: 'Nhân vật chính', emotion: 'binh_thuong', text: '' },
                ],
              })
            }
          >
            <Plus size={13} /> Thêm câu thoại
          </button>
        </div>

        <div className="dialogue-list">
          {story.lines.map((line, idx) => (
            <div key={idx} className="dialogue-item">
              <div className="dialogue-row-top">
                <select
                  className="select"
                  value={speakers.some((s) => s.id === line.speakerId) ? line.speakerId : 'custom'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      updateLine(idx, { speakerId: 'custom', speakerName: '' });
                    } else {
                      updateLine(idx, {
                        speakerId: val,
                        speakerName: speakerNameById.get(val) ?? val,
                      });
                    }
                  }}
                >
                  {speakers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                  <option value="custom">Nhân vật khác (tự nhập)...</option>
                </select>

                <select
                  className="select"
                  value={line.emotion}
                  onChange={(e) => updateLine(idx, { emotion: e.target.value as DialogueEmotion })}
                >
                  {EMOTIONS.map((em) => (
                    <option key={em} value={em}>
                      {EMOTION_LABELS[em]}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={idx === 0}
                    title="Đưa lên"
                    onClick={() => moveLine(idx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={idx === story.lines.length - 1}
                    title="Đưa xuống"
                    onClick={() => moveLine(idx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    title="Xóa câu thoại"
                    onClick={() =>
                      onChange({
                        ...story,
                        lines: story.lines.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {!speakers.some((s) => s.id === line.speakerId) && (
                <input
                  className="input"
                  placeholder="Tên nhân vật nói..."
                  value={line.speakerName}
                  onChange={(e) => updateLine(idx, { speakerName: e.target.value })}
                />
              )}

              <textarea
                className="textarea"
                style={{ minHeight: 58 }}
                placeholder={`Lời thoại #${idx + 1}...`}
                value={line.text}
                onChange={(e) => updateLine(idx, { text: e.target.value })}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function BossForm({
  boss,
  isNew,
  allItems,
  onChange,
}: {
  boss: BossDefinition;
  isNew: boolean;
  allItems: ItemDefinition[];
  onChange: (next: BossDefinition) => void;
}) {
  const updatePhase = (idx: number, patch: Partial<BossDefinition['phases'][number]>) => {
    onChange({
      ...boss,
      phases: boss.phases.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  };

  const updateSkill = (idx: number, patch: Partial<BossDefinition['skills'][number]>) => {
    onChange({
      ...boss,
      skills: boss.skills.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  };

  return (
    <>
      <section className="card">
        <h3 className="card-title">Thông tin Boss & Cốt truyện</h3>
        <div className="grid-3">
          <div className="field">
            <label>Tên Boss</label>
            <input
              className="input"
              value={boss.name}
              onChange={(e) => {
                const name = e.target.value;
                onChange({
                  ...boss,
                  name,
                  ...(isNew && !boss.id ? { id: 'boss_' + slugifyId(name) } : {}),
                });
              }}
            />
          </div>
          <div className="field">
            <label>Boss ID</label>
            <input
              className="input"
              value={boss.id}
              onChange={(e) => onChange({ ...boss, id: e.target.value.trim() })}
            />
          </div>
          <div className="field">
            <label>Cấp bậc</label>
            <select
              className="select"
              value={boss.tier}
              onChange={(e) => onChange({ ...boss, tier: e.target.value as BossTier })}
            >
              {(Object.keys(BOSS_TIER_LABELS) as BossTier[]).map((t) => (
                <option key={t} value={t}>
                  {BOSS_TIER_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-3">
          <div className="field">
            <label>Danh hiệu</label>
            <input
              className="input"
              placeholder="vd: Kẻ Gác Rễ Ngàn Năm"
              value={boss.title}
              onChange={(e) => onChange({ ...boss, title: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Khu vực / Thời tiết xuất hiện</label>
            <input
              className="input"
              placeholder="vd: Đấu Trường Rừng Cổ, Đêm Tuyết Rơi"
              value={boss.region}
              onChange={(e) => onChange({ ...boss, region: e.target.value })}
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Max HP</label>
              <input
                className="input"
                type="number"
                min={1}
                value={boss.maxHp}
                onChange={(e) => onChange({ ...boss, maxHp: num(e.target.value, 500) })}
              />
            </div>
            <div className="field">
              <label>Tốc độ</label>
              <input
                className="input"
                type="number"
                step="0.1"
                min={0.1}
                value={boss.moveSpeed}
                onChange={(e) => onChange({ ...boss, moveSpeed: num(e.target.value, 1.5) })}
              />
            </div>
          </div>
        </div>

        <div className="field">
          <label>Cốt truyện / Chấp niệm (Lore)</label>
          <textarea
            className="textarea"
            placeholder="Nguồn gốc sinh thái, bi kịch hoặc chấp niệm của Boss..."
            value={boss.lore}
            onChange={(e) => onChange({ ...boss, lore: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Chiến lợi phẩm rơi ra (Item IDs, cách nhau bằng dấu phẩy)</label>
          <input
            className="input"
            list="mlw-boss-drops"
            placeholder="vd: hollowroot_core, ancient_bark, essence"
            value={boss.dropItemIds.join(', ')}
            onChange={(e) =>
              onChange({
                ...boss,
                dropItemIds: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
          <datalist id="mlw-boss-drops">
            {allItems.map((i) => (
              <option key={i.itemId} value={i.itemId}>
                {i.displayName}
              </option>
            ))}
          </datalist>
        </div>
      </section>

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <h3 className="card-title">Các Phase & Chuyển dạng ({boss.phases.length})</h3>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() =>
              onChange({
                ...boss,
                phases: [
                  ...boss.phases,
                  {
                    phaseNumber: boss.phases.length + 1,
                    hpThresholdPercent: Math.max(10, 100 - boss.phases.length * 35),
                    formName: '',
                    formDescription: '',
                    specialRule: '',
                  },
                ],
              })
            }
          >
            <Plus size={13} /> Thêm Phase
          </button>
        </div>

        <div className="dialogue-list">
          {boss.phases.map((p, idx) => (
            <div key={idx} className="dialogue-item">
              <div className="grid-3">
                <div className="field">
                  <label>Phase #</label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    value={p.phaseNumber}
                    onChange={(e) => updatePhase(idx, { phaseNumber: num(e.target.value, idx + 1) })}
                  />
                </div>
                <div className="field">
                  <label>Mốc kích hoạt (% HP)</label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    max={100}
                    value={p.hpThresholdPercent}
                    onChange={(e) => updatePhase(idx, { hpThresholdPercent: num(e.target.value, 50) })}
                  />
                </div>
                <div className="field">
                  <label>Tên hình thái / Chuyển dạng</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      className="input"
                      placeholder="vd: Nứt Vỏ · Lộ Lõi Xanh"
                      value={p.formName}
                      onChange={(e) => updatePhase(idx, { formName: e.target.value })}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        onChange({ ...boss, phases: boss.phases.filter((_, i) => i !== idx) })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
              <input
                className="input"
                placeholder="Mô tả chuyển dạng ngoại hình..."
                value={p.formDescription}
                onChange={(e) => updatePhase(idx, { formDescription: e.target.value })}
              />
              <input
                className="input"
                placeholder="Luật đặc biệt / Cách khắc chế trong Phase này..."
                value={p.specialRule}
                onChange={(e) => updatePhase(idx, { specialRule: e.target.value })}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <h3 className="card-title">Bộ Skill Boss ({boss.skills.length} chiêu · khớp Hollowroot.json)</h3>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() =>
              onChange({
                ...boss,
                skills: [
                  ...boss.skills,
                  {
                    id: `SKILL_${String(boss.skills.length + 1).padStart(2, '0')}`,
                    name: '',
                    minPhase: 1,
                    shape: 'circle',
                    minRange: 0,
                    maxRange: 90,
                    telegraph: 0.7,
                    active: 0.25,
                    recovery: 0.9,
                    cooldown: 4.0,
                    radius: 50,
                    width: 0,
                    length: 0,
                    baseDamage: 28,
                    effectNote: '',
                  },
                ],
              })
            }
          >
            <Plus size={13} /> Thêm Skill
          </button>
        </div>

        <div className="dialogue-list">
          {boss.skills.map((sk, idx) => (
            <div key={idx} className="dialogue-item">
              <div className="grid-3">
                <div className="field">
                  <label>Tên Skill</label>
                  <input
                    className="input"
                    value={sk.name}
                    onChange={(e) => updateSkill(idx, { name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Skill ID</label>
                  <input
                    className="input"
                    value={sk.id}
                    onChange={(e) => updateSkill(idx, { id: e.target.value.trim() })}
                  />
                </div>
                <div className="field">
                  <label>Hình dạng (Shape)</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <select
                      className="select"
                      value={sk.shape}
                      onChange={(e) => updateSkill(idx, { shape: e.target.value as BossSkillShape })}
                    >
                      {(Object.keys(BOSS_SHAPE_LABELS) as BossSkillShape[]).map((sh) => (
                        <option key={sh} value={sh}>
                          {BOSS_SHAPE_LABELS[sh]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        onChange({ ...boss, skills: boss.skills.filter((_, i) => i !== idx) })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid-3">
                <div className="grid-2">
                  <div className="field">
                    <label>Min Phase</label>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      value={sk.minPhase}
                      onChange={(e) => updateSkill(idx, { minPhase: num(e.target.value, 1) })}
                    />
                  </div>
                  <div className="field">
                    <label>Sát thương</label>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      value={sk.baseDamage}
                      onChange={(e) => updateSkill(idx, { baseDamage: num(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="field">
                    <label>Telegraph (s)</label>
                    <input
                      className="input"
                      type="number"
                      step="0.05"
                      min={0}
                      value={sk.telegraph}
                      onChange={(e) => updateSkill(idx, { telegraph: num(e.target.value) })}
                    />
                  </div>
                  <div className="field">
                    <label>Cooldown (s)</label>
                    <input
                      className="input"
                      type="number"
                      step="0.1"
                      min={0}
                      value={sk.cooldown}
                      onChange={(e) => updateSkill(idx, { cooldown: num(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="field">
                    <label>Radius</label>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      value={sk.radius}
                      onChange={(e) => updateSkill(idx, { radius: num(e.target.value) })}
                    />
                  </div>
                  <div className="field">
                    <label>Max Range</label>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      value={sk.maxRange}
                      onChange={(e) => updateSkill(idx, { maxRange: num(e.target.value) })}
                    />
                  </div>
                </div>
              </div>

              <input
                className="input"
                placeholder="Ghi chú hiệu ứng & cách né / khắc chế..."
                value={sk.effectNote ?? ''}
                onChange={(e) => updateSkill(idx, { effectNote: e.target.value })}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function RegionForm({
  region,
  isNew,
  allItems,
  onChange,
}: {
  region: RegionDefinition;
  isNew: boolean;
  allItems: ItemDefinition[];
  onChange: (next: RegionDefinition) => void;
}) {
  return (
    <section className="card">
      <h3 className="card-title">Thông tin Vùng đất (Biome)</h3>
      <div className="grid-3">
        <div className="field">
          <label>Tên vùng đất</label>
          <input
            className="input"
            value={region.name}
            onChange={(e) => {
              const name = e.target.value;
              onChange({
                ...region,
                name,
                ...(isNew && !region.id ? { id: 'region_' + slugifyId(name) } : {}),
              });
            }}
          />
        </div>
        <div className="field">
          <label>Region ID</label>
          <input
            className="input"
            value={region.id}
            onChange={(e) => onChange({ ...region, id: e.target.value.trim() })}
          />
        </div>
        <div className="field">
          <label>Cấp độ vùng</label>
          <select
            className="select"
            value={region.tier}
            onChange={(e) => onChange({ ...region, tier: e.target.value as RegionTier })}
          >
            {(Object.keys(REGION_TIER_LABELS) as RegionTier[]).map((t) => (
              <option key={t} value={t}>
                {REGION_TIER_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label>Bậc trang bị khuyến nghị</label>
          <input
            className="input"
            placeholder="vd: Bậc 3 · Sắt & Gỗ Thiết Mộc"
            value={region.recommendedGearTier}
            onChange={(e) => onChange({ ...region, recommendedGearTier: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Điều kiện mở khóa</label>
          <input
            className="input"
            placeholder="vd: Hạ Boss Hollowroot hoặc rèn Cuốc Đồng"
            value={region.unlockCondition}
            onChange={(e) => onChange({ ...region, unlockCondition: e.target.value })}
          />
        </div>
      </div>

      <div className="field">
        <label>Thời tiết đặc trưng (cách nhau bằng dấu phẩy)</label>
        <input
          className="input"
          placeholder="vd: Nắng, Mưa rào, Sương mù, Tuyết rơi"
          value={region.weatherModes.join(', ')}
          onChange={(e) =>
            onChange({
              ...region,
              weatherModes: e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
      </div>

      <div className="field">
        <label>Mô tả bối cảnh & Quy luật sinh thái</label>
        <textarea
          className="textarea"
          value={region.description}
          onChange={(e) => onChange({ ...region, description: e.target.value })}
        />
      </div>

      <div className="field">
        <label>Tài nguyên & Khoáng thạch trong vùng (Item IDs, cách nhau bằng dấu phẩy)</label>
        <input
          className="input"
          list="mlw-region-items"
          value={region.resources.join(', ')}
          onChange={(e) =>
            onChange({
              ...region,
              resources: e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
        <datalist id="mlw-region-items">
          {allItems.map((i) => (
            <option key={i.itemId} value={i.itemId}>
              {i.displayName}
            </option>
          ))}
        </datalist>
      </div>

      <div className="field">
        <label>Boss thuộc vùng này (Boss IDs, cách nhau bằng dấu phẩy)</label>
        <input
          className="input"
          placeholder="vd: boss_hollowroot, boss_thorn_orb"
          value={region.bossIds.join(', ')}
          onChange={(e) =>
            onChange({
              ...region,
              bossIds: e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
      </div>
    </section>
  );
}
