#!/usr/bin/env python3
"""
FOTO TROPPO GRANDI — le trova e le riduce (regola del proprietario, 21 dicembre).

«Troppo grande» = lato lungo oltre 2200 px (è il massimo che hanno già le foto di Stills e di Commercial). Una foto così pesa
molto e rallenta il sito, soprattutto sul telefono, senza che a schermo si veda di più. Si riduce a 2200 px sul lato lungo,
JPEG qualità 85, 4:2:0, senza metadati (come le altre foto del sito); se la foto ha un profilo colore diverso da sRGB la si
converte in sRGB, e una rotazione scritta nei metadati (EXIF) viene fissata nei pixel.

Cambia SOLO la grandezza del file: stesso nome, stesse maiuscole, stessa proporzione → nessuna misura sullo schermo cambia
(si prova con tools/photo-measures.js). Le misure salvate in modalità modifica non si toccano.

Uso (dalla cartella del sito; serve Pillow):
  python3 tools/reduce-photo.py                     elenca le foto troppo grandi, senza cambiare niente
  python3 tools/reduce-photo.py --apply             le riduce, e aggiorna in js/images-data.js le sole righe di quelle foto
  python3 tools/reduce-photo.py "images/x/y.JPG" --apply     solo quella foto (o quelle indicate)
"""
import io
import os
import re
import sys

from PIL import Image, ImageCms, ImageOps

LONG_SIDE = 2200
QUALITY = 85
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_FILE = os.path.join(ROOT, "js", "images-data.js")


def jpeg_paths(args):
    if args:
        return [os.path.abspath(a) for a in args]
    found = []
    for folder, _, names in os.walk(os.path.join(ROOT, "images")):
        for name in names:
            if name.lower().endswith((".jpg", ".jpeg")):
                found.append(os.path.join(folder, name))
    return sorted(found)


def too_big(path):
    with Image.open(path) as im:
        w, h = im.size
        orient = im.getexif().get(274, 1)
    if orient in (5, 6, 7, 8):  # la foto è girata di 90°: a schermo larghezza e altezza sono scambiate
        w, h = h, w
    return (w, h) if max(w, h) > LONG_SIDE else None


def reduce_in_place(path):
    """Riduce la foto sullo stesso file (stesso nome); restituisce (larghezza, altezza) nuove."""
    im = Image.open(path)
    im.load()
    orient = im.getexif().get(274, 1)
    icc = im.info.get("icc_profile")
    desc = None
    prof = None
    if icc:
        prof = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        desc = ImageCms.getProfileDescription(prof).strip()
    if orient not in (None, 1):
        im = ImageOps.exif_transpose(im)  # la rotazione si fissa nei pixel
        print("    rotazione fissata nei pixel")
    im = im.convert("RGB")
    if prof is not None and desc and "sRGB" not in desc:
        srgb = ImageCms.createProfile("sRGB")
        im = ImageCms.profileToProfile(
            im, prof, srgb,
            renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,
            flags=ImageCms.Flags.BLACKPOINTCOMPENSATION,
            outputMode="RGB",
        )
        print(f"    convertita da «{desc}» a sRGB")
    w, h = im.size
    scale = LONG_SIDE / max(w, h)
    nw, nh = round(w * scale), round(h * scale)
    im = im.resize((nw, nh), Image.LANCZOS)
    tmp = path + ".riduzione.tmp"
    # senza profilo né metadati: sRGB implicito, come le altre foto del sito
    im.save(tmp, "JPEG", quality=QUALITY, subsampling=2, optimize=True, progressive=False)
    os.replace(tmp, path)
    return nw, nh


def update_sizes(changes):
    """Aggiorna in js/images-data.js SOLO le righe delle foto cambiate: «"images/x/y.JPG": [larghezza, altezza],»."""
    with open(DATA_FILE, encoding="utf-8") as f:
        text = f.read()
    for rel, (w, h) in changes.items():
        pattern = re.compile(r'^(\s*"' + re.escape(rel) + r'":\s*)\[\d+,\s*\d+\]', re.M)
        text, n = pattern.subn(lambda m: f"{m.group(1)}[{w}, {h}]", text)
        if n != 1:
            print(f"  ATTENZIONE: in js/images-data.js la riga di {rel} non è una sola ({n}): non toccata")
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        f.write(text)


def main():
    apply = "--apply" in sys.argv
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    todo = []
    for path in jpeg_paths(args):
        size = too_big(path)
        if size:
            todo.append((path, size))
    if not todo:
        print(f"Nessuna foto sopra {LONG_SIDE} px sul lato lungo.")
        return
    print(f"{len(todo)} foto sopra {LONG_SIDE} px sul lato lungo:")
    for path, (w, h) in todo:
        print(f"  {w} × {h}  {os.path.getsize(path) / 1e6:.2f} MB  {os.path.relpath(path, ROOT)}")
    if not apply:
        print("\nNon è cambiato niente. Per ridurle: python3 tools/reduce-photo.py --apply")
        return
    print()
    changes = {}
    for path, _ in todo:
        rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
        before = os.path.getsize(path)
        nw, nh = reduce_in_place(path)
        after = os.path.getsize(path)
        print(f"  {rel}: {before / 1e6:.2f} MB → {after / 1e6:.2f} MB, {nw} × {nh}")
        changes[rel] = (nw, nh)
    update_sizes(changes)
    print(f"\nRidotte {len(changes)} foto e aggiornate le loro righe in js/images-data.js. Prova che nessuna misura è cambiata: tools/photo-measures.js.")


if __name__ == "__main__":
    main()
