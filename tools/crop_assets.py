#!/usr/bin/env python3
"""从设计图中自动检测并裁剪嵌套的截图素材"""
from PIL import Image
import os

SRC = "/Users/xiaotianshideair/CodeBuddy/20261130"
OUT = os.path.join(SRC, "immersive-art-site/assets/img")
os.makedirs(OUT, exist_ok=True)

LUM_THRESH = 175  # 亮度低于此值视为照片内容

def content_mask_bbox(img, win, thresh=LUM_THRESH):
    """在窗口内检测暗色内容的包围盒 (相对整图的绝对坐标)"""
    x0, y0, x1, y1 = win
    region = img.crop(win).convert("L")
    w, h = region.size
    px = region.load()
    min_x, min_y, max_x, max_y = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            if px[x, y] < thresh:
                if x < min_x: min_x = x
                if x > max_x: max_x = x
                if y < min_y: min_y = y
                if y > max_y: max_y = y
    if max_x < 0:
        return None
    return (x0 + min_x, y0 + min_y, x0 + max_x + 1, y0 + max_y + 1)

def save(img, box, name):
    img.crop(box).save(os.path.join(OUT, name), quality=92)
    print(f"{name}: {box}  ({box[2]-box[0]}x{box[3]-box[1]})")

def col_span(img, win, thresh=LUM_THRESH):
    """返回窗口内内容的行范围 (绝对坐标)"""
    b = content_mask_bbox(img, win, thresh)
    return b

# ---------- 页面 3（从观看边界上看，文件为 Desktop - 2.png）：每卡两张重叠截图 ----------
im3 = Image.open(os.path.join(SRC, "Desktop - 2.png")).convert("RGB")

def split_two(im, win, name_a, name_b):
    """窗口内两张重叠截图：A 在左上，B 在右下。
    A 的底边 = 左侧窄条内容的底边；B 的左边/右边/底边 = A 下方横条内容；
    B 的顶边 = 右侧窄条内容的顶边。"""
    x0, y0, x1, y1 = win
    g = im.convert("L")
    bbox_all = content_mask_bbox(g, win)
    strip_left = content_mask_bbox(g, (x0, y0, x0 + 60, y1))
    if not (bbox_all and strip_left):
        print(f"!! {name_a}/{name_b} 检测失败", bbox_all, strip_left)
        return
    a_left, a_top, a_bottom = bbox_all[0], bbox_all[1], strip_left[3]
    strip_bottom = content_mask_bbox(g, (x0, a_bottom + 5, x1, y1))
    if not strip_bottom:
        print(f"!! {name_a}/{name_b} 底部条检测失败")
        return
    b_left, b_right, b_bottom = strip_bottom[0], strip_bottom[2], strip_bottom[3]
    strip_right = content_mask_bbox(g, (b_right - 60, y0, b_right, y1))
    b_top = strip_right[1] if strip_right else a_bottom + 5
    save(im, (a_left, a_top, b_left, a_bottom), name_a)
    save(im, (b_left, b_top, b_right, b_bottom), name_b)

split_two(im3, (100, 660, 690, 1000), "p3-left-a.jpg", "p3-left-b.jpg")
split_two(im3, (730, 705, 1320, 1000), "p3-right-a.jpg", "p3-right-b.jpg")

# ---------- 页面 4/5/6：每卡一张截图 ----------
jobs = [
    ("Desktop - 4.png", (100, 560, 700, 950), "p4-left.jpg"),
    ("Desktop - 4.png", (740, 618, 1320, 950), "p4-right.jpg"),
    ("Desktop - 5.png", (100, 560, 700, 950), "p5-left.jpg"),
    ("Desktop - 5.png", (740, 560, 1320, 950), "p5-right.jpg"),
    ("Desktop - 6.png", (100, 530, 700, 920), "p6-left.jpg"),
    ("Desktop - 6.png", (740, 572, 1320, 920), "p6-right.jpg"),
]
cache = {}
for fname, win, out in jobs:
    if fname not in cache:
        cache[fname] = Image.open(os.path.join(SRC, fname)).convert("RGB")
    bbox = content_mask_bbox(cache[fname].convert("L"), win)
    if bbox:
        save(cache[fname], bbox, out)
    else:
        print(f"!! {out} 未检测到内容")
print("done")
