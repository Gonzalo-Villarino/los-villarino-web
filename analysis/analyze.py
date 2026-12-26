"""Rebuild the Villarino surname study offline using only Python's standard library."""
import csv
import hashlib
import io
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"
BASE = "forebears-2014-v1"
SHA = "7063b780da7347fdac293276a4a19e31f349e269f69bd0b31fd99f2e9ca340f9"


def require(ok, text):
    if not ok:
        raise ValueError(text)


def read_data():
    raw = (DATA / (BASE + ".csv")).read_bytes()
    require(hashlib.sha256(raw).hexdigest() == SHA, "Frozen input differs from v1. Check the CSV and line endings.")
    rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8"))))
    require(len(rows) == 87, "Expected 55 comparison and 32 supplemental rows")
    world, freq, extra, seen = {}, {}, [], set()
    for row in rows:
        name, place = row["surname"], row["place_id"]
        key = name.lower()
        require(row["year"] == "2014" and (key, place) not in seen, "Check year or duplicate observation")
        seen.add((key, place))
        require(row["source"] == "https://forebears.io/surnames/" + key, "Invalid source")
        info = dict(name=name, people=int(row["world_people"]), rank=int(row["world_rank"]))
        require(world.setdefault(key, info) == info, "Inconsistent world figures")
        n = int(row["people"])
        require(n > 0, "Expected positive counts")
        if row["group"] != "archive" and key == "villarino":
            extra.append(dict(es=row["place_es"], en=row["place_en"], count=n))
        if row["group"] == "additional":
            require(key == "villarino" and not row["one_in"] and not row["local_rank"], "Bad supplemental data")
            continue
        rr = [n, int(row["one_in"]), int(row["local_rank"])]
        require(min(rr) > 0, "Expected positive rank and frequency denominator")
        freq.setdefault(key, {})[place] = rr
    keys = list(freq["villarino"])
    require(len(freq) == 5 and len(keys) == 11 and all(list(v) == keys for v in freq.values()), "Incomplete panel")
    require(keys[-1] == "china" and len(extra) == 33, "Unexpected composition")
    total = sum(freq["villarino"][p][0] for p in keys[:-1])
    require(total == 11166 and total + sum(r["count"] for r in extra) == world["villarino"]["people"] == 11417, "Villarino totals differ")
    return world, freq, sorted(extra, key=lambda x: -x["count"])


def summarize(cells, total_world):
    n = sum(cells.values())
    top = max(cells, key=cells.get)
    hhi = sum(x * x for x in cells.values()) / (n * n)
    require(n <= total_world and 0 < hhi <= 1, "Profile outside valid bounds")
    return dict(total=n, coverage=n / total_world, leading=top,
                share=cells[top] / n, concentration=hhi, effective=1 / hhi)


def overlap(a, b):
    # Schoener's D = 1 - half the L1 distance. Use integers until the final division.
    na, nb = sum(a.values()), sum(b.values())
    return sum(min(a[p] * nb, b[p] * na) for p in a) / (na * nb)


def csv_bytes(header, rows):
    text = io.StringIO()
    writer = csv.writer(text, lineterminator="\n")
    writer.writerow(header.split())
    writer.writerows(rows)
    return text.getvalue().encode()


def build():
    world, freq, extra = read_data()
    analysis, summary_rows, pair_rows = {}, [], []
    for panel, size in [("archive", 10), ("extended", 11)]:
        places = list(freq["villarino"])[:size]
        counts = {k: {p: v[p][0] for p in places} for k, v in freq.items()}
        metrics = {k: summarize(v, world[k]["people"]) for k, v in counts.items()}
        pairs = {k: {j: overlap(a, b) for j, b in counts.items()} for k, a in counts.items()}
        for k, m in metrics.items():
            summary_rows.append([panel, size, world[k]["name"]] + list(m.values()))
            for j, d in pairs[k].items():
                require(0 <= d <= 1 and d == pairs[j][k] and (k != j or d == 1), "Invalid overlap")
                pair_rows.append([panel, size, world[k]["name"], world[j]["name"], d])
        analysis[panel] = dict(metrics=metrics, overlap=pairs)
    all_counts = {p: v[0] for p, v in freq["villarino"].items() if p != "china"}
    all_counts.update({r["en"]: r["count"] for r in extra})
    full = summarize(all_counts, world["villarino"]["people"])
    summary_rows.append(["all_villarino", 43, "Villarino"] + list(full.values()))
    payload = dict(sha256=SHA, world=world, frequency=freq, additional=extra, analysis=analysis, full=full)
    return {
        DATA / (BASE + "-summary.csv"): csv_bytes(
            "panel places surname people coverage_fraction leading_place_id leading_share concentration effective_places", summary_rows),
        DATA / (BASE + "-overlap.csv"): csv_bytes(
            "panel places surname_a surname_b overlap_fraction", pair_rows),
        ROOT / "src" / "data" / (BASE + ".json"): (json.dumps(payload, ensure_ascii=False, indent=2) + "\n").encode(),
    }


def bundle(outputs):
    files = [DATA / (BASE + ".csv"), Path(__file__).resolve(), ROOT / "analysis" / "README.md", *outputs]
    files += [ROOT / "analysis" / "plot.R", ROOT / "analysis" / "r-versions.csv",
              ROOT / "src" / "data" / "ggplot-2014-v1.json", DATA / (BASE + ".svg")]
    with zipfile.ZipFile(DATA / (BASE + ".zip"), "w") as archive:
        for path in files:
            name = path.relative_to(ROOT).as_posix()
            archive.writestr(zipfile.ZipInfo(name), path.read_bytes())


if __name__ == "__main__":
    require(sys.argv[1:] in ([], ["--check"]), "Use python3 analysis/analyze.py [--check]")
    results = build()
    for path, content in results.items():
        if "--check" in sys.argv:
            require(content == path.read_bytes(), "Result differs: " + str(path))
        else:
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_bytes(content)
    if "--check" not in sys.argv:
        bundle(results)
    print("Verified 2014 v1, 87 input rows, 11 summary rows, 50 pairwise rows. SHA-256", SHA)
