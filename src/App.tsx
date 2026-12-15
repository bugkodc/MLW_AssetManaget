import type {Reaction} from './types/schema';
import {checkRules} from './utils/reactions';
import {editableCraftGroups,craftGroups,linkedOutfit,syncOutfit,syncRecipe} from './utils/clothingCraft';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Github, Image as ImageIcon, Plus, Search } from 'lucide-react';
import { GitHubStorageAdapter } from './adapters/githubAdapter';
import { isLocalApiAvailable, LocalStorageAdapter } from './adapters/localAdapter';
import {
  clearGitHubConfig,
  loadSavedGitHubConfig,
  saveGitHubConfig,
  type GitHubConfig,
  type StorageAdapter,
} from './adapters/storage';
import { DetailEditor, type EditableRecord } from './components/DetailEditor';
import { GitHubModal } from './components/GitHubModal';
import { Sidebar } from './components/Sidebar';
import {
  ANIMAL_KIND_LABELS,
  BOSS_TIER_LABELS,
  CATEGORY_LABELS,
  COOK_GROUP_LABELS,
  defaultMetaEntry,
  inferItemGroup,
  ITEM_GROUP_LABELS,
  metaKey,
  REGION_TIER_LABELS,
  STATUS_LABELS,
  type AnimalDefinition,
  type AnimalKind,
  type BossDefinition,
  type BossTier,
  type CategoryId,
  type ConceptMetaEntry,
  type CookGroup,
  type DatasetKey,
  type ItemDefinition,
  type ItemGroup,
  type NpcDefinition,
  type OutfitDefinition,
  type ProductionStatus,
  type RecipeDefinition,
  type RegionDefinition,
  type RegionTier,
  type StorySceneDefinition,
  type StudioBundle,
} from './types/schema';
import {
  datasetPayloadForCategory,
  downloadJson,
  exportFilenameForCategory,
  validateAnimal,
  validateBoss,
  validateItem,
  validateNpc,
  validateOutfit,
  validateRecipe,
  validateRegion,
  validateStory,
} from './utils/validation';

interface ListRow {
  id: string;
  title: string;
  subtitle: string;
  groupKey?: string;
  record: EditableRecord;
}

function createBlankRecord(category: CategoryId, presetGroup?: string): EditableRecord {
  switch (category) {
    case 'items': {
      const group = (presetGroup as ItemGroup | undefined) ?? 'material';
      return {
        itemId: '',
        displayName: '',
        group,
        initial: 0,
        buyPrice: 0,
        sellPrice: 10,
        restoreHp: 0,
        restoreStamina: 0,
        isSeed: group === 'seed',
      } satisfies ItemDefinition;
    }
    case 'cook':
      return {
        id: '',
        displayName: '',
        cookGroup: (presetGroup as CookGroup | undefined) ?? 'co_ban',
        equipment: 'clay_pot',
        equipmentName: 'Nồi đất',
        kind: 1,
        hours: 1,
        orderedSteps: true,
        inputs: [{ itemId: '', alternatives: [], label: '', amount: 1, stepNote: '' }],
        outputItemId: '',
        outputName: '',
        outputQty: 1,
        sellPrice: 20,
        restoreHp: 20,
        restoreStamina: 40,
      } satisfies RecipeDefinition;
    case 'craft':
      return {
        id: '',
        displayName: '',
        equipment: '',
        equipmentName: '',
        kind: 0,
        craftGroup: presetGroup && Object.hasOwn(editableCraftGroups,presetGroup) ? presetGroup as keyof typeof editableCraftGroups : 'base',
        hours: 1,
        craftShaped: true,
        craftGrid: Array.from({ length: 9 }, () => ({ itemId: '', amount: 0 })),
        inputs: [],
        outputItemId: '',
        outputName: '',
        outputQty: 1,
        sellPrice: 15,
        restoreHp: 0,
        restoreStamina: 0,
      } satisfies RecipeDefinition;
    case 'outfits':
      return {
        id: '',
        title: '',
        topColor: '#5878a6',
        bottomColor: '#4a5b3c',
        hatKey: '',
        useDefaultTint: false,
      } satisfies OutfitDefinition;
    case 'npcs':
      return {
        id: '',
        name: '',
        role: '',
        isShopkeeper: false,
        homeX: 12,
        homeY: 12,
        workX: 16,
        workY: 12,
        tip: '',
        dialogLines: [],
      } satisfies NpcDefinition;
    case 'animals':
      return {
        species: '',
        displayName: '',
        kind: (presetGroup as AnimalKind | undefined) ?? 'animal',
        prompt: '[E] Vuốt ve',
        wanderRadius: 2.5,
        moveSpeed: 1.3,
        initialTrust: 30,
        petTrustGain: 5,
        restoreHp: 2,
        restoreStamina: 5,
        dropItemId: '',
      } satisfies AnimalDefinition;
    case 'stories':
      return {
        id: '',
        chapter: 'Chương 1',
        title: '',
        location: '',
        trigger: '',
        summary: '',
        lines: [{ speakerId: 'player', speakerName: 'Nhân vật chính', emotion: 'binh_thuong', text: '' }],
      } satisfies StorySceneDefinition;
    case 'bosses':
      return {
        id: '',
        name: '',
        title: '',
        region: 'Rừng Cổ',
        tier: (presetGroup as BossTier | undefined) ?? 'main_boss',
        maxHp: 800,
        moveSpeed: 1.6,
        lore: '',
        dropItemIds: [],
        phases: [
          {
            phaseNumber: 1,
            hpThresholdPercent: 100,
            formName: 'Dạng Khởi Đầu',
            formDescription: '',
            specialRule: '',
          },
        ],
        skills: [
          {
            id: 'SKILL_01',
            name: 'Đòn Chính',
            minPhase: 1,
            shape: 'arc',
            minRange: 0,
            maxRange: 70,
            telegraph: 0.65,
            active: 0.2,
            recovery: 0.95,
            cooldown: 3.0,
            radius: 60,
            width: 0,
            length: 0,
            baseDamage: 25,
            effectNote: '',
          },
        ],
      } satisfies BossDefinition;
    case 'reactions': return {id:'',name:'',effect:'',inputs:['fire','water'],links:[]} satisfies Reaction;
    case 'regions':
      return {
        id: '',
        name: '',
        tier: (presetGroup as RegionTier | undefined) ?? 'vung_1_khoi_dau',
        recommendedGearTier: 'Bậc 1 · Gỗ & Đá',
        weatherModes: ['Nắng', 'Mưa'],
        unlockCondition: '',
        description: '',
        resources: [],
        bossIds: [],
      } satisfies RegionDefinition;
  }
}

