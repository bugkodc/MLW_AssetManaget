import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import type { GitHubConfig } from '../adapters/storage';

interface GitHubModalProps {
  initial: GitHubConfig | null;
  hasLocalApi: boolean;
  onConnect: (cfg: GitHubConfig) => void;
  onDisconnect: () => void;
  onClose: () => void;
}

export function GitHubModal({
  initial,
  hasLocalApi,
  onConnect,
  onDisconnect,
  onClose,
}: GitHubModalProps) {
  const [owner, setOwner] = useState(initial?.owner ?? '');
  const [repo, setRepo] = useState(initial?.repo ?? '');
  const [branch, setBranch] = useState(initial?.branch ?? 'main');
  const [token, setToken] = useState(initial?.token ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!owner.trim() || !repo.trim() || !token.trim()) return;
    onConnect({
      owner: owner.trim(),
      repo: repo.trim(),
      branch: branch.trim() || 'main',
      token: token.trim(),
    });
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={16} /> Kết nối Repo Private (GitHub)
          </h3>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)' }}>
          Token chỉ lưu trong trình duyệt này (<code>localStorage</code>) và gửi thẳng tới{' '}
          <code>api.github.com</code>. Tạo <strong>Fine-grained PAT</strong> chỉ cấp quyền{' '}
          <strong>Contents: Read and write</strong> cho đúng 1 repo Private chứa game.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="grid-2">
            <div className="field">
              <label>GitHub Owner / User</label>
              <input
                className="input"
                placeholder="vd: luan-dev"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Tên Repo Private</label>
              <input
                className="input"
                placeholder="vd: my-little-world"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Branch</label>
            <input
              className="input"
              placeholder="main"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Fine-grained Personal Access Token</label>
            <input
              className="input"
              type="password"
              placeholder="github_pat_..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 6 }}>
            {initial ? (
              <button type="button" className="btn btn-danger btn-sm" onClick={onDisconnect}>
                {hasLocalApi ? 'Về chế độ Local' : 'Xóa token'}
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-sm" onClick={onClose}>
                Đóng
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Kết nối & Tải dữ liệu
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
