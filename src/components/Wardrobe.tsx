import { useState } from 'react';
import {
  slots,
  bonuses,
  type OutfitDefinition,
  type ClothingPiece,
  type ItemDefinition,
} from '../types/schema';

type Slot = ClothingPiece['slot'];
const order = Object.keys(slots) as Slot[];

export function Wardrobe({
  all,
  items,
  outfit,
  onChange,
}: {
  all: OutfitDefinition[];
  items: ItemDefinition[];
  outfit: OutfitDefinition;
  onChange: (o: OutfitDefinition) => void;
}) {
  const [selection, setSelection] = useState<Record<string, string>>({});
  const [active, setActive] = useState<Slot>('head');
  const pieces = outfit.pieces;
  if (!pieces)
    return (
      <button
        className="btn"
        type="button"
        disabled={!outfit.id || !outfit.title}
        onClick={() =>
          onChange({
            ...outfit,
            tier: 1,
            pieces: order.map((slot) => ({
              id: outfit.id + '_' + slot,
              slot,
              name: slots[slot] + ' · ' + outfit.title,
              color: slot === 'bottom' ? outfit.bottomColor : outfit.topColor,
              stat: 'stamina',
              value: 1,
              buyPrice: 50,
              inputs: [{ itemId: 'wood', amount: 1 }],
            })),
          })
        }
      >
        Tách thành 5 món
      </button>
    );
  const catalog = [
    ...pieces,
    ...all.filter((o) => o.id !== outfit.id).flatMap((o) => o.pieces ?? []),
  ];
  const worn = order.map(
    (slot) =>
      catalog.find((p) => p.slot === slot && p.id === selection[slot]) ??
      pieces.find((p) => p.slot === slot)!,
  );
  const totals = new Map<ClothingPiece['stat'], number>();
  for (const p of worn) totals.set(p.stat, (totals.get(p.stat) ?? 0) + p.value);
  const piece = pieces.find((p) => p.slot === active)!;
  const update = (patch: Partial<ClothingPiece>) =>
    onChange({
      ...outfit,
      ...(patch.color && active === 'top' ? { topColor: patch.color } : {}),
      ...(patch.color && active === 'bottom'
        ? { bottomColor: patch.color }
        : {}),
      pieces: pieces.map((p) => (p === piece ? { ...p, ...patch } : p)),
    });
  const materials = items.filter(
    (i) =>
      ['material', 'boss_drop', 'region_drop'].includes(i.group ?? '') ||
      i.itemId === 'ing_to_nhen_duong' ||
      piece.inputs.some((x) => x.itemId === i.itemId),
  );
  return (
    <div style={{ display: 'grid', gap: 12, marginBlock: 16, minWidth: 0 }}>
      <strong>Phối thử · {worn.reduce((n, p) => n + p.buyPrice, 0)} xu</strong>
      {worn.map((p) => (
        <label
          key={p.slot}
          style={{
            display: 'grid',
            gridTemplateColumns: '90px 18px minmax(0,1fr)',
            gap: 8,
            alignItems: 'center',
          }}
        >
          {slots[p.slot]}
          <span style={{ background: p.color, height: 18, borderRadius: 5 }} />
          <select
            className="input"
            value={p.id}
            onChange={(e) =>
              setSelection({ ...selection, [p.slot]: e.target.value })
            }
          >
            {catalog
              .filter((x) => x.slot === p.slot)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name} · {bonuses[x.stat]} +{x.value}
                </option>
              ))}
          </select>
        </label>
      ))}
      <strong>
        {[...totals].map(([s, v]) => bonuses[s] + ' +' + v).join(' · ')}
      </strong>
      <button type="button" className="btn" onClick={() => setSelection({})}>
        Đặt lại phối thử
      </button>
      <small>
        Phối thử không thay đổi dữ liệu. Phần dưới chỉnh từng món của{' '}
        {outfit.title}.
      </small>
      <div className="grid-2">
        <label>
          Chỉnh vị trí
          <select
            className="input"
            value={active}
            onChange={(e) => setActive(e.target.value as Slot)}
          >
            {order.map((s) => (
              <option key={s} value={s}>
                {slots[s]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Bậc thiết kế
          <select
            className="input"
            value={outfit.tier}
            onChange={(e) => onChange({ ...outfit, tier: +e.target.value })}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        {piece.id}
        <input
          className="input"
          value={piece.name}
          onChange={(e) => update({ name: e.target.value })}
        />
      </label>
      <div className="grid-2">
        <label>
          Màu
          <input
            className="input"
            type="color"
            value={piece.color}
            onChange={(e) => update({ color: e.target.value })}
          />
        </label>
        <label>
          Giá mua (xu)
          <input
            className="input"
            type="number"
            min={1}
            value={piece.buyPrice}
            onChange={(e) => update({ buyPrice: +e.target.value })}
          />
        </label>
        <label>
          Chỉ số
          <select
            className="input"
            value={piece.stat}
            onChange={(e) =>
              update({ stat: e.target.value as ClothingPiece['stat'] })
            }
          >
            {Object.entries(bonuses).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mức cộng
          <input
            className="input"
            type="number"
            min={1}
            value={piece.value}
            onChange={(e) => update({ value: +e.target.value })}
          />
        </label>
      </div>
      <strong>Chế tạo 1 món</strong>
      {piece.inputs.map((x, i) => (
        <div
          key={i}
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0,1fr) 75px auto',
            gap: 6,
          }}
        >
          <select
            aria-label="Nguyên liệu"
            className="input"
            value={x.itemId}
            onChange={(e) =>
              update({
                inputs: piece.inputs.map((a) =>
                  a === x ? { ...a, itemId: e.target.value } : a,
                ),
              })
            }
          >
            {materials.map((m) => (
              <option key={m.itemId} value={m.itemId}>
                {m.displayName}
              </option>
            ))}
          </select>
          <input
            aria-label="Số lượng"
            className="input"
            type="number"
            min={1}
            value={x.amount}
            onChange={(e) =>
              update({
                inputs: piece.inputs.map((a) =>
                  a === x ? { ...a, amount: +e.target.value } : a,
                ),
              })
            }
          />
          <button
            className="btn"
            type="button"
            disabled={piece.inputs.length === 1}
            onClick={() =>
              update({ inputs: piece.inputs.filter((a) => a !== x) })
            }
          >
            Bỏ
          </button>
        </div>
      ))}
      <button
        className="btn"
        type="button"
        disabled={piece.inputs.length >= 9} onClick={() => {
          const next = materials.find(
            (m) => !piece.inputs.some((x) => x.itemId === m.itemId),
          );
          if (next)
            update({
              inputs: [...piece.inputs, { itemId: next.itemId, amount: 1 }],
            });
        }}
      >
        + Nguyên liệu
      </button>
    </div>
  );
}
