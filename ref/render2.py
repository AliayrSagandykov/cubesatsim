# -*- coding: utf-8 -*-
# v2 renderer (resumable). Reuses v1 renders from _work/out when an item is identical.
# usage: python3 render2.py <budget_s> | plan | concat
import os, sys, time, subprocess, json, hashlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from edl2 import EDL
from edl_v1 import EDL as EDL1

ROOT = os.path.expanduser("~/mnt/cubesat temp")
V1OUT = os.path.join(ROOT, "_work", "out")
OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
DG = os.path.join(HERE, "dg"); OV = os.path.join(HERE, "ov")
os.chdir(ROOT)
W, H, FPS = 1080, 1920, 60
TM = ("zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:t=linear:npl=203,format=gbrpf32le,"
      "zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=saturation=0.8")
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
       "-profile:v", "high", "-r", str(FPS), "-video_track_timescale", "60000",
       "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
       "-an", "-movflags", "+faststart"]
RGB2YUV = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
FD = os.path.join(HERE, "fonts")
F_TITLE = os.path.join(FD, "URWGothic-Demi.otf"); F_TITLE_B = os.path.join(FD, "URWGothic-Book.otf")
F_KK = os.path.join(FD, "Lato-Heavy.ttf"); F_RU = os.path.join(FD, "Lato-Bold.ttf"); F_EN = os.path.join(FD, "Lato-Medium.ttf")
BLUE_D, BLUE_L, YEL = (10, 24, 96), (32, 74, 235), (255, 212, 0)

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0: raise RuntimeError(" ".join(cmd)[:300] + "\n" + r.stderr[-1500:])

def font(p, s): return ImageFont.truetype(p, s)
def wrap(draw, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= maxw: cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines
def spaced(draw, xy, text, f, fill, track):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill); x += draw.textlength(ch, font=f) + track

def freeze_png(file, t, path):
    run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{max(t,0):.3f}", "-i", file + ".mov", "-frames:v", "1",
         "-vf", TM + ",scale=1080:1920:in_color_matrix=bt709:in_range=tv,format=rgb24", path])

def card_png(bg_path, section, kk, ru, en, path):
    bg = Image.open(bg_path).convert("RGB").resize((W, H)).filter(ImageFilter.GaussianBlur(22))
    bg = Image.blend(bg, Image.new("RGB", (W, H), BLUE_D), 0.62)
    d = ImageDraw.Draw(bg)
    M = 96; maxw = W - 2 * M - 10
    fk, fr, fe = font(F_KK, 52), font(F_RU, 45), font(F_EN, 40); ftag = font(F_TITLE, 26)
    blocks = [(tag, wrap(d, txt, f, maxw), f, col, lh) for tag, txt, f, col, lh in
              (("ҚАЗ", kk, fk, (255, 255, 255), 66), ("РУС", ru, fr, (236, 240, 255), 58), ("ENG", en, fe, (170, 196, 255), 52))]
    gap_tag, gap_blk = 44, 58
    total = 86 + sum(gap_tag + len(l) * lh for _, l, _, _, lh in blocks) + gap_blk * 2
    y = (H - total) // 2
    sec = "  /  ".join(section); sz = 30
    while sz > 18:
        fsec = font(F_TITLE, sz)
        if sum(d.textlength(ch, font=fsec) + 3 for ch in sec) <= W - 2 * M: break
        sz -= 1
    spaced(d, (M, y), sec, fsec, YEL, 3); y += 86; top = y
    for i, (tag, lines, f, col, lh) in enumerate(blocks):
        spaced(d, (M, y), tag, ftag, YEL if i == 0 else (150, 170, 230), 4); y += gap_tag
        for ln in lines: d.text((M, y), ln, font=f, fill=col); y += lh
        if i < 2:
            y += gap_blk // 2 - 6; d.line([(M, y), (M + 140, y)], fill=(90, 120, 220), width=3); y += gap_blk // 2 + 6
    d.rectangle([M - 40, top - 6, M - 32, y - 16], fill=YEL)
    bg.save(path)

