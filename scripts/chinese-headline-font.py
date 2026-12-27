"""Builds the two small Chinese headline fonts in src/assets/fonts.

Run it again after changing Chinese copy, so new characters are included
(any that are missing simply show in the visitor's system font):

    pnpm install
    pip install fonttools brotli
    python scripts/chinese-headline-font.py

Source: Noto Sans TC (SIL Open Font License), from @fontsource-variable/noto-sans-tc.
"""
import glob
import io
import re
from pathlib import Path

from fontTools.merge import Merger
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
SLICES = ROOT / "node_modules/@fontsource-variable/noto-sans-tc/files/*.woff2"
WEIGHT = 900


def chinese(text):
    return {c for c in text if ord(c) >= 0x2E80}


def read(path):
    return (ROOT / path).read_text(encoding="utf8")


def build(characters, name):
    wanted = {ord(c) for c in characters}
    parts = []
    for path in sorted(glob.glob(str(SLICES))):
        font = TTFont(path)
        here = wanted & set(font.getBestCmap())
        if not here:
            continue
        wanted -= here
        options = Options(layout_features=[], hinting=False, notdef_outline=True)
        options.drop_tables += ["BASE", "GPOS", "GSUB", "STAT", "vhea", "vmtx", "gasp"]
        subsetter = Subsetter(options)
        subsetter.populate(unicodes=here)
        subsetter.subset(font)
        font = instantiateVariableFont(font, {"wght": WEIGHT})
        data = io.BytesIO()
        font.flavor = None
        font.save(data)
        data.seek(0)
        parts.append(data)

    merged = Merger().merge(parts)
    merged.flavor = "woff2"
    out = ROOT / f"src/assets/fonts/{name}.woff2"
    merged.save(out)
    print(f"{name}: {len(characters) - len(wanted)} characters, {out.stat().st_size / 1024:.0f} KB")
    if wanted:
        print("  not in Noto Sans TC:", "".join(map(chr, sorted(wanted))))


# The ingredient label on the homepage is Chinese in both languages.
hero = re.sub(r"<style.*", "", read("src/components/home/LabelHero.vue"), flags=re.S)
build(chinese(hero), "noto-tc-label")
build(chinese(read("src/locales/zh-tw.json")), "noto-tc-headline")
