import names from "@/data/first-names.json";

export const normalize = (v: string) =>
  v
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+villarino$/, "");
let before = 0;
export const firstNames = Object.entries(names)
  .sort(([a], [b]) => (Number(b) || 0) - (Number(a) || 0))
  .flatMap(([n, group]) => {
    const rank = n === "unknown" ? null : before + 1;
    before += group.length;
    return group.map((name) => ({
      name,
      key: normalize(name),
      count: Number(n) || null,
      rank,
      tied: group.length > 1,
    }));
  });
export const ranked = firstNames.filter((row) => row.rank !== null).length;