def title_png(eyebrow, kk, ru, en, skk, sru, sen, path):
    img = Image.new("RGB", (W, H)); px = img.load()
    for yy in range(H):
        a = yy / H; c = tuple(int(BLUE_D[i] * (1 - a) + BLUE_L[i] * a) for i in range(3))
        for xx in range(W): px[xx, yy] = c
    d = ImageDraw.Draw(img, "RGBA")
    for k in range(-H, W, 46): d.line([(k, H), (k + H, 0)], fill=(255, 255, 255, 10), width=14)
    M = 96
    fk, fr, fe = font(F_TITLE, 88), font(F_TITLE, 62), font(F_TITLE_B, 52); fs = font(F_RU, 36); feye = font(F_TITLE, 32)
    lk = wrap(d, kk, fk, W - 2 * M); lr = wrap(d, ru, fr, W - 2 * M); le = wrap(d, en, fe, W - 2 * M)
    subs = [s for s in (skk, sru, sen) if s]
    total = 60 + len(lk) * 100 + 30 + len(lr) * 74 + 24 + len(le) * 64 + (40 + len(subs) * 50 if subs else 0)
    y = (H - total) // 2
    spaced(d, (M, y), eyebrow, feye, YEL, 10); y += 60
    d.rectangle([M, y - 14, M + 120, y - 8], fill=YEL); y += 10
    for ln in lk: d.text((M, y), ln, font=fk, fill=(255, 255, 255)); y += 100
    y += 30
    for ln in lr: d.text((M, y), ln, font=fr, fill=(230, 236, 255)); y += 74
    y += 24
    for ln in le: d.text((M, y), ln, font=fe, fill=YEL); y += 64
    if subs:
        y += 40
        for s in subs: d.text((M, y), s, font=fs, fill=(200, 212, 255)); y += 50
    img.save(path)

def read_time(*txts):
    return max(4.5, min(9.5, 2.2 + 0.05 * max(len(t) for t in txts)))

def flatten(edl):
    items = []
    for e in edl:
        if e[0] == "V":
            for s in e[2]: items.append(("V", e[1], tuple(s)))
        else: items.append(tuple(e))
    plan = []
    for i, it in enumerate(items):
        ref = None
        if it[0] in ("C",):
            if it[5] == "next":
                nx = next(x for x in items[i + 1:] if x[0] == "V"); ref = (nx[1], round(nx[2][0] + 0.03, 3))
            else:
                pv = [x for x in items[:i] if x[0] == "V"][-1]; ref = (pv[1], round(pv[2][1] - 0.05, 3))
        plan.append((it, ref))
    return plan

def dur(it):
    k = it[0]
    if k == "V": return it[2][1] - it[2][0]
    if k == "C": return read_time(it[2], it[3], it[4]) + 0.1
    if k == "T": return 3.6
    if k == "D": return it[2][0] if len(it[2]) == 1 else sum(it[2]) + 0.4
    if k == "A": return it[4] + 0.1
    return 0.0

def fmt(t): t = int(round(t)); return f"{t // 60:02d}:{t % 60:02d}"

# ---- plan with marks resolved
plan = flatten(EDL)
t = 0.0; marks = {}; starts = []
for it, ref in plan:
    starts.append(t)
    if it[0] == "M": marks[it[1]] = t
    t += dur(it)
TOTAL = t
def subst(s):
    for k, v in marks.items(): s = s.replace("{" + k + "}", fmt(v))
    return s
plan = [((it[0], it[1], subst(it[2]), subst(it[3]), subst(it[4]), it[5]) if it[0] == "C" else it, ref) for it, ref in plan]

# ---- v1 reuse map
v1 = {}
for n, (it, ref) in enumerate(flatten(EDL1)):
    key = json.dumps([it, ref], ensure_ascii=False)
    p = os.path.join(V1OUT, f"i{n:03d}.mp4")
    if os.path.exists(p): v1.setdefault(key, p)

def target(it, ref):
    key = json.dumps([it, ref], ensure_ascii=False)
    if key in v1 and it[0] != "T": return v1[key], True
    h = hashlib.md5(key.encode()).hexdigest()[:10]
    return os.path.join(OUT, f"{it[0]}_{h}.mp4"), False

