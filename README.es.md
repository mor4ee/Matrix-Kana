# [![Matrix Kana para Frame-Rust](docs/cover.png)](docs/cover-original.png)

[English](README.md) · [Русский](README.ru.md) · **Español** · [简体中文](README.zh-CN.md)

Fondo animado para [Frame-Rust](https://github.com/aliumutidiz/frame-rust). Una onda de color recorre columnas de kana, kanji y símbolos de código que caen sobre un fondo negro. La animación se dibuja en un lienzo HTML y funciona sin conexión, sin Steam ni Wallpaper Engine.

Matrix Kana luce especialmente bien en **monitores OLED**, donde los caracteres luminosos destacan sobre un negro profundo. Prueba el fondo con una **interfaz translúcida** para ver cómo la onda de color se desliza por detrás de las ventanas y los paneles.

## Instalación

[English ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-en.zip) · [Русский ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-ru.zip) · [Español ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-es.zip) · [简体中文 ZIP](https://github.com/mor4ee/Matrix-Kana/releases/latest/download/Matrix-Kana-zh-CN.zip)

1. Descarga un solo ZIP en el idioma que prefieras para los ajustes del fondo. Déjalo comprimido.
2. En Frame-Rust, elige **Importar → Importar archivo o comprimido…** y selecciona el ZIP.
3. Selecciona **Matrix Kana** en la biblioteca y abre **Propiedades**. Ajusta el ritmo de la lluvia con **Velocidad de caída (WE)**.

Frame-Rust 3.9.0 lee los nombres de los ajustes del propio fondo. Para cambiar el idioma, importa el ZIP correspondiente. La animación y los valores iniciales son iguales en las cuatro versiones.

## Cómo reproducir el aspecto de la captura

![Columnas de caracteres japoneses luminosos de 16 px sobre un fondo negro](docs/detail.png)

| Ajuste | Predeterminado | Captura superior |
| --- | ---: | ---: |
| Tamaño de los caracteres | 7 px | 16 px |
| Densidad de la lluvia | 40 | 63 |
| Huecos en las columnas | 60 % | 34 % |
| Intensidad del resplandor | 45 % | 67 % |
| Radio del resplandor | 8 px | 7 px |

En ambos casos, la velocidad de caída es **30** y el juego incluye **256 caracteres**. También puedes elegir solo kana (148) o el juego original (64). Si ves cuadrados vacíos, instala una fuente compatible con el japonés, como Noto Sans JP.

En **Efectos** puedes activar cada efecto por separado. Por ejemplo, puedes mantener el resplandor y las puntas brillantes y desactivar los cambios de carácter, las columnas gemelas, las columnas de borrado, el relleno de huecos, las pausas breves y el grano de película. También puedes invertir la onda de color y cambiar la dirección del degradado.

<details>
<summary>Ver el fondo predeterminado con caracteres de 7 px</summary>

![Ver el fondo predeterminado con caracteres de 7 px](docs/matrix-kana.png)

</details>

## Generar los archivos ZIP

Desde la raíz del repositorio, ejecuta estos comandos con Python 3.10 o posterior. No necesitas paquetes adicionales. El proceso comprueba las traducciones de `locales/` y verifica los cuatro ZIP en `dist/`.

~~~sh
python -m unittest
python build.py
~~~

### Inspiración visual

[Colorful Matrix](https://steamcommunity.com/sharedfiles/filedetails/?id=1103493745) · [Matrix OLED Burn-in Safe](https://steamcommunity.com/sharedfiles/filedetails/?id=3732324377) · [Code Rain 1999](https://github.com/E11i0t09/Code-Rain-1999-frame-rust)
