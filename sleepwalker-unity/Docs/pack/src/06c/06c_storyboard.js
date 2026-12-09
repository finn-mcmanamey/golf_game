// 06c storyboard sheet: the 70 s announce trailer (ch10 §10.3) in 12 panels. Each panel is a render from 06c_shots.js
// (?s=t1..t12, 800x450) shown at 368x207, with timecode, beat, shot and audio note.
import { loadFonts, done } from './06b_lib.js';
await loadFonts(); await document.fonts.ready;
const P = [
  ['0:00–0:02', 'Cold open', 'A slam lands. Ink and water hit the screen edge.', 'Room tone 1 s → wet wooden slam, sub hit. No music.'],
  ['0:02–0:05', 'The real floor', 'Her body skids across her own bedroom.', 'Floorboard scrape; her breath catches.'],
  ['0:05–0:09', 'Taut', 'The Tether snaps brink orange in a child’s fingers.', 'Thread hum rises a semitone; heartbeat in.'],
  ['0:09–0:15', 'Parry', 'White ring, tell snuffed. She stops one step from the drop.', 'Glass chime, then 0.5 s of held silence.'],
  ['0:15–0:20', 'Eyes shut', 'The dream drains; her real landing in chalk.', 'All underwater; a real clock ticks.'],
  ['0:20–0:25', 'Both at once', 'The Mere is on her bedroom floor. She stands in it.', 'Drip, radio hiss; first chord of the score.'],
  ['0:25–0:32', 'The dread', 'Wide: the stair curls round the moon.', 'Near silence. A child whispers “go home”.'],
  ['0:32–0:40', 'The sting', 'The Wardrobe stands up out of the water.', '2 s dead air → sting: bowed metal + door slam.'],
  ['0:40–0:46', 'Prepare by day', 'Frosted hands drag the rug into her path.', 'Kettle, radio murmur; piano motif starts.'],
  ['0:46–0:52', 'Lock the door', 'A see-through hand turns the key.', 'Key click on the beat; motif builds.'],
  ['0:52–1:02', 'The heart', 'Dawn. She sleeps on the rug; the thread turns gold.', 'Music drops to one piano line. Young Wren, dry and close.'],
  ['1:02–1:10', 'Title', 'Logo over the Mere. Wishlist on Steam.', 'Low note; the hum resolves; 1 s of silence.'],
];
const cells = P.map(([tc, beat, shot, audio], i) => `
  <div class="cell"><div class="img"><img src="/render/work06c/out/sh_t${i + 1}.png"><span class="n">${String(i + 1).padStart(2, '0')}</span></div>
    <div class="row1"><span class="tc">${tc}</span><span class="beat">${beat}</span></div>
    <div class="shot">${shot}</div><div class="au"><span>♪</span>${audio}</div></div>`).join('');
document.body.innerHTML = `<style>
  body{margin:0;width:1600px;height:900px;background:#0b0f11;color:#e8e2d4;font-family:'Instrument Sans';overflow:hidden}
  .hd{position:absolute;left:36px;top:22px;right:36px;display:flex;align-items:baseline;gap:18px}
  .hd h1{font-family:'Gloock';font-weight:400;font-size:26px;margin:0}
  .hd .m{font-family:'DM Mono';font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;opacity:.6}
  .grid{position:absolute;left:36px;top:70px;display:grid;grid-template-columns:repeat(4,368px);column-gap:24px;row-gap:16px}
  .cell{width:368px;height:262px}
  .img{position:relative;width:368px;height:207px;background:#000;outline:1px solid #1e2628}
  .img img{width:368px;height:207px;display:block}
  .n{position:absolute;left:8px;top:6px;font-family:'DM Mono';font-size:11px;letter-spacing:.1em;color:#e8e2d4;background:rgba(10,12,14,.65);padding:1px 6px}
  .row1{margin-top:7px;display:flex;gap:10px;align-items:baseline}
  .tc{font-family:'DM Mono';font-size:11px;letter-spacing:.06em;color:#5FD3D0}
  .beat{font-family:'Instrument Sans';font-weight:700;font-size:13.5px}
  .shot{font-size:12.5px;line-height:1.3;opacity:.86;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .au{font-family:'DM Mono';font-size:10.5px;line-height:1.3;opacity:.62;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .au span{color:#ffc46b;margin-right:6px}
</style>
<div class="hd"><h1>Announce trailer · 70 s · storyboard</h1><span class="m">Beats from ch10 §10.3 · first-person throughout · no cutscene camera · cards only on 09 · 10 · 12</span></div>
<div class="grid">${cells}</div>`;
await Promise.all([...document.images].map((im) => im.decode()));
done();
