"""Two picture boards from the full-size stills in out/bd: python3 board.py (needs Pillow)"""
import glob, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); P = {float(os.path.basename(f).split('_t')[1][:-4]): f for f in glob.glob(D + '/out/bd/*.png')}
BEAT = [0, 3.44, 6.55, 10.63, 13.27, 17.09, 21.64, 25.8, 30.3, 34.39, 41.17, 44.59, 48.66, 50.41, 52.86]
T = sorted(P); W = 450; H = 800; F = ImageFont.truetype('DejaVuSans-Bold.ttf', 26)
for n, part in enumerate([T[:12], T[12:]], 1):
    S = Image.new('RGB', (W * 4 + 50, (H + 54) * 3 + 10), '#14121a'); d = ImageDraw.Draw(S)
    for i, t in enumerate(part):
        x, y = 10 + (i % 4) * (W + 10), 10 + (i // 4) * (H + 54); S.paste(Image.open(P[t]).convert('RGB').resize((W, H), Image.LANCZOS), (x, y + 40)); d.text((x + 4, y + 4), f'Beat {sum(t >= b for b in BEAT)}   {t:.1f} s', font=F, fill='#ffd27a')
    S.save(f'{D}/out/board_{n}.jpg', quality=88)
