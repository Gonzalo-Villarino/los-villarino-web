"""Build the frozen ten-country search with Python 3.10+ and the RENAPER CSV."""
import csv
import gzip
import hashlib
import json
from collections import Counter
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public/data"
ESTIMATES = ["uruguay", "mexico", "chile", "peru", "cuba", "filipinas"]
HEADER = "surname es_2025 br_2022 us_2020 ar_2021 uy_2014 mx_2014 cl_2014 pe_2014 cu_2014 ph_2014".split()
V1 = "97f11ca478d2705179b8933d8beb0663980ba2b59a9ba9c8430028a2cab6c7c8"
RENAPER = "8dfaf97f571bda10215e9ff40452fd3eaf98629c39f9f1c9fe929ae300b2cd0e"
SELECTION = "580f6e73f4f12567d1166dc538f96b06ad6d5025ac41ab5f5a4716dbc8ac89d4"
STUDY = "7063b780da7347fdac293276a4a19e31f349e269f69bd0b31fd99f2e9ca340f9"


def checked(path, digest):
    data = path.read_bytes()
    if path.suffix == ".gz":
        data = gzip.decompress(data)
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected source version: {path}")
    return data.decode("utf-8").splitlines()


def argentina(path):
    counts = Counter()
    reference = {}
    rows = csv.reader(checked(path, RENAPER))
    next(rows)
    for name, count, _, province in rows:
        # Preserve exact spellings and add published rows, including repeated keys.
        if name != " ".join(name.split()) or not re.fullmatch(r"[A-ZÑÇÜÖÄÒÛÙËÌÈ][A-ZÑÇÜÖÄÒÛÙËÌÈ '-]*", name):
            continue
        counts[name] += int(count)
        if name == "VILLARINO":
            if province in reference:
                raise ValueError("Repeated Villarino jurisdiction")
            reference[province] = int(count)
    if len(counts) != 136770 or len(reference) != 9 or sum(reference.values()) != 1398:
        raise ValueError("Unexpected provincial subtotals")
    return counts, sorted(reference.items(), key=lambda item: -item[1])


def estimates():
    columns = [{} for _ in ESTIMATES]
    selected = csv.reader(checked(ROOT / "analysis/selected-estimates-2014.csv", SELECTION))
    if next(selected) != ["surname", *HEADER[5:]]:
        raise ValueError("Unexpected country order")
    for name, *values in selected:
        for col, value in zip(columns, values, strict=True):
            if value:
                if name in col or int(value) <= 0:
                    raise ValueError(f"Invalid comparison for {name}")
                col[name] = int(value)
    if any(len(col) != 200 for col in columns):
        raise ValueError("Unexpected selection size")
    for row in csv.DictReader(checked(DATA / "forebears-2014-v1.csv", STUDY)):
        if row["place_id"] in ESTIMATES:
            col = columns[ESTIMATES.index(row["place_id"])]
            value = int(row["people"])
            if col.setdefault(row["surname"].upper(), value) != value:
                raise ValueError(f"Conflicting 2014 estimates for {row}")
    return columns


def build(path):
    old = csv.reader(checked(DATA / "surnames-v1.tsv.gz", V1), delimiter="\t")
    if next(old) != HEADER[:4]:
        raise ValueError("Unexpected v1 header")
    previous = {name: row for name, *row in old}
    ar, provinces = argentina(path)
    extra = [ar, *estimates()]
    names = sorted(set(previous).union(*extra))
    if [col["VILLARINO"] for col in extra] != [1398, 174, 1175, 74, 134, 124, 5232]:
        raise ValueError("Unexpected reference counts")
    rows = ["\t".join(HEADER)]
    for name in names:
        cells = [name, *previous.get(name, ["", "", ""])]
        rows.append("\t".join(cells + [str(col.get(name, "")) for col in extra]))
    data = ("\n".join(rows) + "\n").encode("utf-8")
    coverage = {
        "spellings": len(names),
        "columns": dict(zip(HEADER[1:], [86512, 201601, 156621] + [len(col) for col in extra], strict=True)),
        "argentina": dict(provinces),
    }
    (DATA / "surnames-v2.tsv.gz").write_bytes(gzip.compress(data, compresslevel=9, mtime=0))
    (ROOT / "src/data/surname-coverage-v2.json").write_text(
        json.dumps(coverage, ensure_ascii=False, indent=2) + "\n", encoding="utf-8",
    )
    print(len(names), "spellings. SHA-256 (uncompressed)", hashlib.sha256(data).hexdigest())


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 analysis/build_surname_extension.py apellidos_cantidad_personas_provincia.csv")
    build(Path(sys.argv[1]))