export function App() {
  const [hasLocalApi, setHasLocalApi] = useState(false);
  const [ghConfig, setGhConfig] = useState<GitHubConfig | null>(() => loadSavedGitHubConfig());
  const [adapter, setAdapter] = useState<StorageAdapter | null>(null);
  const [bundle, setBundle] = useState<StudioBundle | null>(null);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState<CategoryId>('items');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductionStatus>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);

  const [draft, setDraft] = useState<EditableRecord | null>(null);
  const [draftMeta, setDraftMeta] = useState<ConceptMetaEntry>(defaultMetaEntry());
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [showGhModal, setShowGhModal] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const showToast = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3200);
  }, []);

  const loadFromAdapter = useCallback(
    async (target: StorageAdapter) => {
      setLoading(true);
      try {
        const data = await target.loadBundle();
        setAdapter(target);
        setBundle(data);
        setSelectedId(null);
        setDraft(null);
        setIsNew(false);
        setDirty(false);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không tải được dữ liệu', true);
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const localOk = await isLocalApiAvailable();
      if (!active) return;
      setHasLocalApi(localOk);
      if (localOk) {
        await loadFromAdapter(new LocalStorageAdapter());
      } else {
        const saved = loadSavedGitHubConfig();
        if (saved) {
          await loadFromAdapter(new GitHubStorageAdapter(saved));
        } else {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [loadFromAdapter]);

  const counts = useMemo<Record<CategoryId, number>>(() => {
    if (!bundle) return { items: 0, cook: 0, craft: 0, outfits: 0, npcs: 0, animals: 0, bosses: 0, regions: 0, reactions:0, stories: 0 };
    return {
      items: bundle.items.items.length,
      cook: bundle.recipes.recipes.filter((r) => r.kind === 1).length,
      craft: bundle.recipes.recipes.filter((r) => r.kind === 0).length,
      outfits: bundle.outfits.outfits.length,
      npcs: bundle.npcs.npcs.length,
      animals: bundle.animals.animals.length,
      bosses: bundle.bosses?.bosses?.length ?? 0,
      reactions: bundle.reactions?.reactions.length ?? 0,
      regions: bundle.regions?.regions?.length ?? 0,
      stories: bundle.stories?.stories?.length ?? 0,
    };
  }, [bundle]);

  const rows = useMemo<ListRow[]>(() => {
    if (!bundle) return [];
    let list: ListRow[];
    switch (category) {
      case 'items':
        list = bundle.items.items.map((x) => ({
          id: x.itemId,
          title: x.displayName,
          subtitle: `Bán ${x.sellPrice} xu${x.restoreStamina ? ` · +${x.restoreStamina} TL` : ''}`,
          groupKey: inferItemGroup(x),
          record: x,
        }));
        break;
      case 'cook':
        list = bundle.recipes.recipes
          .filter((r) => r.kind === 1)
          .map((x) => ({
            id: x.id,
            title: x.displayName,
            subtitle: `${x.hours}h · Bán ${x.sellPrice} xu · +${x.restoreStamina} TL`,
            groupKey: x.cookGroup ?? 'co_ban',
            record: x,
          }));
        break;
      case 'craft':
        list = bundle.recipes.recipes
          .filter((r) => r.kind === 0)
          .map((x) => ({
            id: x.id,
            title: x.displayName,
            subtitle: `${x.hours}h · ${x.inputs.length} nguyên liệu`,
            groupKey: x.craftGroup ?? 'base',
            record: x,
          }));
        break;
      case 'outfits':
        list = bundle.outfits.outfits.map((x) => ({
          id: x.id,
          title: x.title,
          subtitle: x.pieces ? `Bậc ${x.tier} · ${x.pieces.length} món` : x.hatKey ? `Mũ: ${x.hatKey}` : 'Không mũ',
          record: x,
        }));
        break;
      case 'npcs':
        list = bundle.npcs.npcs.map((x) => ({
          id: x.id,
          title: x.name,
          subtitle: x.role || (x.isShopkeeper ? 'Tạp hóa' : 'Dân làng'),
          record: x,
        }));
        break;
      case 'animals':
        list = bundle.animals.animals.map((x) => ({
          id: x.species,
          title: x.displayName,
          subtitle: `Tốc độ ${x.moveSpeed} · Bán kính ${x.wanderRadius}`,
          groupKey: x.kind ?? 'animal',
          record: x,
        }));
        break;
      case 'stories':
        list = (bundle.stories?.stories ?? []).map((x) => ({
          id: x.id,
          title: x.title,
          subtitle: `${x.chapter || 'Cốt truyện'} · ${x.pages?.length ?? 0} trang · ${x.lines.length} thoại`,
          record: x,
        }));
        break;
      case 'bosses':
        list = (bundle.bosses?.bosses ?? []).map((x) => ({
          id: x.id,
          title: x.name,
          subtitle: `${x.maxHp} HP · ${x.phases.length} phase · ${x.skills.length} skill`,
          groupKey: x.tier ?? 'main_boss',
          record: x,
        }));
        break;
      case 'reactions':
        list=(bundle.reactions?.reactions??[]).map(r=>({
          id:r.id,title:r.name,subtitle:r.inputs.map(id=>bundle.reactions.elements.find(e=>e.id===id)?.name??id).join(' + '),record:r
        }));
        break;
      case 'regions':
        list = (bundle.regions?.regions ?? []).map((x) => ({
          id: x.id,
          title: x.name,
          subtitle: `${x.recommendedGearTier} · ${x.bossIds.length} Boss`,
          groupKey: x.tier ?? 'vung_1_khoi_dau',
          record: x,
        }));
        break;
    }

    const q = search.trim().toLowerCase();
    return list.filter((row) => {
      const m = bundle.meta.entries[metaKey(category, row.id)] ?? defaultMetaEntry();
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (groupFilter !== 'all' && row.groupKey && row.groupKey !== groupFilter) return false;
      if (!q) return true;
      if (category==='craft' && (row.record as RecipeDefinition).inputs.some(x=>[x.label,x.itemId,...(x.alternatives??[])].some(v=>v?.toLowerCase().includes(q)))) return true;
        if(category==='reactions' && row.subtitle.toLowerCase().includes(q))return true;
        return row.title.toLowerCase().includes(q) || row.id.toLowerCase().includes(q);
    });
  }, [bundle, category, search, statusFilter, groupFilter]);

  const selectRow = (row: ListRow) => {
    if (!bundle) return;
    setSelectedId(row.id);
    setIsNew(false);
    setDraft(structuredClone(row.record));
    setDraftMeta(structuredClone(bundle.meta.entries[metaKey(category, row.id)] ?? defaultMetaEntry()));
    setDirty(false);
    setFormError(null);
  };

  const handleAddNew = (presetGroup?: string) => {
    setSelectedId(null);
    setIsNew(true);
    setDraft(createBlankRecord(category, presetGroup));
    setDraftMeta(defaultMetaEntry());
    setDirty(true);
    setFormError(null);
  };

  const groupedSections = useMemo(() => {
    if (category === 'craft') return Object.entries(craftGroups)
      .filter(([key])=>groupFilter==='all'||key===groupFilter)
      .map(([key,label])=>({key,label,rows:rows.filter(r=>r.groupKey===key)}));
    if (category === 'items') {
      const order: ItemGroup[] = ['seed', 'crop', 'material', 'boss_drop', 'region_drop', 'food', 'tool', 'clothing', 'other'];
      return order
        .filter((key) => groupFilter === 'all' || groupFilter === key)
        .map((key) => ({
          key,
          label: ITEM_GROUP_LABELS[key],
          rows: rows.filter((r) => r.groupKey === key),
        }));
    }
    if (category === 'animals') {
      const order: AnimalKind[] = ['animal', 'critter', 'enemy'];
      return order
        .filter((key) => groupFilter === 'all' || groupFilter === key)
        .map((key) => ({
          key,
          label: ANIMAL_KIND_LABELS[key],
          rows: rows.filter((r) => r.groupKey === key),
        }));
    }
    if (category === 'cook') {
      const order = Object.keys(COOK_GROUP_LABELS) as CookGroup[];
      return order
        .filter((key) => groupFilter === 'all' || groupFilter === key)
        .map((key) => ({
          key,
          label: COOK_GROUP_LABELS[key],
          rows: rows.filter((r) => r.groupKey === key),
        }));
    }
    if (category === 'bosses') {
      const order = Object.keys(BOSS_TIER_LABELS) as BossTier[];
      return order
        .filter((key) => groupFilter === 'all' || groupFilter === key)
        .map((key) => ({
          key,
          label: BOSS_TIER_LABELS[key],
          rows: rows.filter((r) => r.groupKey === key),
        }));
    }
    if (category === 'regions') {
      const order = Object.keys(REGION_TIER_LABELS) as RegionTier[];
      return order
        .filter((key) => groupFilter === 'all' || groupFilter === key)
        .map((key) => ({
          key,
          label: REGION_TIER_LABELS[key],
          rows: rows.filter((r) => r.groupKey === key),
        }));
    }
    return null;
  }, [category, rows, groupFilter]);

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [`${category}:${key}`]: !prev[`${category}:${key}`] }));
  };

  const setAllGroupsCollapsed = (collapsed: boolean) => {
    if (!groupedSections) return;
    setCollapsedGroups((prev) => {
      const next = { ...prev };
      for (const sec of groupedSections) next[`${category}:${sec.key}`] = collapsed;
      return next;
    });
  };

  const handleSelectCategory = (cat: CategoryId) => {
    setCategory(cat);
    setSearch('');
    setStatusFilter('all');
    setGroupFilter('all');
    setSelectedId(null);
    setIsNew(false);
    setDraft(null);
    setDirty(false);
    setFormError(null);
  };

  const handleSave = useCallback(async () => {
    if (!adapter || !bundle || !draft) return;
    setFormError(null);

    let err: string | null = null;
    let nextBundle: StudioBundle = bundle;
    let datasetKey: DatasetKey = 'items';
    let newId = '';

    if (category === 'items') {
      const item = draft as ItemDefinition;
      err = validateItem(item, bundle.items.items, isNew ? undefined : selectedId ?? undefined);
      if (!err) {
        newId = item.itemId;
        const list = isNew
          ? [...bundle.items.items, item]
          : bundle.items.items.map((x) => (x.itemId === selectedId ? item : x));
        nextBundle = { ...bundle, items: { items: list } };
        datasetKey = 'items';
      }
    } else if (category === 'cook' || category === 'craft') {
      const recipe = draft as RecipeDefinition;
      err = validateRecipe(recipe, bundle.recipes.recipes, isNew ? undefined : selectedId ?? undefined);
      if (!err) {
        newId = recipe.id;
        const list = isNew
          ? [...bundle.recipes.recipes, recipe]
          : bundle.recipes.recipes.map((x) => (x.id === selectedId ? recipe : x));
        nextBundle = { ...bundle, recipes: { recipes: list } };
        datasetKey = 'recipes';
      }
    } else if (category === 'outfits') {
      const outfit = draft as OutfitDefinition;
      err = validateOutfit(outfit, bundle.outfits.outfits, isNew ? undefined : selectedId ?? undefined, bundle.items.items);
      if (!err) {
        newId = outfit.id;
        const list = isNew
          ? [...bundle.outfits.outfits, outfit]
          : bundle.outfits.outfits.map((x) => (x.id === selectedId ? outfit : x));
        nextBundle = { ...bundle, outfits: { outfits: list } };
        datasetKey = 'outfits';
      }
    } else if (category === 'npcs') {
      const npc = draft as NpcDefinition;
      err = validateNpc(npc, bundle.npcs.npcs, isNew ? undefined : selectedId ?? undefined);
      if (!err) {
        newId = npc.id;
        const list = isNew
          ? [...bundle.npcs.npcs, npc]
          : bundle.npcs.npcs.map((x) => (x.id === selectedId ? npc : x));
        nextBundle = { ...bundle, npcs: { npcs: list } };
        datasetKey = 'npcs';
      }
    } else if (category === 'animals') {
      const animal = draft as AnimalDefinition;
      err = validateAnimal(animal, bundle.animals.animals, isNew ? undefined : selectedId ?? undefined);
      if (!err) {
        newId = animal.species;
        const list = isNew
          ? [...bundle.animals.animals, animal]
          : bundle.animals.animals.map((x) => (x.species === selectedId ? animal : x));
        nextBundle = { ...bundle, animals: { animals: list } };
        datasetKey = 'animals';
      }
    } else if (category === 'stories') {
      const story = draft as StorySceneDefinition;
      const existingStories = bundle.stories?.stories ?? [];
      err = validateStory(story, existingStories, isNew ? undefined : selectedId ?? undefined);
      if (!err) {
        newId = story.id;
        const list = isNew
          ? [...existingStories, story]
          : existingStories.map((x) => (x.id === selectedId ? story : x));
        nextBundle = { ...bundle, stories: { stories: list } };
        datasetKey = 'stories';
      }
    } else if (category === 'bosses') {
      const boss = draft as BossDefinition;
      const existingBosses = bundle.bosses?.bosses ?? [];
      err = validateBoss(boss, existingBosses, isNew ? undefined : selectedId ?? undefined);
      if (!err) {
        newId = boss.id;
        const list = isNew
          ? [...existingBosses, boss]
          : existingBosses.map((x) => (x.id === selectedId ? boss : x));
        nextBundle = { ...bundle, bosses: { bosses: list } };
        datasetKey = 'bosses';
      }
    } else if(category==='reactions'){
      const r=draft as Reaction;
      newId=r.id;
      datasetKey='reactions';
      const rules=bundle.reactions.reactions;
      const reactions={...bundle.reactions,reactions:isNew?[...rules,r]:rules.map(x=>x.id===selectedId?r:x)};
      err=checkRules(reactions);
      nextBundle={...bundle,reactions};
    } else if (category === 'regions') {
      const region = draft as RegionDefinition;
      const existingRegions = bundle.regions?.regions ?? [];
      err = validateRegion(region, existingRegions, isNew ? undefined : selectedId ?? undefined);
      if (!err) {
        newId = region.id;
        const list = isNew
          ? [...existingRegions, region]
          : existingRegions.map((x) => (x.id === selectedId ? region : x));
        nextBundle = { ...bundle, regions: { regions: list } };
        datasetKey = 'regions';
      }
    }

    if (err) {
      setFormError(err);
      return;
    }

    const nextEntries = { ...bundle.meta.entries };
    if (!isNew && selectedId && selectedId !== newId) {
      delete nextEntries[metaKey(category, selectedId)];
    }
    nextEntries[metaKey(category, newId)] = { ...draftMeta, updatedAt: new Date().toISOString() };
    nextBundle = { ...nextBundle, meta: { entries: nextEntries } };

    setSaving(true);
    try {
      if (category==='outfits') {
        const previous=bundle.outfits.outfits.find(o=>o.id===selectedId);
        if(previous?.pieces || (draft as OutfitDefinition).pieces) nextBundle=syncOutfit(nextBundle,previous,draft as OutfitDefinition);
      }
      if (category==='craft' && newId.startsWith('craft_wear_')) {
        if(isNew || selectedId!==newId) throw Error('Hãy tạo món mới trong Trang phục.');
        nextBundle=syncRecipe(nextBundle,draft as RecipeDefinition);
        setDraft(nextBundle.recipes.recipes.find(r=>r.id===newId)!);
      }
      for (const key of ['items','recipes','outfits'] as const) {
        if (key!==datasetKey && nextBundle[key]!==bundle[key])
          await adapter.saveDataset(key,nextBundle[key],`balance(${key}): sync ${newId}`);
      }
      await adapter.saveDataset(
        datasetKey,
        nextBundle[datasetKey],
        `balance(${datasetKey}): ${isNew ? 'add' : 'update'} ${newId}`
      );
      await adapter.saveDataset('meta', nextBundle.meta, `meta: update ${newId}`);
      setBundle(nextBundle);
      setSelectedId(newId);
      setIsNew(false);
      setDirty(false);
      showToast(adapter.mode === 'local' ? 'Đã lưu trực tiếp vào MLW-Unity!' : 'Đã commit lên GitHub Private!');
    } catch (saveErr) {
      showToast(saveErr instanceof Error ? saveErr.message : 'Lỗi khi lưu', true);
    } finally {
      setSaving(false);
    }
  }, [adapter, bundle, category, draft, draftMeta, isNew, selectedId, showToast]);

  const handleDelete = async () => {
    if (!adapter || !bundle || !selectedId || isNew) return;
    if ((category==='items' && linkedOutfit(bundle,selectedId)) || (category==='craft' && selectedId.startsWith('craft_wear_'))) {
      setFormError('Hãy quản lý món liên kết trong Trang phục.');
      return;
    }
    const owner=category==='outfits'?bundle.outfits.outfits.find(o=>o.id===selectedId):undefined;
    if (!window.confirm(`Xóa "${selectedId}" khỏi ${CATEGORY_LABELS[category]}${owner?.pieces?' cùng 5 món và công thức đi kèm':''}?`)) return;

    let nextBundle = bundle;
    let datasetKey: DatasetKey = 'items';

    if (category === 'items') {
      nextBundle = { ...bundle, items: { items: bundle.items.items.filter((x) => x.itemId !== selectedId) } };
      datasetKey = 'items';
    } else if (category === 'cook' || category === 'craft') {
      nextBundle = { ...bundle, recipes: { recipes: bundle.recipes.recipes.filter((x) => x.id !== selectedId) } };
      datasetKey = 'recipes';
    } else if (category === 'outfits') {
      nextBundle = { ...bundle, outfits: { outfits: bundle.outfits.outfits.filter((x) => x.id !== selectedId) } };
      datasetKey = 'outfits';
    } else if (category === 'npcs') {
      nextBundle = { ...bundle, npcs: { npcs: bundle.npcs.npcs.filter((x) => x.id !== selectedId) } };
      datasetKey = 'npcs';
    } else if (category === 'animals') {
      nextBundle = { ...bundle, animals: { animals: bundle.animals.animals.filter((x) => x.species !== selectedId) } };
      datasetKey = 'animals';
    } else if (category === 'stories') {
      nextBundle = { ...bundle, stories: { stories: (bundle.stories?.stories ?? []).filter((x) => x.id !== selectedId) } };
      datasetKey = 'stories';
    } else if (category === 'bosses') {
      nextBundle = { ...bundle, bosses: { bosses: (bundle.bosses?.bosses ?? []).filter((x) => x.id !== selectedId) } };
      datasetKey = 'bosses';
    } else if(category==='reactions'){
      const reactions={...bundle.reactions,reactions:bundle.reactions.reactions.filter(r=>r.id!==selectedId)};
      const error=checkRules(reactions);
      if(error){setFormError(error);return;}
      nextBundle={...bundle,reactions};
      datasetKey='reactions';
    } else if (category === 'regions') {
      nextBundle = { ...bundle, regions: { regions: (bundle.regions?.regions ?? []).filter((x) => x.id !== selectedId) } };
      datasetKey = 'regions';
    }

    const nextEntries = { ...bundle.meta.entries };
    delete nextEntries[metaKey(category, selectedId)];
    nextBundle = { ...nextBundle, meta: { entries: nextEntries } };

    setSaving(true);
    try {
      if (owner?.pieces) {
        nextBundle=syncOutfit(nextBundle,owner);
        for(const key of ['recipes','items'] as const) await adapter.saveDataset(key,nextBundle[key],'Remove linked clothing '+selectedId);
      }
      await adapter.saveDataset(datasetKey, nextBundle[datasetKey], `balance(${datasetKey}): remove ${selectedId}`);
      await adapter.saveDataset('meta', nextBundle.meta, `meta: remove ${selectedId}`);
      setBundle(nextBundle);
      setSelectedId(null);
      setDraft(null);
      setDirty(false);
      showToast(`Đã xóa "${selectedId}".`);
    } catch (delErr) {
      showToast(delErr instanceof Error ? delErr.message : 'Lỗi khi xóa', true);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (draft && !saving) void handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [draft, saving, handleSave]);

  return (
    <div className="layout">
      <Sidebar
        activeCategory={category}
        counts={counts}
        mode={adapter?.mode ?? null}
        repoLabel={ghConfig ? `${ghConfig.owner}/${ghConfig.repo}` : undefined}
        onSelectCategory={handleSelectCategory}
        onOpenGitHub={() => setShowGhModal(true)}
        onExportCurrent={() => {
          if (!bundle) return;
          downloadJson(exportFilenameForCategory(category), datasetPayloadForCategory(category, bundle));
          showToast(`Đã tải xuống ${exportFilenameForCategory(category)}`);
        }}
        onReload={() => {
          if (adapter) void loadFromAdapter(adapter);
        }}
      />

      <section className="list-pane">
        <div className="list-header">
          <div className="list-header-top">
            <h1 className="list-title">{CATEGORY_LABELS[category]}</h1>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleAddNew()}
              disabled={!bundle}
            >
              <Plus size={14} /> Thêm mới
            </button>
          </div>

          <div className="search-box">
            <Search size={14} />
            <input
              className="search-input"
              placeholder="Tìm theo tên hoặc ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-row">
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductionStatus)}
            >
              <option value="all">Tất cả trạng thái 3D</option>
              <option value="idea">Ý tưởng</option>
              <option value="concept">Có Concept Art</option>
              <option value="modeling">Đang làm 3D</option>
              <option value="ready">Đã có trong Unity</option>
            </select>

            {(category === 'items' || category === 'animals' || category === 'craft' || category === 'cook' || category === 'bosses' || category === 'regions') && (
              <select
                className="filter-select"
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
              >
                <option value="all">Tất cả nhóm</option>
                {category === 'craft' ? Object.entries(craftGroups).map(([key,label])=><option key={key} value={key}>{label}</option>) : category === 'items'
                  ? (Object.keys(ITEM_GROUP_LABELS) as ItemGroup[]).map((g) => (
                      <option key={g} value={g}>
                        {ITEM_GROUP_LABELS[g]}
                      </option>
                    ))
                  : category === 'animals'
                    ? (Object.keys(ANIMAL_KIND_LABELS) as AnimalKind[]).map((k) => (
                        <option key={k} value={k}>
                          {ANIMAL_KIND_LABELS[k]}
                        </option>
                      ))
                    : category === 'bosses'
                      ? (Object.keys(BOSS_TIER_LABELS) as BossTier[]).map((t) => (
                          <option key={t} value={t}>
                            {BOSS_TIER_LABELS[t]}
                          </option>
                        ))
                      : category === 'regions'
                        ? (Object.keys(REGION_TIER_LABELS) as RegionTier[]).map((r) => (
                            <option key={r} value={r}>
                              {REGION_TIER_LABELS[r]}
                            </option>
                          ))
                        : (Object.keys(COOK_GROUP_LABELS) as CookGroup[]).map((c) => (
                            <option key={c} value={c}>
                              {COOK_GROUP_LABELS[c]}
                            </option>
                          ))}
              </select>
            )}
          </div>

          {groupedSections && (
            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="group-add-btn"
                style={{ color: 'var(--text-muted)' }}
                onClick={() => setAllGroupsCollapsed(true)}
              >
                Thu gọn hết
              </button>
              <button
                type="button"
                className="group-add-btn"
                style={{ color: 'var(--text-muted)' }}
                onClick={() => setAllGroupsCollapsed(false)}
              >
                Mở hết
              </button>
            </div>
          )}
        </div>

        <div className="item-scroll">
          {loading ? (
            <div className="empty-state">Đang tải dữ liệu...</div>
          ) : !bundle ? (
            <div className="empty-state">
              <p style={{ margin: 0 }}>Chưa kết nối nguồn dữ liệu.</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowGhModal(true)}>
                <Github size={14} /> Kết nối Repo Private
              </button>
            </div>
          ) : rows.length === 0 ? (
            <div className="empty-state">Không có mục nào khớp bộ lọc.</div>
          ) : groupedSections ? (
            groupedSections.map((sec) => {
              const isCollapsed = Boolean(collapsedGroups[`${category}:${sec.key}`]);
              return (
                <div key={sec.key} className="group-block">
                  <div className="group-header">
                    <button type="button" className="group-toggle" onClick={() => toggleGroup(sec.key)}>
                      {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                      <span>{sec.label}</span>
                      <span className="count-pill">{sec.rows.length}</span>
                    </button>
                    <button
                      type="button"
                      className="group-add-btn"
                      style={{display:(category==='craft'&&!Object.hasOwn(editableCraftGroups,sec.key))||(category==='items'&&sec.key==='clothing')?'none':undefined}}
                      title={`Thêm vào ${sec.label}`}
                      onClick={() => handleAddNew(sec.key)}
                    >
                      <Plus size={12} /> Thêm
                    </button>
                  </div>
                  {!isCollapsed &&
                    sec.rows.map((row) => {
                      const meta = bundle.meta.entries[metaKey(category, row.id)] ?? defaultMetaEntry();
                      return (
                        <button
                          key={row.id}
                          type="button"
                          className={`item-card ${!isNew && selectedId === row.id ? 'selected' : ''}`}
                          onClick={() => selectRow(row)}
                        >
                          <div className="item-card-top">
                            <span className="item-name">{row.title}</span>
                            <span className={`status-badge status-${meta.status}`}>
                              {STATUS_LABELS[meta.status]}
                            </span>
                          </div>
                          <div className="item-meta-line">
                            <span>{row.subtitle}</span>
                            {meta.conceptImages.length > 0 && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <ImageIcon size={12} /> {meta.conceptImages.length}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                </div>
              );
            })
          ) : (
            rows.map((row) => {
              const meta = bundle.meta.entries[metaKey(category, row.id)] ?? defaultMetaEntry();
              return (
                <button
                  key={row.id}
                  type="button"
                  className={`item-card ${!isNew && selectedId === row.id ? 'selected' : ''}`}
                  onClick={() => selectRow(row)}
                >
                  <div className="item-card-top">
                    <span className="item-name">{row.title}</span>
                    <span className={`status-badge status-${meta.status}`}>
                      {STATUS_LABELS[meta.status]}
                    </span>
                  </div>
                  <div className="item-meta-line">
                    <span>{row.subtitle}</span>
                    {meta.conceptImages.length > 0 && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <ImageIcon size={12} /> {meta.conceptImages.length}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      <main className="detail-pane">
        {draft && bundle ? (
          <DetailEditor
            category={category}
            record={draft}
            isNew={isNew}
            dirty={dirty}
            saving={saving}
            error={formError}
            combat={bundle.reactions}
            allOutfits={bundle.outfits.outfits}
            allItems={bundle.items.items}
            allNpcs={bundle.npcs.npcs}
            allAnimals={bundle.animals.animals}
            manifest={bundle.manifest}
            meta={draftMeta}
            adapter={adapter}
            onChangeRecord={(next) => {
              setDraft(next);
              setDirty(true);
            }}
            onChangeMeta={(next) => {
              setDraftMeta(next);
              setDirty(true);
            }}
            onSave={() => void handleSave()}
            onDelete={() => void handleDelete()}
            onToast={showToast}
          />
        ) : (
          <div className="empty-state">
            <h3 style={{ margin: 0, color: 'var(--text)' }}>Chọn một mục để chỉnh sửa</h3>
            <p style={{ margin: 0, maxWidth: 360 }}>
              Chỉnh chỉ số cân bằng, thêm công thức nấu ăn/craft mới, hoặc kéo thả ảnh Concept Art
              để theo dõi tiến độ dựng model 3D.
            </p>
            {bundle && (
              <button type="button" className="btn btn-primary" onClick={() => handleAddNew()}>
                <Plus size={15} /> Tạo {CATEGORY_LABELS[category]} mới
              </button>
            )}
          </div>
        )}
      </main>

      {showGhModal && (
        <GitHubModal
          initial={ghConfig}
          hasLocalApi={hasLocalApi}
          onConnect={(cfg) => {
            saveGitHubConfig(cfg);
            setGhConfig(cfg);
            setShowGhModal(false);
            void loadFromAdapter(new GitHubStorageAdapter(cfg));
          }}
          onDisconnect={() => {
            clearGitHubConfig();
            setGhConfig(null);
            setShowGhModal(false);
            if (hasLocalApi) {
              void loadFromAdapter(new LocalStorageAdapter());
            } else {
              setAdapter(null);
              setBundle(null);
              setDraft(null);
            }
          }}
          onClose={() => setShowGhModal(false)}
        />
      )}

      {toast && <div className={`toast ${toast.isError ? 'error' : ''}`}>{toast.msg}</div>}
    </div>
  );
}
