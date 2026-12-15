import { useState } from 'react';
import type {
  Reaction,
  ReactionCatalog,
  BossDefinition,
} from '../types/schema';
import { combine, checkRules } from '../utils/reactions';

type Option = { id: string; name: string };
function choice(
  list: Option[],
  value: string,
  change: (id: string) => void,
  label: string,
) {
  return (
    <select
      aria-label={label}
      className="input"
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      {list.map((x) => (
        <option key={x.id} value={x.id}>
          {x.name}
        </option>
      ))}
    </select>
  );
}
export function ReactionEditor({
  catalog,
  rule,
  isNew,
  update,
}: {
  catalog: ReactionCatalog;
  rule: Reaction;
  isNew: boolean;
  update: (r: Reaction) => void;
}) {
  const [steps, setSteps] = useState<string[]>([]);
  const [start, setStart] = useState<string[] | null>(null);
  const elements = catalog.elements ?? [];
  if (!elements.length)
    return <p>Chưa có VillageReactions.json trong nguồn dữ liệu này.</p>;
  const rules = isNew
    ? [...catalog.reactions, rule]
    : catalog.reactions.map((r) => (r.id === rule.id ? rule : r));
  const error = checkRules({ ...catalog, reactions: rules });
  const label = (id: string) => elements.find((x) => x.id === id)?.name ?? id;
  const initial = start ?? rule.inputs;
  let result = combine(rules, initial);
  const log = [
    initial.map(label).join(' + ') +
      ' → ' +
      (result?.name ?? 'Chưa có phản ứng'),
  ];
  for (const step of steps) {
    if (!result) break;
    const next = combine(rules, [step], result.id);
    log.push(
      result.name + ' + ' + label(step) + ' → ' + (next?.name ?? 'Không khớp'),
    );
    result = next;
  }
  const current = result;
  const options = current
    ? elements.filter((e) => combine(rules, [e.id], current.id))
    : [];
  function toggle(id: string) {
    const next = initial.includes(id)
      ? initial.filter((x) => x !== id)
      : [...initial, id];
    setStart(next);
    setSteps([]);
  }
  function change(r: Reaction) {
    setStart(null);
    setSteps([]);
    update(r);
  }
  const row = {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: 6,
    marginBlock: 10,
  };
  return (
    <>
      <section className="card">
        <h3 className="card-title">
          Thử chuỗi · {current ? steps.length + 1 : 0} phản ứng
        </h3>
        <small>
          Chọn 2–3 nguyên tố ban đầu. Sau đó dùng các nút nối bên dưới để thêm
          từng nguyên tố.
        </small>
        <div style={row}>
          {elements.map((e) => (
            <button
              type="button"
              className={
                'btn btn-sm ' + (initial.includes(e.id) ? 'btn-primary' : '')
              }
              key={e.id}
              disabled={initial.length >= 3 && !initial.includes(e.id)}
              aria-pressed={initial.includes(e.id)}
              onClick={() => toggle(e.id)}
            >
              {e.name}
            </button>
          ))}
        </div>
        <div style={{ maxHeight: 170, overflowY: 'auto', lineHeight: 1.8 }}>
          {log.slice(-6).map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
        {current && (
          <p>
            <strong>{current.name}</strong> · {current.effect}
          </p>
        )}
        <div style={row}>
          {options.map((e) => (
            <button
              type="button"
              key={e.id}
              className="btn btn-primary"
              onClick={() => setSteps([...steps, e.id])}
            >
              + {e.name} → {combine(rules, [e.id], current?.id)?.name}
            </button>
          ))}
          {current && !options.length && <span>Chưa có bước nối.</span>}
          <button
            type="button"
            className="btn"
            disabled={!steps.length}
            onClick={() => setSteps(steps.slice(0, -1))}
          >
            Lùi một bước
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setStart(null);
              setSteps([]);
            }}
          >
            Về công thức gốc
          </button>
        </div>
      </section>
      <section className="card">
        <h3 className="card-title">Công thức trực tiếp</h3>
        <div className="grid-2">
          <label>
            Mã
            <input
              className="input"
              disabled={!isNew}
              value={rule.id}
              onChange={(e) => change({ ...rule, id: e.target.value.trim() })}
            />
          </label>
          <label>
            Tên kết quả
            <input
              className="input"
              value={rule.name}
              onChange={(e) => change({ ...rule, name: e.target.value })}
            />
          </label>
        </div>
        <div className="grid-3">
          {rule.inputs.map((v, i) => (
            <label key={i}>
              Nguyên tố {i + 1}
              {choice(
                elements,
                v,
                (id) =>
                  change({
                    ...rule,
                    inputs: rule.inputs.map((x, j) => (j === i ? id : x)),
                  }),
                'Nguyên tố ' + (i + 1),
              )}
            </label>
          ))}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() =>
            change({
              ...rule,
              inputs:
                rule.inputs.length === 3
                  ? rule.inputs.slice(0, 2)
                  : [
                      ...rule.inputs,
                      elements.find((e) => !rule.inputs.includes(e.id))!.id,
                    ],
            })
          }
        >
          {rule.inputs.length === 3
            ? 'Bỏ nguyên tố thứ ba'
            : '+ Nguyên tố thứ ba'}
        </button>
        <label className="field">
          Hiệu ứng
          <input
            className="input"
            value={rule.effect}
            onChange={(e) => change({ ...rule, effect: e.target.value })}
          />
        </label>
        <h4>Đường nối tạo ra {rule.name}</h4>
        {rule.links.map((l, i) => {
          const patch = (v: Partial<typeof l>) =>
            change({
              ...rule,
              links: rule.links.map((p, j) => (i === j ? { ...p, ...v } : p)),
            });
          return (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto 1fr auto',
                gap: 8,
                alignItems: 'center',
                marginBlock: 8,
              }}
            >
              {choice(
                rules,
                l.from,
                (from) => patch({ from }),
                'Kết quả trước',
              )}{' '}
              +{' '}
              {choice(
                elements,
                l.add,
                (add) => patch({ add }),
                'Nguyên tố thêm',
              )}
              <button
                type="button"
                className="btn"
                onClick={() =>
                  change({
                    ...rule,
                    links: rule.links.filter((_, j) => j !== i),
                  })
                }
              >
                Bỏ
              </button>
            </div>
          );
        })}
        <button
          type="button"
          className="btn"
          onClick={() =>
            change({
              ...rule,
              links: [
                ...rule.links,
                { from: rules[0].id, add: elements[0].id },
              ],
            })
          }
        >
          + Đường nối
        </button>
        {error && <p className="error-banner">{error}</p>}
      </section>
      <details className="card">
        <summary>Thuộc tính, trạng thái và môi trường</summary>
        <p>{catalog.damageTypes.map((x) => x.name).join(' · ')}</p>
        <div className="grid-2">
          {elements.map((e) => (
            <div key={e.id}>
              {e.name} → {e.status}
            </div>
          ))}
        </div>
        {catalog.weather.map((w) => (
          <p key={w.name}>
            {w.name} ·{' '}
            {w.changes
              .map(
                (x) =>
                  (catalog.damageTypes.find((d) => d.id === x.id)?.name ??
                    label(x.id)) +
                  ' ' +
                  (x.pct > 0 ? '+' : '') +
                  x.pct +
                  '%',
              )
              .join(' · ')}
          </p>
        ))}
      </details>
    </>
  );
}

