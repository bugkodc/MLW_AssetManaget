import type { DatasetKey, StudioBundle } from '../types/schema';
import type { StorageAdapter } from './storage';

export async function isLocalApiAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = (await res.json()) as { ok?: boolean };
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  readonly mode = 'local' as const;

  async loadBundle(): Promise<StudioBundle> {
    const res = await fetch('/api/bundle', { cache: 'no-store' });
    if (!res.ok) throw new Error(`Không đọc được dữ liệu local (${res.status})`);
    return (await res.json()) as StudioBundle;
  }

  async saveDataset(key: DatasetKey, data: unknown): Promise<void> {
    const res = await fetch(`/api/data/${key}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? `Lỗi lưu ${key} (${res.status})`);
    }
  }

  async uploadConceptImage(relativePath: string, dataBase64: string): Promise<string> {
    const res = await fetch('/api/concept-art', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ relativePath, dataBase64 }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? `Lỗi tải ảnh (${res.status})`);
    }
    const body = (await res.json()) as { relativePath: string };
    return body.relativePath;
  }

  async deleteConceptImage(relativePath: string): Promise<void> {
    const res = await fetch(`/api/concept-art/${encodeURIComponent(relativePath)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Không xóa được ảnh (${res.status})`);
  }

  async getConceptImageUrl(relativePath: string): Promise<string> {
    const clean = relativePath.split('/').map(encodeURIComponent).join('/');
    return `/api/concept-art/${clean}`;
  }
}
