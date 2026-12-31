# [![Matrix Kana 动态壁纸](docs/cover.png)](docs/cover-original.png)

[English](README.md) · [Русский](README.ru.md) · [Español](README.es.md) · **简体中文**

一款适用于 [Frame-Rust](https://github.com/aliumutidiz/frame-rust) 的动态壁纸。假名、汉字和代码符号组成的字符流从屏幕上方落下，彩色波浪在列间流动。动画通过 HTML Canvas 在本地绘制，可离线使用，无需 Steam 或 Wallpaper Engine。

Matrix Kana 特别适合 **OLED 显示器**，深邃的黑色背景让发光的字符格外醒目。搭配**半透明界面**使用时，还能透过窗口和面板看到彩色波浪缓缓流过。

## 安装

[English ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-en.zip) · [Русский ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-ru.zip) · [Español ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-es.zip) · [简体中文 ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-zh-CN.zip)

1. 按照你希望在壁纸设置中使用的语言，下载一个 ZIP 文件，无需解压。
2. 在 Frame-Rust 中选择 **导入 → 导入文件或压缩包…**，然后选择下载的 ZIP 文件。
3. 在壁纸库中选中 **Matrix Kana**，打开 **属性**，通过 **下落速度（WE）** 调整代码雨的速度。

Frame-Rust 3.9.0 从壁纸文件中读取自定义设置的名称。如需切换语言，请导入对应语言的 ZIP 文件。四个版本的动画和默认参数完全相同。

## 如何还原下方截图中的效果

![黑色背景上发光的日文字符流，字符大小为 16 像素](docs/detail.png)

| 设置 | 默认值 | 上图效果 |
| --- | ---: | ---: |
| 字符大小 | 7 像素 | 16 像素 |
| 代码雨密度 | 40 | 63 |
| 字符流空隙比例 | 60% | 34% |
| 辉光强度 | 45% | 67% |
| 辉光半径 | 8 像素 | 7 像素 |

两种效果的下落速度均为 **30**，使用包含 **256 个字符** 的字符集。也可以选择仅假名（148 个字符）或原始字符集（64 个字符）。如果部分字符显示为空心方框，请安装支持日文的字体，例如 Noto Sans JP。

在 **特效** 中，八种效果均可单独开关。例如，可以保留辉光和首字符高亮，关闭原位替换字符、双列联动、擦除流、填补空隙、字符流短暂停顿和胶片颗粒。还可以反转彩色波浪的移动方向，或切换渐变方向。

<details>
<summary>查看默认效果（字符大小为 7 像素）</summary>

![查看默认效果（字符大小为 7 像素）](docs/matrix-kana.png)

</details>

## 从源码构建

在仓库根目录运行以下命令。需要 Python 3.10 或更高版本，无需额外安装依赖包。构建脚本会检查 `locales/` 中的翻译，并验证 `dist/` 目录下生成的四个 ZIP 文件。

~~~sh
python -m unittest
python build.py
~~~

### 视觉灵感

[Colorful Matrix](https://steamcommunity.com/sharedfiles/filedetails/?id=1103493745) · [Matrix OLED Burn-in Safe](https://steamcommunity.com/sharedfiles/filedetails/?id=3732324377) · [Code Rain 1999](https://github.com/E11i0t09/Code-Rain-1999-frame-rust)
