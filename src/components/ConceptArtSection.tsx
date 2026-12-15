import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Trash2, AlertCircle } from 'lucide-react';
import type { StorageAdapter } from '../adapters/storage';
import {
  STATUS_LABELS,
  type AssetManifestEntry,
  type CategoryId,
  type ConceptMetaEntry,
  type ProductionStatus,
} from '../types/schema';

interface ConceptArtSectionProps {
  category: CategoryId;
  entryId: string;
  meta: ConceptMetaEntry;
  manifest: AssetManifestEntry[];
  adapter: StorageAdapter | null;
  onChangeMeta: (next: ConceptMetaEntry) => void;
  onToast: (msg: string, isError?: boolean) => void;
}

const STATUSES: ProductionStatus[] = ['idea', 'concept', 'modeling', 'ready'];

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

export function ConceptArtSection({
  category,
  entryId,
  meta,
  manifest,
  adapter,
  onChangeMeta,
  onToast,
}: ConceptArtSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!adapter || meta.conceptImages.length === 0) {
      setUrls({});
      return;
    }
    Promise.all(
      meta.conceptImages.map(async (rel) => {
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
  }, [adapter, meta.conceptImages]);

  const matchedManifest = meta.modelKey
    ? manifest.find((m) => m.key === meta.modelKey.trim())
    : undefined;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !adapter) return;
    if (!entryId.trim()) {
      onToast('Hãy nhập ID trước khi tải Concept Art lên.', true);
      return;
    }
    setUploading(true);
    try {
      const added: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
        const rel = `${category}/${entryId.trim()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
        const b64 = await fileToBase64(file);
        const savedPath = await adapter.uploadConceptImage(rel, b64);
        added.push(savedPath);
      }
      if (added.length > 0) {
        const nextStatus: ProductionStatus = meta.status === 'idea' ? 'concept' : meta.status;
        onChangeMeta({
          ...meta,
          status: nextStatus,
          conceptImages: [...meta.conceptImages, ...added],
          updatedAt: new Date().toISOString(),
        });
        onToast(`Đã thêm ${added.length} ảnh concept art (bấm Lưu để ghi metadata).`);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Lỗi tải ảnh', true);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (rel: string) => {
    if (!adapter) return;
    try {
      await adapter.deleteConceptImage(rel);
      onChangeMeta({
        ...meta,
        conceptImages: meta.conceptImages.filter((p) => p !== rel),
        updatedAt: new Date().toISOString(),
      });
      onToast('Đã xóa ảnh concept art (bấm Lưu để cập nhật).');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không xóa được ảnh', true);
    }
  };

  return (
    <section className="card">
      <h3 className="card-title">Concept Art & Triển khai 3D</h3>

      <div className="grid-2">
        <div className="field">
          <label>Trạng thái sản xuất</label>
          <select
            className="select"
            value={meta.status}
            onChange={(e) =>
              onChangeMeta({
                ...meta,
                status: e.target.value as ProductionStatus,
                updatedAt: new Date().toISOString(),
              })
            }
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Model Key trong Unity (AssetManifest)</label>
          <input
            className="input"
            list="mlw-manifest-keys"
            placeholder="vd: drop_corn, hat_nonla, animal_hen"
            value={meta.modelKey}
            onChange={(e) =>
              onChangeMeta({
                ...meta,
                modelKey: e.target.value,
                updatedAt: new Date().toISOString(),
              })
            }
          />
          <datalist id="mlw-manifest-keys">
            {manifest.map((m) => (
              <option key={m.key} value={m.key}>
                {m.category} — {m.path}
              </option>
            ))}
          </datalist>
          {meta.modelKey.trim() && (
            <div className={`manifest-hint ${matchedManifest ? 'manifest-ok' : 'manifest-miss'}`}>
              {matchedManifest ? (
                <>
                  <CheckCircle2 size={14} /> Đã có model: <code>{matchedManifest.path}</code>
                </>
              ) : (
                <>
                  <AlertCircle size={14} /> Chưa thấy key này trong AssetManifest.json
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div
        className={`dropzone ${dragging ? 'dragging' : ''}`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <ImagePlus size={20} style={{ marginBottom: 4 }} />
        <div>
          {uploading
            ? 'Đang tải ảnh lên...'
            : 'Kéo thả ảnh Concept Art vào đây hoặc bấm để chọn (PNG, JPG, WebP)'}
        </div>
      </div>

      {meta.conceptImages.length > 0 && (
        <div className="gallery">
          {meta.conceptImages.map((rel) => (
            <div key={rel} className="thumb">
              {urls[rel] ? (
                <img src={urls[rel]} alt={rel} onClick={() => setLightboxUrl(urls[rel])} />
              ) : (
                <div className="empty-state" style={{ fontSize: 11 }}>
                  Đang tải...
                </div>
              )}
              <button
                type="button"
                className="thumb-del"
                title="Xóa ảnh"
                onClick={() => void handleDeleteImage(rel)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="field">
        <label>Ghi chú thiết kế / Dựng model 3D</label>
        <textarea
          className="textarea"
          placeholder="Tỷ lệ, chất liệu papercraft, bảng màu, điểm cần chú ý khi làm model..."
          value={meta.notes}
          onChange={(e) =>
            onChangeMeta({
              ...meta,
              notes: e.target.value,
              updatedAt: new Date().toISOString(),
            })
          }
        />
      </div>

      {lightboxUrl && (
        <div className="backdrop" onClick={() => setLightboxUrl(null)}>
          <img className="lightbox-img" src={lightboxUrl} alt="Concept Art preview" />
        </div>
      )}
    </section>
  );
}
