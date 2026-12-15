"""Builds the printed menu and the scan card from restaurant-data.js, in the colours of the website.

Run it again after a dish or a price changes:   python3 tools/build-menu-pdf.py
Needs node, and the Python packages pymupdf and pillow. Sample dishes are never printed.

Makes content/royal-india-palace-menu.pdf, content/royal-india-palace-scan-card.pdf and the previews in resimages/menu/.
"""
import base64, io, json, pathlib, re, subprocess
import fitz
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = {'d': str(ROOT/'tools/fonts/Marcellus-Regular.ttf'), 'b': str(ROOT/'tools/fonts/Mukta-Regular.ttf'), 's': str(ROOT/'tools/fonts/Mukta-SemiBold.ttf')}
FONT = {key: fitz.Font(fontfile=path) for key, path in FONTS.items()}
WINE, WINE_DEEP, GOLD, GOLD_DEEP, PAPER, INK, MUTED = ('#7a1130', '#3a0819', '#f0cb80', '#8a601f', '#fbf6ea', '#2b141b', '#6b5049')
rgb = lambda colour: tuple(int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5))
rgb8 = lambda colour: tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5))

js = ("const vm=require('vm'),fs=require('fs');const c=vm.createContext({});c.globalThis=c;"
      "vm.runInContext(fs.readFileSync('restaurant-data.js','utf8'),c);const d=c.RestaurantData;"
      "console.log(JSON.stringify({dishes:d.dishes,categories:d.categories,branch:d.branches[0]}))")
DATA = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
BRANCH = DATA['branch']
ADDRESS = f"{BRANCH['street']}, {BRANCH['city']}, {BRANCH['state']} {BRANCH['postalCode']}"

# ---------- artwork ----------
scroll_css = (ROOT/'palace-scroll.css').read_text()
def scroll(name):
    data = re.search(r'--scroll-%s:url\(data:image/webp;base64,([^)]+)\)' % name, scroll_css).group(1)
    return Image.open(io.BytesIO(base64.b64decode(data))).convert('RGBA').getchannel('A')
def tinted(alpha, colour):
    art = Image.new('RGBA', alpha.size, rgb8(colour) + (0,))
    art.putalpha(alpha)
    return art
LOGO = Image.open(ROOT/'resimages/rip/logo.webp').convert('L')
LOGO = LOGO.crop(LOGO.point(lambda v: 255 if v > 30 else 0).getbbox())

