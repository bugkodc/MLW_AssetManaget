import type { DatasetKey, StudioBundle } from '../types/schema';
import { REPO_PATHS, type GitHubConfig, type StorageAdapter } from './storage';

const API_BASE = 'https://api.github.com';

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const binary = atob(b64.replace(/\s/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function encodeRepoPath(repoPath: string): string {
  return repoPath.split('/').map(encodeURIComponent).join('/');
}

function mimeFromPath(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/png';
}

export class GitHubStorageAdapter implements StorageAdapter {
  readonly mode = 'github' as const;
  private readonly shaCache = new Map<string, string>();
  private readonly imageUrlCache = new Map<string, string>();

  constructor(private readonly cfg: GitHubConfig) {}

  private headers(): HeadersInit {
    return {
      Authorization: `Bearer ${this.cfg.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  private contentsUrl(repoPath: string): string {
    return `${API_BASE}/repos/${encodeURIComponent(this.cfg.owner)}/${encodeURIComponent(this.cfg.repo)}/contents/${encodeRepoPath(repoPath)}`;
  }

  private async getFileJson<T>(repoPath: string, fallback: T): Promise<T> {
    const res = await fetch(`${this.contentsUrl(repoPath)}?ref=${encodeURIComponent(this.cfg.branch)}`, {
      headers: this.headers(),
      cache: 'no-store',
    });
    if (res.status === 404) return fallback;
    if (!res.ok) throw new Error(`GitHub API (${res.status}) khi đọc ${repoPath}`);
    const payload = (await res.json()) as { sha: string; content: string };
    this.shaCache.set(repoPath, payload.sha);
    return JSON.parse(base64ToUtf8(payload.content)) as T;
  }

  private async putFile(repoPath: string, base64Content: string, message: string): Promise<void> {
    let sha = this.shaCache.get(repoPath);
    if (!sha) {
      const check = await fetch(`${this.contentsUrl(repoPath)}?ref=${encodeURIComponent(this.cfg.branch)}`, {
        headers: this.headers(),
        cache: 'no-store',
      });
      if (check.ok) {
        const existing = (await check.json()) as { sha?: string };
        sha = existing.sha;
      }
    }

    const res = await fetch(this.contentsUrl(repoPath), {
      method: 'PUT',
      headers: { ...this.headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        content: base64Content,
        branch: this.cfg.branch,
        ...(sha ? { sha } : {}),
      }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(err.message ?? `GitHub commit thất bại (${res.status})`);
    }
    const result = (await res.json()) as { content?: { sha?: string } };
    if (result.content?.sha) this.shaCache.set(repoPath, result.content.sha);
  }

  async loadBundle(): Promise<StudioBundle> {
    const [items, recipes, outfits, npcs, animals, stories, bosses, regions, reactions, meta, manifest] = await Promise.all([
      this.getFileJson(REPO_PATHS.items, { items: [] }),
      this.getFileJson(REPO_PATHS.recipes, { recipes: [] }),
      this.getFileJson(REPO_PATHS.outfits, { outfits: [] }),
      this.getFileJson(REPO_PATHS.npcs, { npcs: [] }),
      this.getFileJson(REPO_PATHS.animals, { animals: [] }),
      this.getFileJson(REPO_PATHS.stories, { stories: [] }),
      this.getFileJson(REPO_PATHS.bosses, { bosses: [] }),
      this.getFileJson(REPO_PATHS.regions, { regions: [] }),
      this.getFileJson(REPO_PATHS.reactions, { reactions: [],elements:[],damageTypes:[],weather:[],protection:[],food:[] }),
      this.getFileJson(REPO_PATHS.meta, { entries: {} }),
      this.getFileJson(REPO_PATHS.manifest, []),
    ]);
    return { items, recipes, outfits, npcs, animals, stories, bosses, regions, reactions, meta, manifest };
  }

  async saveDataset(key: DatasetKey, data: unknown, commitMessage?: string): Promise<void> {
    const repoPath = REPO_PATHS[key];
    const jsonText = JSON.stringify(data, null, 2) + '\n';
    await this.putFile(repoPath, utf8ToBase64(jsonText), commitMessage ?? `chore(data): update ${key}`);
  }

  async uploadConceptImage(relativePath: string, dataBase64: string): Promise<string> {
    const clean = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
    const repoPath = `MLW-managerAsset/concept-art/${clean}`;
    await this.putFile(repoPath, dataBase64, `art(concept): add ${clean}`);
    this.imageUrlCache.set(clean, `data:${mimeFromPath(clean)};base64,${dataBase64}`);
    return clean;
  }

  async deleteConceptImage(relativePath: string): Promise<void> {
    const clean = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
    const repoPath = `MLW-managerAsset/concept-art/${clean}`;
    const check = await fetch(`${this.contentsUrl(repoPath)}?ref=${encodeURIComponent(this.cfg.branch)}`, {
      headers: this.headers(),
    });
    if (!check.ok) return;
    const { sha } = (await check.json()) as { sha: string };
    const res = await fetch(this.contentsUrl(repoPath), {
      method: 'DELETE',
      headers: { ...this.headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `art(concept): remove ${clean}`,
        sha,
        branch: this.cfg.branch,
      }),
    });
    if (!res.ok) throw new Error(`Không xóa được ảnh trên GitHub (${res.status})`);
    this.imageUrlCache.delete(clean);
  }

  async getConceptImageUrl(relativePath: string): Promise<string> {
    const clean = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
    const cached = this.imageUrlCache.get(clean);
    if (cached) return cached;

    const repoPath = `MLW-managerAsset/concept-art/${clean}`;
    const res = await fetch(`${this.contentsUrl(repoPath)}?ref=${encodeURIComponent(this.cfg.branch)}`, {
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`Không tải được ảnh ${clean}`);
    const payload = (await res.json()) as { content?: string };
    const dataUrl = `data:${mimeFromPath(clean)};base64,${(payload.content ?? '').replace(/\s/g, '')}`;
    this.imageUrlCache.set(clean, dataUrl);
    return dataUrl;
  }
}
