import {
  Sparkles,
  BookOpen,
  ChefHat,
  Download,
  Github,
  Hammer,
  Map as MapIcon,
  Package,
  PawPrint,
  RefreshCw,
  Shirt,
  Skull,
  Users,
} from 'lucide-react';
import type { StorageMode } from '../adapters/storage';
import { CATEGORY_LABELS, type CategoryId } from '../types/schema';

interface SidebarProps {
  activeCategory: CategoryId;
  counts: Record<CategoryId, number>;
  mode: StorageMode | null;
  repoLabel?: string;
  onSelectCategory: (cat: CategoryId) => void;
  onOpenGitHub: () => void;
  onExportCurrent: () => void;
  onReload: () => void;
}

const ICONS: Record<CategoryId, typeof Package> = {
  items: Package,
  cook: ChefHat,
  craft: Hammer,
  outfits: Shirt,
  npcs: Users,
  animals: PawPrint,
  bosses: Skull,
  reactions: Sparkles,
  regions: MapIcon,
  stories: BookOpen,
};

const ORDER: CategoryId[] = ['items', 'cook', 'craft', 'outfits', 'npcs', 'animals', 'bosses', 'reactions', 'regions', 'stories'];

export function Sidebar({
  activeCategory,
  counts,
  mode,
  repoLabel,
  onSelectCategory,
  onOpenGitHub,
  onExportCurrent,
  onReload,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-title">MLW Asset Manager</div>
        <div className="brand-sub">Cân bằng & Concept Art</div>
      </div>

      <nav className="nav-list">
        {ORDER.map((cat) => {
          const Icon = ICONS[cat];
          return (
            <button
              key={cat}
              type="button"
              className={`nav-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat)}
            >
              <span className="nav-left">
                <Icon size={16} />
                <span>{CATEGORY_LABELS[cat]}</span>
              </span>
              <span className="count-pill">{counts[cat]}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="mode-badge" title={repoLabel ?? 'Chưa kết nối'}>
          <span className={`mode-dot ${mode ? '' : 'offline'}`} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {mode === 'local'
              ? 'Local · MLW-Unity'
              : mode === 'github'
                ? `GitHub · ${repoLabel}`
                : 'Chưa kết nối nguồn'}
          </span>
        </div>

        <button type="button" className="btn btn-sm" onClick={onOpenGitHub}>
          <Github size={14} />
          {mode === 'github' ? 'Cấu hình GitHub' : 'Kết nối GitHub Private'}
        </button>

        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" style={{ flex: 1 }} onClick={onExportCurrent}>
            <Download size={14} />
            Export JSON
          </button>
          <button type="button" className="btn btn-sm" onClick={onReload} title="Tải lại dữ liệu">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
