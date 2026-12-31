# [![Matrix Kana for Frame-Rust](docs/cover.png)](docs/cover-original.png)

**English** · [Русский](README.ru.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md)

A live wallpaper for [Frame-Rust](https://github.com/aliumutidiz/frame-rust). A wave of colour moves through falling columns of kana, kanji and code. The animation runs locally on an HTML canvas and works offline without Steam or Wallpaper Engine.

Matrix Kana looks especially striking on **OLED monitors**, where the glowing characters stand out against deep black. Try it with a **translucent interface** to see the colour wave drift behind your windows and panels.

## Install

[English ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-en.zip) · [Русский ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-ru.zip) · [Español ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-es.zip) · [简体中文 ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-zh-CN.zip)

1. Download one ZIP in the language you want for the wallpaper settings. Leave it zipped.
2. In Frame-Rust, choose **Import → Import File or Archive…** and select the ZIP.
3. Select **Matrix Kana** in your library and open **Properties**. Use **Fall speed (WE)** to adjust the rain.

Frame-Rust 3.9.0 reads custom labels from the wallpaper. To switch languages, import the corresponding ZIP. All four editions have the same animation and defaults.

## Two looks to try

![Glowing columns of Japanese characters on black, shown at 16 px](docs/detail.png)

| Setting | Default | Screenshot above |
| --- | ---: | ---: |
| Character size | 7 px | 16 px |
| Rain density | 40 | 63 |
| Gaps in streams | 60% | 34% |
| Glow strength | 45% | 67% |
| Glow radius | 8 px | 7 px |

Both use a fall speed of **30** and the **256-character** set. Switch to kana only (148) or the original set (64) for a different texture. If you see empty squares, install a Japanese font such as Noto Sans JP.

Each effect has its own switch under **Effects**. Keep the glow and bright leading characters, for example, while turning off character changes, twin streams, erasing streams, gap filling, brief pauses and film grain. You can also reverse the colour wave or change the gradient direction.

<details>
<summary>View the default wallpaper at 7 px</summary>

![View the default wallpaper at 7 px](docs/matrix-kana.png)

</details>

## Build from source

With Python 3.10+ and no extra packages, run these commands from the repository root. The build checks the translations in `locales/` and verifies all four ZIPs in `dist/`.

~~~sh
python -m unittest
python build.py
~~~

### Visual inspiration

[Colorful Matrix](https://steamcommunity.com/sharedfiles/filedetails/?id=1103493745) · [Matrix OLED Burn-in Safe](https://steamcommunity.com/sharedfiles/filedetails/?id=3732324377) · [Code Rain 1999](https://github.com/E11i0t09/Code-Rain-1999-frame-rust)
