import { toolKinds, type ToolStats } from '../types/schema';

export function ToolStatsPanel({
  stats,
  onChange,
}: {
  stats: ToolStats;
  onChange?: (stats: ToolStats) => void;
}) {
  const { kind } = stats;
  const labels: Record<Exclude<keyof ToolStats, 'kind'>, string> = {
    tier: 'Bậc vật liệu',
    power: { hoe: 'Lực đào', axe: 'Lực chặt', rod: 'Sức kéo (kg)' }[kind],
    staminaCost: 'Thể lực mỗi lần',
    timeReductionPct:
      kind === 'rod' ? 'Giảm thời gian chờ (%)' : 'Giảm thời gian thao tác (%)',
    bonusChancePct: {
      hoe: 'Thêm khoáng sản (%)',
      axe: 'Thêm gỗ (%)',
      rod: 'Thử lại cá hiếm (%)',
    }[kind],
  };
  return (
    <section style={{ marginBlock: 16 }}>
      <h4>
        {toolKinds[kind]} · Bậc {stats.tier}
      </h4>
      <div className="grid-3">
        {(Object.keys(labels) as Array<keyof typeof labels>).map((k) => (
          <label key={k} className="field">
            {labels[k]}
            {onChange ? (
              <input
                className="input"
                type="number"
                value={stats[k]}
                min={k.endsWith('Pct') ? 0 : 1}
                max={k === 'tier' ? 7 : k.endsWith('Pct') ? 100 : undefined}
                onChange={(e) =>
                  onChange({ ...stats, [k]: Number(e.target.value) })
                }
              />
            ) : (
              <strong>{stats[k]}</strong>
            )}
          </label>
        ))}
      </div>
      {!onChange && <small>Chỉnh chỉ số trong mục Vật phẩm.</small>}
    </section>
  );
}
