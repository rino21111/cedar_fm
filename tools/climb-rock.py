"""A square of bare rock that joins itself on every side, for the high places.
python3 tools/climb-rock.py

Lifted from the cliff in crag.png with the light evened out. The scenes tint
it for the hour (js/climb-paint.js). Writes assets/climb-rock.webp
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

A = Path(__file__).resolve().parent.parent / 'assets'
N, O = 512, 128
im = np.asarray(Image.open(A / 'crag.png').convert('RGB')).astype(np.float32)[330:330 + N + O, 300:300 + N + O]
v = im @ np.float32([.3, .59, .11])
# Take away the broad light and keep the cracks
v = np.clip((v - cv2.GaussianBlur(v, (0, 0), 38)) * 1.25 + 118, 0, 255)
for _ in range(2):
    k = np.clip(np.linspace(-.6, 1.6, O), 0, 1)[None]
    v = np.hstack([v[:, N:N + O] * (1 - k) + v[:, :O] * k, v[:, O:N]]).T
Image.fromarray(v.astype(np.uint8)).convert('RGB').save(A / 'climb-rock.webp', quality=88, method=6)
print(v.shape)
