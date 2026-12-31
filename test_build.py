"""Regression checks for the four Frame-Rust editions."""
import json
import re
import unittest

import build


class Editions(unittest.TestCase):
    def test_properties_and_rendering(self):
        reference = build.compile_bundle("en")
        schema = build.load(build.SRC / "properties.json")
        self.assertEqual(build.LANGUAGES, ("en", "ru", "es", "zh-CN"))
        for lang in build.LANGUAGES:
            with self.subTest(lang=lang):
                bundle = build.compile_bundle(lang)
                for name in ("preset.js", "rain.js"):
                    self.assertEqual(bundle[name], reference[name])
                self.assertIn(f'lang="{lang}"', bundle["index.html"].decode())
                p = json.loads(bundle["project.json"])
                self.assertEqual(p["type"], "web")
                self.assertIn(p["file"], bundle)
                self.assertTrue((build.ROOT / "docs" / "matrix-kana.png").is_file())
                labels = build.load(build.ROOT / "locales" / f"{lang}.json")
                self.assertEqual(p["description"], labels["description"])
                props = p["general"]["properties"]
                self.assertEqual(list(props), list(schema))
                for i, (key, prop) in enumerate(props.items(), 1):
                    self.assertEqual(prop.pop("order"), i)
                    self.assertEqual(prop.pop("text"), labels[key])
                    if "options" in prop:
                        for item in prop["options"]:
                            self.assertEqual(item["label"], labels[key + "." + item["value"]])
                        prop["options"] = [item["value"] for item in prop["options"]]
                    self.assertEqual(prop, schema[key])

    def test_install_guides(self):
        for lang in build.LANGUAGES:
            path = "README.md" if lang == "en" else f"README.{lang}.md"
            guide = (build.ROOT / path).read_text(encoding="utf-8")
            for target in re.findall(r"\]\(([^)]+)\)", guide):
                if not target.startswith("https://"):
                    self.assertTrue((build.ROOT / target).is_file(), target)
            for edition in build.LANGUAGES:
                self.assertIn(f"/releases/latest/download/Matrix-Kana-{edition}.zip", guide)