export function BossElements({
  boss,
  catalog,
  update,
}: {
  boss: BossDefinition;
  catalog: ReactionCatalog;
  update: (b: BossDefinition) => void;
}) {
  const options = [...catalog.damageTypes, ...catalog.elements];
  const names = (ids: string[] = []) =>
    ids.map((id) => options.find((x) => x.id === id)?.name ?? id).join(' + ');
  const resistance = boss.resistances ?? [];
  const picks = (
    values: string[] = [],
    set: (next: string[]) => void,
    list = options,
  ) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBlock: 8 }}>
      {list.map((e) => {
        const active = values.includes(e.id);
        return (
          <button
            type="button"
            key={e.id}
            className={'btn btn-sm ' + (active ? 'btn-primary' : '')}
            disabled={!active && values.length >= 3}
            aria-pressed={active}
            onClick={() =>
              set(active ? values.filter((x) => x !== e.id) : [...values, e.id])
            }
          >
            {e.name}
          </button>
        );
      })}
    </div>
  );
  return (
    <section className="card">
      <h3 className="card-title">Thuộc tính · {names(boss.affinities)}</h3>
      <details>
        <summary>Chỉnh thuộc tính chính</summary>
        {picks(boss.affinities, (affinities) =>
          update({ ...boss, affinities }),
        )}
      </details>
      {boss.phases.map((p, i) => {
        const patch = (part: Partial<typeof p>) =>
          update({
            ...boss,
            phases: boss.phases.map((phase, j) =>
              i === j ? { ...phase, ...part } : phase,
            ),
          });
        return (
          <details key={i}>
            <summary>
              Pha {p.phaseNumber} · {names(p.affinities)} · Yếu trước{' '}
              {names(p.weaknesses)}
            </summary>
            Thuộc tính
            {picks(p.affinities, (affinities) => patch({ affinities }))}
            Điểm yếu
            {picks(p.weaknesses, (weaknesses) => patch({ weaknesses }))}
          </details>
        );
      })}
      <details>
        <summary>Kháng cơ bản (%) · Số âm là điểm yếu</summary>
        <div className="grid-3">
          {options.map((x) => (
            <label key={x.id}>
              {x.name}
              <input
                className="input"
                type="number"
                min={-100}
                max={100}
                value={resistance.find((r) => r.id === x.id)?.pct ?? 0}
                onChange={(e) =>
                  update({
                    ...boss,
                    resistances: [
                      ...resistance.filter((r) => r.id !== x.id),
                      {
                        id: x.id,
                        pct: Math.max(
                          -100,
                          Math.min(100, Number(e.target.value)),
                        ),
                      },
                    ],
                  })
                }
              />
            </label>
          ))}
        </div>
      </details>
      <details>
        <summary>Hệ sát thương theo kỹ năng</summary>
        {boss.skills.map((s, i) => (
          <details key={i}>
            <summary>
              {s.name} · {names([s.damageType ?? 'physical'])} ·{' '}
              {names(s.elements)}
            </summary>
            {picks(
              s.elements,
              (elements) =>
                update({
                  ...boss,
                  skills: boss.skills.map((x, j) =>
                    i === j ? { ...x, elements } : x,
                  ),
                }),
              catalog.elements,
            )}
            {choice(
              catalog.damageTypes,
              s.damageType ?? 'physical',
              (damageType) =>
                update({
                  ...boss,
                  skills: boss.skills.map((x, j) =>
                    i === j ? { ...x, damageType } : x,
                  ),
                }),
              'Loại sát thương',
            )}
          </details>
        ))}
      </details>
    </section>
  );
}
