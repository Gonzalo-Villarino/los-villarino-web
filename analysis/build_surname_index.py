"""Build the browser lookup from three pinned, aggregate data sources."""
import csv
import gzip
import hashlib
from pathlib import Path
import re
import sys

import openpyxl
import xlrd

HASHES = (
    "93e894da8e33332a11725bf07295db5607d64e2d40d3a8d3607fcd42f8f2cf28",
    "feb3a1ff88bd45be52b18f5eab6ceace2ff8fce632269e49e15d489fc7e7e097",
    "2e773c7edd934bb340b09be46e5d991b74a65cd63f547c94f80b6e233db462b3",
)
OUTPUT = Path(__file__).resolve().parents[1] / "public/data/surnames-v1.tsv.gz"


def spain(path):
    # Both frequency bands. The first total is for the first surname only.
    for sheet in xlrd.open_workbook(str(path)).sheets():
        for row in range(5, sheet.nrows):
            _, name, count = sheet.row_values(row, end_colx=3)
            yield name, int(count)


def brazil(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            if row["sobrenome_BR"]:
                yield row["token"].upper(), int(row["sobrenome_BR"])


def united_states(path):
    book = openpyxl.load_workbook(path, read_only=True, data_only=True)
    for name, rank, count in book.active.iter_rows(min_row=4, max_col=3, values_only=True):
        if isinstance(rank, int) and isinstance(count, int) and name != "ALL OTHER NAMES":
            yield name, count
    book.close()


def build(paths):
    columns = []
    for path, digest, reader, size, reference in zip(
        paths, HASHES, (spain, brazil, united_states),
        (86512, 201601, 156621), (1681, 169, 490), strict=True,
    ):
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f"{path} differs from the v1 source")
        data = {}
        for name, count in reader(path):
            if name in data or count <= 0 or not re.fullmatch(r"[A-ZÑÇ][A-ZÑÇ '·]*", name):
                raise ValueError(f"Invalid or duplicate name in {path}: {name!r}")
            data[name] = count
        if len(data) != size or data["VILLARINO"] != reference:
            raise ValueError(f"Unexpected coverage in {path}")
        columns.append(data)
    names = sorted(set().union(*columns))
    rows = ["surname\tes_2025\tbr_2022\tus_2020"]
    for name in names:
        rows.append("\t".join([name] + [str(col.get(name, "")) for col in columns]))
    content = ("\n".join(rows) + "\n").encode("utf-8")
    print(len(names), "spellings. SHA-256 (uncompressed)", hashlib.sha256(content).hexdigest())
    OUTPUT.write_bytes(gzip.compress(content, compresslevel=9, mtime=0))


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("Usage: python build_surname_index.py spain.xls br.csv usa.xlsx")
    build(list(map(Path, sys.argv[1:])))
