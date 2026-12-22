// v5 §2: first frame of every step at 1470x800 from the stand-alone file → shots/v5_steps/ + contact sheets
import { launch, open, render, STANDALONE, SERVER } from './v5lib.mjs';
import { SHOTS } from './lib/paths.mjs';
import { execFileSync } from 'child_process';
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);
const base = args.server ? SERVER : STANDALONE;
const [W, H] = (args.vp || '1470x800').split('x').map(Number);
const level = args.level || 'medium';
const OUT = `${SHOTS}/v5_steps/${W}x${H}_${level}`;
execFileSync('mkdir', ['-p', OUT]);
const b = await launch();
const { ctx, page, errors } = await open(b, base, { width: W, height: H }, `&lang=${args.lang || 'ru'}&level=${level}`);
await page.evaluate(() => window.__sim.startGuided(true));
const steps = await page.evaluate(() => window.__sim.steps.map((s) => s.id));
const files = [];
for (const [i, id] of steps.entries()) {
  const ok = await page.evaluate((id) => {
    const S = window.__sim;
    S.goto(id);
    return S.state.stepId === id;
  }, id);
  if (!ok) continue;
  await page.evaluate(() => {
    document.querySelectorAll('#titleCard').forEach((e) => e.classList.add('gone-test'));
  });
  await render(page);
  const f = `${OUT}/${String(i).padStart(2, '0')}_${id}.jpg`;
  await page.screenshot({ path: f, type: 'jpeg', quality: 70 });
  files.push(f);
}
console.log('steps', files.length, 'errors', errors.slice(0, 3));
await b.close();
execFileSync('python3', [
  '-c',
  `
import sys,glob
from PIL import Image, ImageDraw
fs=sorted(glob.glob('${OUT}/*.jpg')); cols=4; tw=480; th=int(tw*${H}/${W})
for s in range(0,len(fs),16):
  part=fs[s:s+16]; rows=(len(part)+cols-1)//cols; im=Image.new('RGB',(cols*tw,rows*(th+18)),(10,18,69)); d=ImageDraw.Draw(im)
  for k,f in enumerate(part):
    x=(k%cols)*tw; y=(k//cols)*(th+18); im.paste(Image.open(f).resize((tw,th)),(x,y+18)); d.text((x+4,y+3),f.split('/')[-1],fill=(255,210,26))
  im.save('${OUT}_sheet%d.jpg'%(s//16),quality=80)
`,
]);
