import type { Reaction, ReactionCatalog } from '../types/schema';

const key = (ids: string[]) => [...ids].sort().join('|');
export function combine(rules: Reaction[], ids: string[], from?: string) {
  if (from)
    return ids.length === 1
      ? rules.find((r) =>
          r.links.some((x) => x.from === from && x.add === ids[0]),
        )
      : undefined;
  if (ids.length < 2 || ids.length > 3 || new Set(ids).size !== ids.length)
    return;
  return rules.find((r) => key(r.inputs) === key(ids));
}
export function checkRules(c: ReactionCatalog) {
  const ids = new Set(c.reactions.map((x) => x.id)),
    elements = new Set(c.elements.map((e) => e.id)),
    seen = new Set<string>();
  if (ids.size !== c.reactions.length) return 'Trùng ID phản ứng.';
  for (const r of c.reactions) {
    if (
      !/^[a-z0-9_]+$/.test(r.id) ||
      elements.has(r.id) ||
      !r.name.trim() ||
      !r.effect.trim()
    )
      return 'Cần ID riêng, tên và hiệu ứng.';
    if (
      ![2, 3].includes(r.inputs.length) ||
      new Set(r.inputs).size !== r.inputs.length ||
      r.inputs.some((x) => !elements.has(x))
    )
      return 'Chọn 2 hoặc 3 nguyên tố khác nhau.';
    const k = key(r.inputs);
    if (seen.has(k)) return 'Tổ hợp nguyên tố đã tồn tại.';
    seen.add(k);
    for (const l of r.links) {
      const k = l.from + '>' + l.add;
      if (!ids.has(l.from) || !elements.has(l.add))
        return 'Thiếu nguồn nối tiếp ở ' + r.name;
      if (seen.has(k)) return 'Bước nối tiếp đã có kết quả khác.';
      seen.add(k);
    }
  }
  return null;
}
