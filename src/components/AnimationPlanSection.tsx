import { Film, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { AnimationConcept, AnimationStatus, CategoryId, ConceptMetaEntry } from '../types/schema';

interface AnimationPlanSectionProps {
  category: CategoryId;
  meta: ConceptMetaEntry;
  onChangeMeta: (next: ConceptMetaEntry) => void;
}

const PRESETS: Record<'outfits' | 'npcs' | 'animals' | 'bosses', AnimationConcept[]> = {
  outfits: [
    { name: 'Idle', loop: true, duration: '1.2s', status: 'idea', notes: 'Thở nhẹ, tay thả lỏng' },
    { name: 'Walk', loop: true, duration: '0.7s', status: 'idea', notes: 'Bước đều, đánh tay nhẹ' },
    { name: 'Run', loop: true, duration: '0.5s', status: 'idea', notes: 'Nghiêng người về trước' },
    { name: 'Tool_Swing', loop: false, duration: '0.45s', status: 'idea', notes: 'Vung cuốc / rìu / kiếm' },
    { name: 'Interact', loop: false, duration: '0.5s', status: 'idea', notes: 'Cúi nhặt / thu hoạch' },
  ],
  npcs: [
    { name: 'Idle', loop: true, duration: '1.4s', status: 'idea', notes: 'Đứng nghỉ tự nhiên' },
    { name: 'Walk', loop: true, duration: '0.8s', status: 'idea', notes: 'Đi dạo quanh làng' },
    { name: 'Talk', loop: true, duration: '0.9s', status: 'idea', notes: 'Gật đầu, cử chỉ tay khi trò chuyện' },
    { name: 'Work', loop: true, duration: '1.0s', status: 'idea', notes: 'Chăm cây / quét sân / làm việc' },
  ],
  animals: [
    { name: 'Idle', loop: true, duration: '1.2s', status: 'idea', notes: 'Nhấp nhô / vẫy đuôi / rung râu' },
    { name: 'Move', loop: true, duration: '0.6s', status: 'idea', notes: 'Đi, nhảy hoặc bay ngắn' },
    { name: 'Eat_Rest', loop: true, duration: '1.5s', status: 'idea', notes: 'Mổ thóc / nằm nghỉ / đậu trên hoa' },
    { name: 'Happy', loop: false, duration: '0.6s', status: 'idea', notes: 'Phản ứng khi người chơi vuốt ve' },
  ],
  bosses: [
    { name: 'Idle', loop: true, duration: '1.6s', status: 'idea', notes: 'Thở nặng, tỏa khí chất đe dọa' },
    { name: 'Move', loop: true, duration: '1.0s', status: 'idea', notes: 'Bước chậm hoặc lướt áp sát' },
    { name: 'Phase_Shift', loop: false, duration: '1.8s', status: 'idea', notes: 'Gầm rú, chuyển dạng / nứt vỏ lộ Lõi' },
    { name: 'Skill_Windup', loop: false, duration: '0.7s', status: 'idea', notes: 'Động tác báo đòn (Telegraph) rõ ràng' },
    { name: 'Skill_Strike', loop: false, duration: '0.3s', status: 'idea', notes: 'Tung đòn chính diện rộng' },
    { name: 'Staggered', loop: true, duration: '2.5s', status: 'idea', notes: 'Choáng gục khi bị phá trụ / điểm yếu' },
    { name: 'Death', loop: false, duration: '2.0s', status: 'idea', notes: 'Tan rã / rơi chiến lợi phẩm' },
  ],
};

export function AnimationPlanSection({ category, meta, onChangeMeta }: AnimationPlanSectionProps) {
  if (category !== 'outfits' && category !== 'npcs' && category !== 'animals' && category !== 'bosses') return null;

  const animations = meta.animations ?? [];

  const updateList = (nextList: AnimationConcept[]) => {
    onChangeMeta({
      ...meta,
      animations: nextList,
      updatedAt: new Date().toISOString(),
    });
  };

  const updateRow = (index: number, patch: Partial<AnimationConcept>) => {
    updateList(animations.map((row, idx) => (idx === index ? { ...row, ...patch } : row)));
  };

  const applyPreset = () => {
    const existingNames = new Set(animations.map((a) => a.name.toLowerCase()));
    const toAdd = PRESETS[category].filter((p) => !existingNames.has(p.name.toLowerCase()));
    if (toAdd.length === 0) return;
    updateList([...animations, ...toAdd]);
  };

  return (
    <section className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Film size={14} /> Cấu trúc Animation (Concept)
        </h3>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" onClick={applyPreset}>
            <Sparkles size={13} /> Bộ mẫu cơ bản
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              updateList([
                ...animations,
                { name: '', loop: true, duration: '0.8s', status: 'idea', notes: '' },
              ])
            }
          >
            <Plus size={13} /> Thêm animation
          </button>
        </div>
      </div>

      {animations.length === 0 ? (
        <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
          Chưa có danh sách animation. Bấm <strong>Bộ mẫu cơ bản</strong> để tạo nhanh cấu trúc Idle / Walk / Interact...
        </div>
      ) : (
        <div className="anim-list">
          {animations.map((anim, idx) => (
            <div key={idx} className="anim-item">
              <div className="anim-row-top">
                <input
                  className="input"
                  placeholder="Tên clip (vd: Idle, Walk, Fly)"
                  value={anim.name}
                  onChange={(e) => updateRow(idx, { name: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Thời lượng / frame"
                  value={anim.duration}
                  onChange={(e) => updateRow(idx, { duration: e.target.value })}
                />
                <select
                  className="select"
                  value={anim.status}
                  onChange={(e) => updateRow(idx, { status: e.target.value as AnimationStatus })}
                >
                  <option value="idea">Concept</option>
                  <option value="blocking">Đang làm</option>
                  <option value="done">Xong</option>
                </select>
                <label className="checkbox-row" style={{ paddingTop: 0, whiteSpace: 'nowrap' }}>
                  <input
                    type="checkbox"
                    checked={anim.loop}
                    onChange={(e) => updateRow(idx, { loop: e.target.checked })}
                  />
                  Loop
                </label>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  title="Xóa animation"
                  onClick={() => updateList(animations.filter((_, i) => i !== idx))}
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <input
                className="input"
                placeholder="Ghi chú chuyển động (pose chính, nhịp điệu, hiệu ứng đi kèm...)"
                value={anim.notes}
                onChange={(e) => updateRow(idx, { notes: e.target.value })}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