def render_item(it, ref, out):
    tmp = out + ".tmp.mp4"; base = out[:-4]
    k = it[0]
    if k == "V":
        f, (a, b) = it[1], it[2]
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", f + ".mov",
             "-vf", TM + ",scale=1080:1920,setsar=1,fps=60"] + ENC + [tmp])
    elif k in ("C", "A"):
        sh = base + "_sharp.png"; cp = base + "_card.png"
        if k == "C":
            freeze_png(ref[0], ref[1], sh); card_png(sh, it[1], it[2], it[3], it[4], cp); D = read_time(it[2], it[3], it[4])
        else:
            freeze_png(it[1], it[2], sh)
            im = Image.open(sh).convert("RGBA"); im.alpha_composite(Image.open(os.path.join(OV, it[3] + ".png")).convert("RGBA"))
            im.convert("RGB").save(cp); D = it[4]
        fc = (f"[0]{RGB2YUV}[a];[1]{RGB2YUV}[b];[2]{RGB2YUV}[c];"
              f"[a][b]xfade=transition=fade:duration=0.35:offset=0.05[ab];"
              f"[ab][c]xfade=transition=fade:duration=0.35:offset={D + 0.05 - 0.35:.3f},fps=60[v]")
        run(["ffmpeg", "-nostdin", "-v", "error", "-y",
             "-loop", "1", "-framerate", "60", "-t", "0.4", "-i", sh,
             "-loop", "1", "-framerate", "60", "-t", f"{D:.2f}", "-i", cp,
             "-loop", "1", "-framerate", "60", "-t", "0.4", "-i", sh,
             "-filter_complex", fc, "-map", "[v]"] + ENC + [tmp])
    elif k == "T":
        tp = base + "_title.png"; title_png(*it[1:8], tp); D = 3.6
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-loop", "1", "-framerate", "60", "-t", f"{D}", "-i", tp,
             "-vf", f"{RGB2YUV},fade=t=in:st=0:d=0.4,fade=t=out:st={D - 0.4}:d=0.4,fps=60"] + ENC + [tmp])
    elif k == "D":
        name, ds = it[1], it[2]
        pngs = [os.path.join(DG, f"D_{name}_{i}.png") for i in range(len(ds))]
        total = dur(it)
        if len(ds) == 1:
            run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-loop", "1", "-framerate", "60", "-t", f"{total}", "-i", pngs[0],
                 "-vf", f"{RGB2YUV},fade=t=in:st=0:d=0.35,fade=t=out:st={total - 0.35}:d=0.35,fps=60"] + ENC + [tmp])
        else:
            args = []
            for p, d in zip(pngs, ds): args += ["-loop", "1", "-framerate", "60", "-t", f"{d + 0.4:.2f}", "-i", p]
            fc = "".join(f"[{i}]{RGB2YUV}[s{i}];" for i in range(len(ds)))
            prev, off = "s0", 0.0
            for i in range(1, len(ds)):
                off += ds[i - 1]
                fc += f"[{prev}][s{i}]xfade=transition=fade:duration=0.4:offset={off:.3f}[x{i}];"; prev = f"x{i}"
            fc += f"[{prev}]fade=t=in:st=0:d=0.35,fade=t=out:st={total - 0.35:.3f}:d=0.35,fps=60[v]"
            run(["ffmpeg", "-nostdin", "-v", "error", "-y"] + args + ["-filter_complex", fc, "-map", "[v]"] + ENC + [tmp])
    os.replace(tmp, out)

mode = sys.argv[1] if len(sys.argv) > 1 else "160"
if mode == "plan":
    reuse = sum(1 for it, ref in plan if it[0] != "M" and target(it, ref)[1])
    new = [(it[0], it[1]) for it, ref in plan if it[0] != "M" and not target(it, ref)[1]]
    print("items", len(plan), "reuse", reuse, "new", len(new), "total", fmt(TOTAL), "marks", {k: fmt(v) for k, v in marks.items()})
    newv = sum(dur(it) for it, ref in plan if it[0] == "V" and not target(it, ref)[1])
    print("new video seconds", round(newv, 1))
    for it, ref in plan:
        if it[0] == "T": print("CH", fmt(starts[plan.index((it, ref))]), it[3])
    sys.exit()
if mode == "concat":
    lst = os.path.join(HERE, "list.txt")
    with open(lst, "w") as fh:
        for it, ref in plan:
            if it[0] == "M": continue
            p, _ = target(it, ref); assert os.path.exists(p), p
            fh.write("file '" + p.replace("'", "'\\''") + "'\n")
    out = os.path.join(ROOT, "CubeSat_guide_montazh_v2.mp4")
    run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", out])
    # chapters + timecodes
    with open(os.path.join(ROOT, "CubeSat_guide_v2_timecodes.txt"), "w") as fh:
        fh.write("YouTube chapters\n00:00 Кіріспе / Вступление / Intro\n")
        for (it, ref), s in zip(plan, starts):
            if it[0] == "T" and s > 1: fh.write(f"{fmt(s)} {it[2]} / {it[3]} / {it[4]}\n")
        fh.write("\nAll cards, diagrams and notes\n")
        for (it, ref), s in zip(plan, starts):
            if it[0] == "C": fh.write(f"{fmt(s)} [card] {it[3][:90]}\n")
            elif it[0] == "D": fh.write(f"{fmt(s)} [diagram] {it[1]}\n")
            elif it[0] == "A": fh.write(f"{fmt(s)} [annotated frame] {it[3]}\n")
    print("DONE", out, fmt(TOTAL)); sys.exit()

BUDGET = float(mode); T0 = time.time(); done = 0; todo = 0
for it, ref in plan:
    if it[0] == "M": continue
    p, reused = target(it, ref)
    if os.path.exists(p): done += 1; continue
    todo += 1
    if time.time() - T0 > BUDGET: continue
    render_item(it, ref, p); done += 1
    print("done", it[0], it[1] if it[0] != "C" else it[3][:40], flush=True)
n = sum(1 for it, _ in plan if it[0] != "M")
print(f"PROGRESS {done}/{n}")
