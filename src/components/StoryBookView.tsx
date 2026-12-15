import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, ChevronLeft, ChevronRight, Edit3, ImagePlus, Plus, Trash2 } from 'lucide-react';
import type { StorageAdapter } from '../adapters/storage';
import type { StoryPageDefinition } from '../types/schema';

interface StoryBookViewProps {
  storyId: string;
  pages: StoryPageDefinition[];
  adapter: StorageAdapter | null;
  onChangePages: (next: StoryPageDefinition[]) => void;
  onToast: (msg: string, isError?: boolean) => void;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không đọc được file ảnh'));
    reader.readAsDataURL(file);
  });
}

export function StoryBookView({ storyId, pages, adapter, onChangePages, onToast }: StoryBookViewProps) {
  const [mode, setMode] = useState<'read' | 'edit'>(() => (pages.length > 0 ? 'read' : 'edit'));
  const [pageIdx, setPageIdx] = useState(0);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetIdx = useRef<number>(0);

  const safeIdx = Math.min(pageIdx, Math.max(0, pages.length - 1));

  useEffect(() => {
    setPageIdx(0);
    setMode(pages.length > 0 ? 'read' : 'edit');
  }, [storyId]);

  useEffect(() => {
    let active = true;
    const paths = pages.map((p) => p.imagePath).filter((p): p is string => Boolean(p));
    if (!adapter || paths.length === 0) {
      setUrls({});
      return;
    }
    Promise.all(
      paths.map(async (rel) => {
        try {
          const url = await adapter.getConceptImageUrl(rel);
          return [rel, url] as const;
        } catch {
          return [rel, ''] as const;
        }
      })
    ).then((pairs) => {
      if (!active) return;
      setUrls(Object.fromEntries(pairs));
    });
    return () => {
      active = false;
    };
  }, [adapter, pages]);

  const updatePage = (idx: number, patch: Partial<StoryPageDefinition>) => {
    onChangePages(pages.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    const copy = [...pages];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    onChangePages(copy);
  };

  const handleUploadImage = async (idx: number, file: File | undefined) => {
    if (!file || !adapter) return;
    const cleanId = storyId.trim() || 'story';
    setUploadingIdx(idx);
    try {
      const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
      const rel = `stories/${cleanId}_p${idx + 1}_${Date.now()}.${ext}`;
      const b64 = await fileToBase64(file);
      const saved = await adapter.uploadConceptImage(rel, b64);
      updatePage(idx, { imagePath: saved });
      onToast(`Đã tải ảnh cho Trang ${idx + 1} (bấm Lưu để ghi vào JSON).`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Lỗi tải ảnh trang truyện', true);
    } finally {
      setUploadingIdx(null);
    }
  };

  const current = pages[safeIdx];
  const currentImgUrl = current?.imagePath ? urls[current.imagePath] : '';

  return (
    <section className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <BookOpen size={14} /> Trang Truyện · Storyboard ({pages.length} trang)
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="story-tabs">
            <button
              type="button"
              className={`story-tab ${mode === 'read' ? 'active' : ''}`}
              onClick={() => setMode('read')}
            >
              <BookOpen size={13} /> Xem trang truyện
            </button>
            <button
              type="button"
              className={`story-tab ${mode === 'edit' ? 'active' : ''}`}
              onClick={() => setMode('edit')}
            >
              <Edit3 size={13} /> Soạn trang
            </button>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              onChangePages([...pages, { title: `Trang ${pages.length + 1}`, narration: '', imagePath: '', artNote: '' }]);
              setPageIdx(pages.length);
              setMode('edit');
            }}
          >
            <Plus size={13} /> Thêm trang
          </button>
        </div>
      </div>

      {pages.length === 0 ? (
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Chưa có trang truyện minh họa. Bấm <strong>+ Thêm trang</strong> để dựng Story Box cho chương này.
        </div>
      ) : mode === 'read' && current ? (
        <div className="storybook-stage">
          <div className="storybook-frame">
            {currentImgUrl ? (
              <img src={currentImgUrl} alt={current.title} onClick={() => setLightboxUrl(currentImgUrl)} />
            ) : (
              <div style={{ color: '#b7beb9', fontSize: 13 }}>
                {current.imagePath ? 'Đang tải ảnh minh họa...' : 'Chưa có ảnh minh họa cho trang này'}
              </div>
            )}
            <span className="storybook-page-pill">
              Trang {safeIdx + 1} / {pages.length}
            </span>
          </div>

          <div className="storybook-body">
            <h4 className="storybook-page-title">{current.title}</h4>
            <div className="storybook-narration">{current.narration}</div>
            {current.artNote && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', borderTop: '1px dashed var(--border)', paddingTop: 8 }}>
                <strong>Ghi chú tạo hình:</strong> {current.artNote}
              </div>
            )}
          </div>

          <div className="storybook-nav">
            <button
              type="button"
              className="btn btn-sm"
              disabled={safeIdx === 0}
              onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={14} /> Trang trước
            </button>

            <div className="storybook-dots">
              {pages.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`story-dot ${idx === safeIdx ? 'active' : ''}`}
                  title={p.title}
                  onClick={() => setPageIdx(idx)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-sm"
              disabled={safeIdx >= pages.length - 1}
              onClick={() => setPageIdx((i) => Math.min(pages.length - 1, i + 1))}
            >
              Trang sau <ChevronRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div className="dialogue-list">
          {pages.map((p, idx) => (
            <div key={idx} className="dialogue-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="step-badge">Trang {idx + 1}</span>
                <input
                  className="input"
                  placeholder="Tiêu đề trang (vd: Thế Kỷ Trống)"
                  value={p.title}
                  onChange={(e) => updatePage(idx, { title: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={uploadingIdx === idx}
                  onClick={() => {
                    uploadTargetIdx.current = idx;
                    uploadInputRef.current?.click();
                  }}
                >
                  <ImagePlus size={13} /> {uploadingIdx === idx ? 'Đang tải...' : 'Ảnh trang'}
                </button>
                <button type="button" className="btn btn-sm" disabled={idx === 0} onClick={() => movePage(idx, -1)}>
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={idx === pages.length - 1}
                  onClick={() => movePage(idx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => onChangePages(pages.filter((_, i) => i !== idx))}
                >
                  <Trash2 size={13} />
                </button>
              </div>

              {p.imagePath && urls[p.imagePath] && (
                <img
                  src={urls[p.imagePath]}
                  alt={p.title}
                  style={{ width: 220, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 8, cursor: 'zoom-in' }}
                  onClick={() => setLightboxUrl(p.imagePath ? urls[p.imagePath] : null)}
                />
              )}

              <textarea
                className="textarea"
                style={{ minHeight: 110 }}
                placeholder="Nội dung kể chuyện cho trang này..."
                value={p.narration}
                onChange={(e) => updatePage(idx, { narration: e.target.value })}
              />
              <input
                className="input"
                placeholder="Ghi chú góc máy / ánh sáng / tạo hình (tùy chọn)..."
                value={p.artNote ?? ''}
                onChange={(e) => updatePage(idx, { artNote: e.target.value })}
              />
            </div>
          ))}
        </div>
      )}

      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void handleUploadImage(uploadTargetIdx.current, e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {lightboxUrl && (
        <div className="backdrop" onClick={() => setLightboxUrl(null)}>
          <img className="lightbox-img" src={lightboxUrl} alt="Storyboard preview" />
        </div>
      )}
    </section>
  );
}