SCALE = 200 / 72  # artwork is printed at 200 dots an inch
def ground(width, height, top, bottom, ink, strength):
    """A soft field of colour with the Palace trellis woven into it."""
    w, h = round(width * SCALE), round(height * SCALE)
    fade = Image.linear_gradient('L').resize((w, h))
    art = Image.composite(Image.new('RGB', (w, h), rgb8(bottom)), Image.new('RGB', (w, h), rgb8(top)), fade)
    tile = scroll('paper').resize((round(196 * SCALE), round(255 * SCALE)), Image.LANCZOS)
    weave = Image.new('L', (w, h))
    for x in range(-((tile.width - w % tile.width) // 2), w, tile.width):
        for y in range(0, h, tile.height): weave.paste(tile, (x, y))
    art.paste(Image.new('RGB', (w, h), rgb8(ink)), (0, 0), weave.point(lambda v: round(v * strength)))
    return art
class Sheet:
    """One page. Pictures are joined into a single background image, because Apple's PDF reader skips cut-outs
    that are placed one by one. Words and lines stay as real type on top."""
    def __init__(self, doc, width, height, *colours):
        self.page = doc.new_page(width=width, height=height)
        self.art = ground(width, height, *colours)
    def field(self, box, *colours):
        self.art.paste(ground(box.width, box.height, *colours), (round(box.x0 * SCALE), round(box.y0 * SCALE)))
    def place(self, image, x, y, width):
        size = round(width * SCALE), round(width * SCALE * image.height / image.width)
        image = image.resize(size, Image.LANCZOS)
        self.art.paste(image.convert('RGB'), (round(x * SCALE), round(y * SCALE)), image.getchannel('A'))
    def line(self, y, colour, width):
        ImageDraw.Draw(self.art).rectangle((0, round((y - width / 2) * SCALE), self.art.width, round((y + width / 2) * SCALE)), fill=rgb8(colour))
    def finish(self):
        out = io.BytesIO(); self.art.save(out, 'JPEG', quality=84, optimize=True, progressive=False)
        self.page.insert_image(self.page.rect, stream=out.getvalue(), overlay=False)
def dish(name):
    image = Image.open(ROOT/f'resimages/plates/{name}.webp').convert('RGBA')
    return image.crop(image.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())

# ---------- type ----------
def width_of(text, font, size): return FONT[font].text_length(text, size)
def write(page, x, y, text, font, size, colour, align='left'):
    if align != 'left': x -= width_of(text, font, size) / (2 if align == 'center' else 1)
    page.insert_text((x, y), text, fontname='F' + font, fontfile=FONTS[font], fontsize=size, color=rgb(colour))
    return x
def wrap(text, font, size, width):
    lines = ['']
    for word in text.split():
        trial = (lines[-1] + ' ' + word).strip()
        if width_of(trial, font, size) <= width: lines[-1] = trial
        else: lines.append(word)
    return lines
def price(dish): return 'Ask for price' if dish['price'] is None else f"${dish['price'] / 100:.2f}".replace('.00', '')
def rule(page, x1, x2, y, colour=GOLD_DEEP, width=.6): page.draw_line((x1, y), (x2, y), color=rgb(colour), width=width)

def section(page, x, y, width, category, words=True, title=None):
    write(page, x, y + 18, title or DATA['categories'][category][0], 'd', 22, WINE)
    rule(page, x, x + width, y + 27, GOLD_DEEP, .8)
    y += 45
    for item in (d for d in DATA['dishes'] if d['category'] == category):
        cost = price(item)
        end = write(page, x + width, y, cost, 'd', 12.4, WINE, 'right') - 5
        start = x + width_of(item['name'], 'd', 12.4) + 5
        write(page, x, y, item['name'], 'd', 12.4, INK)
        if end - start > 8: page.draw_line((start, y - 1), (end, y - 1), color=rgb('#b08a45'), width=.9, dashes='[.1 3.2] 0', lineCap=1)
        line = item['description'].replace(' The restaurant also lists a chicken option.', ' Also with chicken.') or (', '.join(item['ingredients']) if item['ingredients'] else '')
        if words and line:
            for part in wrap(line, 'b', 9, width - 46):
                y += 11.4
                write(page, x, y, part, 'b', 9, MUTED)
            y += 17
        else: y += 17.6
    return y + 9

W, H, M = 612, 792, 44
COL = (W - 2 * M - 34) / 2
def paper(doc, title, line, number, art, art_width, art_x, art_y):
    sheet = Sheet(doc, W, H, PAPER, '#f6ecd6', GOLD_DEEP, .075)
    page, band = sheet.page, 104
    sheet.field(fitz.Rect(0, 0, W, band), WINE, '#5a0b23', GOLD, .12)
    sheet.line(band, GOLD, 2.2); sheet.line(band + 4, GOLD_DEEP, .6)
    sheet.place(tinted(LOGO, GOLD), M, 15, 100)
    write(page, M + 120, 56, title, 'd', 29, GOLD)
    write(page, M + 121, 76, line, 'b', 11.5, '#fff3e2')
    sheet.place(art, art_x, art_y, art_width)
    write(page, M, H - 24, 'Prices and availability may change. Please tell us about allergies before you order.', 'b', 9, MUTED)
    write(page, W - M, H - 24, f'{number} of 4', 'b', 9, MUTED, 'right')
    rule(page, M, W - M, H - 38, GOLD_DEEP, .5)
    return sheet, page

def frame(page, inset=20):
    box = page.rect + (inset, inset, -inset, -inset)
    page.draw_rect(box, color=rgb(GOLD), width=1.6)
    page.draw_rect(box + (5, 5, -5, -5), color=rgb(GOLD), width=.5)

def menu():
    doc = fitz.open()
    # 1. Cover
    sheet = Sheet(doc, W, H, '#8c1436', WINE_DEEP, GOLD, .13)
    page = sheet.page
    frame(page)
    sheet.place(tinted(LOGO, GOLD), W / 2 - 170, 52, 340)
    write(page, W / 2, 354, 'The Menu', 'd', 54, GOLD, 'center')
    write(page, W / 2, 378, 'Indian and Indo-Chinese dining', 'b', 14, '#fff3e2', 'center')
    charger = Image.open(ROOT/'resimages/plates/charger.webp').convert('RGBA')
    sheet.place(charger, W / 2 - 165, 396, 330)
    grill = dish('menu-platters')
    sheet.place(grill, W / 2 - 136, 396 + 165 - 272 * grill.height / grill.width / 2, 272)
    write(page, W / 2, 745, f"{ADDRESS}   ·   {BRANCH['phoneLabel']}", 's', 11, '#fff3e2', 'center')
    sheet.finish()
    # 2. To start
    sheet, page = paper(doc, 'Starters & Tandoor', 'Samosas, chaat, soups and clay-oven grills', 2, dish('tandoori-chicken'), 132, W - 158, 22)
    y = section(page, M, 124, COL, 'appetizers'); section(page, M, y, COL, 'chaat')
    right = M + COL + 34
    y = section(page, right, 150, COL, 'tandoor'); y = section(page, right, y, COL, 'soups')
    sheet.place(dish('menu-daypart'), right + COL / 2 - 56, min(y, 630), 112)
    sheet.finish()
    # 3. Mains
    sheet, page = paper(doc, 'Curries & Biryani', 'Chicken, lamb, goat, seafood and vegetarian', 3, dish('menu-regular'), 134, W - 160, 10)
    y = section(page, M, 124, COL, 'curries', words=False)
    sheet.place(tinted(scroll('bottom'), GOLD_DEEP), M + COL / 2 - 92, y + 26, 184)
    y = section(page, right, 154, COL, 'veg'); section(page, right, y, COL, 'biryani', words=False)
    sheet.finish()
    # 4. Wok, breads, sweets and drinks, then the scan card
    sheet, page = paper(doc, 'Wok, Breads & Sweets', 'With chai, lassi and soda to go with them', 4, dish('menu-bar'), 96, W - 140, 12)
    y = section(page, M, 124, COL, 'indochinese'); section(page, M, y, COL, 'breads', words=False)
    y = section(page, right, 142, COL, 'desserts'); section(page, right, y, COL, 'bar', words=False)
    top = 560
    box = fitz.Rect(M, top, W - M, 736)
    sheet.field(box, '#8c1436', WINE_DEEP, GOLD, .13)
    page.draw_rect(box, color=rgb(GOLD_DEEP), width=1.2); page.draw_rect(box + (5, 5, -5, -5), color=rgb(GOLD), width=.6)
    scan(page, M + 22, top + 23, 130)
    sheet.place(tinted(scroll('top'), GOLD), M + 178, top + 20, 190)
    write(page, M + 178, top + 88, 'Scan for our menu', 'd', 27, GOLD)
    for i, text in enumerate(['Point your phone’s camera at the code.', ADDRESS, f"{BRANCH['phoneLabel']}   ·   royalindiany.com"]):
        write(page, M + 179, top + 108 + i * 16, text, 'b', 11.5, '#fff3e2')
    page.insert_link({'kind': fitz.LINK_URI, 'from': box, 'uri': BRANCH['menuQr']['url']})
    sheet.finish()
    doc.set_metadata({'title': 'Royal India Palace menu', 'author': 'Royal India Palace', 'subject': ADDRESS})
    return doc

def scan(page, x, y, size):
    """The code stays dark on a pale ground with a quiet margin, so every phone reads it."""
    page.draw_rect(fitz.Rect(x - 5, y - 5, x + size + 5, y + size + 5), color=rgb(GOLD), fill=rgb('#fffdf8'), width=1.2)
    svg = (ROOT/BRANCH['menuQr']['image']).read_text()
    side = int(re.search(r'viewBox="0 0 (\d+)', svg).group(1)); cell = size / side
    shape = page.new_shape()
    for a, b, w in re.findall(r'M(\d+) (\d+)h(\d+)v1', svg):
        shape.draw_rect(fitz.Rect(x + int(a) * cell, y + int(b) * cell, x + (int(a) + int(w)) * cell, y + (int(b) + 1) * cell + .02))
    shape.finish(fill=rgb(WINE_DEEP), color=None, width=0); shape.commit()

def card():
    """A 5 by 7 inch card for the tables or the door."""
    w, h = 360, 504
    doc = fitz.open(); sheet = Sheet(doc, w, h, '#8c1436', WINE_DEEP, GOLD, .13); page = sheet.page
    frame(page, 14)
    sheet.place(tinted(LOGO, GOLD), w / 2 - 76, 34, 152)
    write(page, w / 2, 186, 'Scan for our menu', 'd', 29, GOLD, 'center')
    scan(page, w / 2 - 88, 206, 176)
    sheet.place(tinted(scroll('bottom'), GOLD), w / 2 - 105, 398, 210)
    write(page, w / 2, 460, 'Point your phone’s camera at the code', 'b', 12, '#fff3e2', 'center')
    write(page, w / 2, 476, BRANCH['phoneLabel'], 's', 12, GOLD, 'center')
    sheet.finish()
    doc.set_metadata({'title': 'Royal India Palace scan card', 'author': 'Royal India Palace'})
    return doc

out = ROOT/'resimages/menu'; out.mkdir(exist_ok=True)
for name, doc, shots in (('menu', menu(), {0: 'cover', 1: 'starters', 2: 'mains', 3: 'breads'}), ('scan-card', card(), {0: 'scan-card'})):
    doc.subset_fonts()
    path = ROOT/f'content/royal-india-palace-{name}.pdf'
    doc.save(path, garbage=4, deflate=True)
    for index, label in shots.items():
        pixels = doc[index].get_pixmap(dpi=110 if name == 'menu' else 150)
        Image.frombytes('RGB', (pixels.width, pixels.height), pixels.samples).save(out/f'{label}.webp', quality=84, method=6)
    print(path.name, len(doc), 'pages', path.stat().st_size // 1024, 'KB')
