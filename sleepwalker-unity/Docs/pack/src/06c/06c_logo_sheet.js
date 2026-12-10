// 06c logo sheet: the SLEEPWALKER logotype on dark and on light, its construction, and real-pixel size tests.
import { logoSVG, layout } from './06c_logo.js';
import { loadFonts, done } from './06b_lib.js';
await loadFonts(); await document.fonts.ready;

const dark = logoSVG({ reflect: 0.32, padX: 40, padY: 40 });
const light = logoSVG({ ink: '#1E2433', thread: '#2C8C89', glow: '#5FD3D0', glowAmt: 0, core: 0, reflect: 0.14, padX: 40, padY: 40 });
const tiny = (o) => logoSVG({ padX: 30, padY: 30, threadW: 46, tail: false, ...o }).svg;   // heavier thread survives 184 px
const mono = logoSVG({ ink: '#E8E2D4', thread: '#E8E2D4', glow: '#000', glowAmt: 0, padX: 40, padY: 40 }).svg;

// construction diagram: cap height, baseline, the thread line at crossbar height, clear space
const L = layout(36), K = 1 / 1.0;
document.body.innerHTML = `
<style>
  body{margin:0;width:1600px;height:900px;background:#0b0f11;font-family:'Instrument Sans';color:#e8e2d4;overflow:hidden}
  .mono{font-family:'DM Mono';text-transform:uppercase;letter-spacing:.08em}
  .lab{font-family:'DM Mono';font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.62}
  #d{position:absolute;left:0;top:0;width:1080px;height:470px;background:radial-gradient(120% 90% at 50% 38%,#10201f 0%,#0a1414 55%,#050909 100%)}
  #l{position:absolute;left:0;top:470px;width:1080px;height:430px;background:#e6dcc6}
  #l::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(58,90,138,.07) 0 1px,transparent 1px 34px)}
  .big{position:absolute;left:110px;width:860px}
  #r{position:absolute;left:1080px;top:0;width:520px;height:900px;background:#0b0f11;border-left:1px solid #222a2c}
  .row{position:absolute;left:44px}
  .chip{display:inline-block;width:46px;height:46px;margin-right:10px;vertical-align:top}
  .sw{display:inline-block;width:92px;margin-right:6px;vertical-align:top;font-family:'DM Mono';font-size:10.5px;letter-spacing:.06em;line-height:1.5;opacity:.85}
  .big svg,.row svg,div>svg{display:block;width:100%;height:auto}
  h1{font-family:'Gloock';font-weight:400;font-size:26px;margin:0;letter-spacing:.01em}
</style>
<div id="d"><div class="lab" style="position:absolute;left:44px;top:34px">A · On Mere black #0A1414 · ink #E8E2D4 · thread #5FD3D0 · reflection 32 %</div>
  <div class="big" style="top:118px">${dark.svg}</div></div>
<div id="l"><div class="lab" style="position:absolute;left:44px;top:30px;color:#1e2433;opacity:.7;z-index:2">B · On letter paper #E6DCC6 · ink #1E2433 · thread #2C8C89</div>
  <div class="big" style="top:96px;z-index:1">${light.svg}</div></div>
<div id="r">
  <div class="row" style="top:34px"><h1>The thread is the crossbar</h1>
    <div style="font-size:14.5px;line-height:1.5;margin-top:10px;opacity:.82;width:430px">Gloock capitals, set as outlines and kerned by hand for this one word. The A's hairline bar is removed and the Tether runs through the gap: taut inside the letter, slack outside it. Nothing else is drawn.</div></div>
  <div class="row lab" style="top:186px">Real pixels · Steam's smallest logo test is 184 × 69</div>
  <div class="row" style="top:210px">
    <div style="display:inline-block;width:184px;height:69px;background:#0a1414;position:relative;outline:1px dashed rgba(232,226,212,.25)"><div style="position:absolute;left:4px;right:4px;top:19px">${tiny({})}</div></div>
    <div style="display:inline-block;width:184px;height:69px;background:#e6dcc6;position:relative;margin-left:14px"><div style="position:absolute;left:4px;right:4px;top:19px">${tiny({ ink: '#1E2433', thread: '#2C8C89', glowAmt: 0, core: 0 })}</div></div></div>
  <div class="row" style="top:292px">
    <div style="display:inline-block;width:120px;height:46px;background:#0a1414;position:relative"><div style="position:absolute;left:3px;right:3px;top:13px">${tiny({})}</div></div>
    <div style="display:inline-block;width:80px;height:30px;background:#0a1414;position:relative;margin-left:14px;vertical-align:top"><div style="position:absolute;left:2px;right:2px;top:9px">${tiny({ threadW: 60 })}</div></div>
    <span class="lab" style="margin-left:12px;vertical-align:top;line-height:30px">120 px · 80 px</span></div>
  <div class="row lab" style="top:362px">One colour (print, emboss, watermark)</div>
  <div class="row" style="top:384px;width:430px;padding:16px 0;background:#000"><div style="width:380px;margin-left:25px">${mono}</div></div>
  <div class="row lab" style="top:500px">Construction · font units, cap height 750</div>
  <div class="row" style="top:522px;width:430px;height:150px">
    <svg viewBox="0 0 430 150" width="430" height="150" style="overflow:visible">
      <g font-family="DM Mono" font-size="9.5" fill="#e8e2d4" fill-opacity=".6" letter-spacing=".6">
        <line x1="0" y1="20" x2="430" y2="20" stroke="#e8e2d4" stroke-opacity=".25" stroke-dasharray="2 4"/><text x="0" y="14">CAP 750</text>
        <line x1="0" y1="122" x2="430" y2="122" stroke="#e8e2d4" stroke-opacity=".25" stroke-dasharray="2 4"/><text x="0" y="138">BASELINE 0</text>
        <line x1="0" y1="85.5" x2="430" y2="85.5" stroke="#5FD3D0" stroke-opacity=".55" stroke-dasharray="1 3"/><text x="330" y="80" fill="#5FD3D0" fill-opacity=".9">THREAD 268</text>
      </g>
      <g transform="translate(150,122) scale(0.136,-0.136)" fill="#e8e2d4">${(() => { const p = L.placed.find((q) => q.ch === 'A'); return `<path d="${p.g.d}"/>`; })()}</g>
      <path d="M150,85.5 L245,85.5" stroke="#5FD3D0" stroke-width="4" stroke-linecap="round"/>
      <path d="M110,90 C130,90 150,86 160,85.5 M236,85.5 C250,86 268,91 290,91" stroke="#5FD3D0" stroke-opacity=".5" stroke-width="2" fill="none"/>
      <g font-family="DM Mono" font-size="9.5" fill="#e8e2d4" fill-opacity=".6"><text x="300" y="112">SLACK OUTSIDE</text><text x="168" y="148">TAUT INSIDE</text></g>
    </svg></div>
  <div class="row lab" style="top:700px">Clear space ≥ ½ cap height · never outline, bevel or warp</div>
  <div class="row" style="top:728px">
    <div class="sw"><div class="chip" style="background:#E8E2D4"></div><br>INK<br>#E8E2D4</div>
    <div class="sw"><div class="chip" style="background:#5FD3D0"></div><br>TETHER<br>#5FD3D0</div>
    <div class="sw"><div class="chip" style="background:#0A1414;outline:1px solid #2a3436"></div><br>MERE<br>#0A1414</div>
    <div class="sw"><div class="chip" style="background:#1E2433"></div><br>INK DARK<br>#1E2433</div></div>
  <div class="row lab" style="top:858px;opacity:.4">SLEEPWALKER · 06c · logotype v1</div>
</div>`;
done();
