"""Build four independent, localised Frame-Rust import archives (Python 3.10+)."""
import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
LANGUAGES = ("en", "ru", "es", "zh-CN")


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def dump(data):
    return json.dumps(data, ensure_ascii=False, indent=2)


def compile_bundle(lang):
    labels = load(ROOT / "locales" / f"{lang}.json")
    glyphs = load(SRC / "glyphs.json")
    props = load(SRC / "properties.json")
    required = {"description", *props}
    defaults, ranges = {}, {}
    for number, (key, prop) in enumerate(props.items(), 1):
        prop.update(order=number, text=labels[key])
        kind, value = prop["type"], prop["value"]
        if kind == "text":
            continue
        defaults[key] = value
        if kind == "combo":
            options = prop["options"]
            if value not in options:
                raise ValueError(f"Unknown option for {key}")
            required.update(f"{key}.{opt}" for opt in options)
            prop["options"] = [{"value": opt, "label": labels[f"{key}.{opt}"]} for opt in options]
        elif kind == "slider":
            if not prop["min"] <= value <= prop["max"]:
                raise ValueError(f"Invalid default for {key}")
            ranges[key] = [prop["min"], prop["max"]]
        elif kind != "bool" or not isinstance(value, bool):
            raise ValueError(f"Invalid property {key}")
    if set(labels) != required or not all(v.strip() for v in labels.values()):
        raise ValueError(f"Check translation keys for {lang}")
    if len(set(glyphs["extended"])) != 256 or len(glyphs["extended"]) != 256:
        raise ValueError("Extended set must contain 256 different characters")
    project = {
        "title": f"Matrix Kana · {lang.upper()}",
        "type": "web", "file": "index.html", "preview": "preview.png",
        "description": labels["description"],
        "general": {"properties": props, "supportsaudioprocessing": False},
    }
    settings = {"defaults": defaults, "ranges": ranges, "sets": glyphs}
    html = (SRC / "index.html").read_text(encoding="utf-8")
    return {
        "project.json": (dump(project) + "\n").encode(),
        "index.html": html.replace('lang="en"', f'lang="{lang}"').encode(),
        "rain.js": (SRC / "rain.js").read_text(encoding="utf-8").encode(),
        "preset.js": ("const matrixPreset = " + dump(settings) + ";\n").encode(),
    }


def build(preview=False):
    out = ROOT / "dist"
    out.mkdir(exist_ok=True)
    for lang in LANGUAGES:
        files = compile_bundle(lang)
        dest = out / f"Matrix-Kana-{lang}"
        dest.mkdir(exist_ok=True)
        if not preview:
            files["preview.png"] = (ROOT / "docs" / "matrix-kana.png").read_bytes()
        for name, data in files.items():
            (dest / name).write_bytes(data)
        if preview:
            continue
        path = dest.with_suffix(".zip")
        with ZipFile(path, "w") as archive:
            for name, data in files.items():
                entry = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, data, compress_type=ZIP_DEFLATED)
        with ZipFile(path) as archive:
            if archive.testzip() or {k: archive.read(k) for k in archive.namelist()} != files:
                raise ValueError(f"Archive verification failed for {path.name}")
        print(f"Verified {path.name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--preview", action="store_true", help="Generate unpacked previews only")
    build(parser.parse_args().preview)
