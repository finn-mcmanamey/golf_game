// 06c thumbnail test sheet: every capsule at the sizes Steam actually shows it, A beside B, plus a greyscale check.
import { loadFonts, done } from './06b_lib.js';
await loadFonts(); await document.fonts.ready;
const src = (n) => `/render/work06c/out/cap_${n}.png`;
const im = (n, w, h, x, y, lab, grey = false) => `<div class="t" style="left:${x}px;top:${y}px"><img src="${src(n)}" style="width:${w}px;height:${h}px;${grey ? 'filter:grayscale(1)' : ''}"><div class="l">${lab}</div></div>`;
document.body.innerHTML = `<style>
  body{margin:0;width:1600px;height:900px;background:#15191b;color:#e8e2d4;font-family:'Instrument Sans';overflow:hidden}
  .t{position:absolute}.t img{display:block;image-rendering:auto;outline:1px solid #2a3234}
  .l{font-family:'DM Mono';font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;opacity:.62;margin-top:6px;white-space:nowrap}
  .h{position:absolute;font-family:'Gloock';font-size:22px}.k{position:absolute;font-family:'DM Mono';font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.55}
  .ab{position:absolute;font-family:'DM Mono';font-size:13px;letter-spacing:.14em;color:#5FD3D0}
  .rule{position:absolute;height:1px;background:#2a3234}
</style>
<div class="h" style="left:36px;top:22px">Thumbnail test · capsules at the sizes Steam shows them</div>
<div class="k" style="left:36px;top:58px">A = the curl round the moon (place first) · B = the haloed sleeper (person first) · images scaled by the browser, as Steam does</div>
<div class="ab" style="left:36px;top:96px">A</div><div class="ab" style="left:36px;top:300px">B</div>
${im('small', 462, 174, 64, 90, 'small 462×174 · real')}${im('small', 231, 87, 556, 90, 'search list 231×87')}${im('small', 184, 69, 817, 90, 'logo floor 184×69')}${im('small', 231, 87, 1031, 90, 'greyscale', true)}${im('header', 230, 107, 1292, 90, 'header at 25 % · 230×107')}
${im('smallB', 462, 174, 64, 294, 'small 462×174 · real')}${im('smallB', 231, 87, 556, 294, 'search list 231×87')}${im('smallB', 184, 69, 817, 294, 'logo floor 184×69')}${im('smallB', 231, 87, 1031, 294, 'greyscale', true)}${im('headerB', 230, 107, 1292, 294, 'header at 25 % · 230×107')}
<div class="rule" style="left:36px;right:36px;top:500px"></div>
${im('header', 400, 187, 36, 524, 'header 920×430 at 43 %')}${im('headerB', 400, 187, 452, 524, 'B · header at 43 %')}
${im('vertical', 187, 224, 868, 524, 'vertical at 25 %')}${im('library', 150, 225, 1075, 524, 'library at 25 %')}
${im('library', 100, 150, 1245, 524, 'grid 100×150')}${im('library', 100, 150, 1365, 524, 'greyscale', true)}
${im('main', 196, 112, 36, 760, 'main at 16 %')}${im('hero', 300, 97, 252, 760, 'library hero at 16 % · no logo')}
<div class="k" style="left:620px;top:772px;width:900px;line-height:1.6;opacity:.75">Pass: in 2 s a stranger names the genre (horror / dream) and the job<br>("keep the sleepwalker safe"). 6 of 10 at G3, 7 of 10 before Next Fest.</div>`;
await Promise.all([...document.images].map((i) => i.decode()));
done();
