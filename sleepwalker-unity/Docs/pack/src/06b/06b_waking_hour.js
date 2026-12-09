// 06b Waking Hour, Home 1 day 2: the front hall of 14 Gull Lane at 8:47 pm. Low sun comes through the fanlight and
// the door panes, the hall lamp is on, Jo is washing up out of shot. Theo is a draught: frosted, see-through hands and
// frost creeping in from the frame edges. Prompts are rounded tags anchored to objects, each with cost and dream effect
// (03 §2.2, §2.3, §5.1, §18). Eye height 1.25 m (Theo believes he is nine).
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, letterTex, theoHand, orient, motes, glowSprite, loadFonts, finish, hud, RoundedBoxGeometry } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 62, bg: [0.02, 0.015, 0.01], env: 0.04 });
const R = rng(1414);

// ---- dimensions (metres) ----
const XL = -0.95, XR = 0.75, Z_DOOR = -4.4, CEIL = 2.55, ZB = -1.0, PIV = [-0.1, ZB], ZN = 1.2;   // stair newel = winder pivot; the hall runs on to the kitchen at ZN
const RISE = 0.205, GOING = 0.225;

// ---- materials ----
const paperT = tex(512, 512, (g, w, h) => { g.fillStyle = '#cdbb98'; g.fillRect(0, 0, w, h);
  // a faded trailing-leaf paper, original motif
  for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) { g.strokeStyle = 'rgba(120,96,64,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 32, y + 8); g.bezierCurveTo(x + 18, y + 24, x + 46, y + 38, x + 32, y + 56); g.stroke();
    g.fillStyle = 'rgba(150,112,70,0.28)'; g.beginPath(); g.ellipse(x + 24, y + 26, 6, 3, -0.6, 0, 6.28); g.fill(); g.beginPath(); g.ellipse(x + 40, y + 40, 6, 3, 0.6, 0, 6.28); g.fill(); }
  g.fillStyle = 'rgba(255,240,210,0.06)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 2, h); grain(g, w, h, R, 10); }, { repeat: [2.5, 2] });
const dampT = tex(1024, 512, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h); tideStains(g, w, h, R, { n: 5, col: '74,58,36', yMin: 0.55, yMax: 0.95, drips: 6, size: 1.1 }); });
const wallM = std(0xffffff, { map: paperT, roughness: 0.85 });
const dadoM = std(0x3e4a3a, { roughness: 0.5 });              // painted lower wall, deep green
const whiteM = std(0xe8e0cc, { roughness: 0.45 });            // gloss woodwork
const ceilM = std(0xe2d8c4, { roughness: 0.9 });
const tileT = tex(512, 512, (g, w, h) => { const cs = 64; for (let y = 0; y < h; y += cs) for (let x = 0; x < w; x += cs) { const k = ((x + y) / cs) % 2;
    g.fillStyle = k ? '#8a3a28' : '#d8ccb0'; g.fillRect(x, y, cs, cs); g.fillStyle = k ? '#d8ccb0' : '#2a2a30'; g.beginPath(); g.moveTo(x + cs / 2, y + 10); g.lineTo(x + cs - 10, y + cs / 2); g.lineTo(x + cs / 2, y + cs - 10); g.lineTo(x + 10, y + cs / 2); g.fill(); }
  g.strokeStyle = 'rgba(40,34,28,0.7)'; g.lineWidth = 2; for (let i = 0; i <= w; i += cs) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(20,16,12,${R() * 0.18})`; g.fillRect(R() * w, R() * h, 4 + R() * 30, 2 + R() * 8); } grain(g, w, h, R, 16); }, { repeat: [3.4, 8.8] });
const floorM = std(0xffffff, { map: tileT, roughness: 0.38 });
const carpetT = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a2a26'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8a050'; g.fillRect(0, 0, 18, h); g.fillRect(w - 18, 0, 18, h); g.fillStyle = '#2a3a34'; g.fillRect(22, 0, 8, h); g.fillRect(w - 30, 0, 8, h);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(w * 0.35, 0, w * 0.3, h); grain(g, w, h, R, 22); });
const carpetM = std(0xffffff, { map: carpetT, roughness: 0.95 });
const brassM = std(0xc8a050, { metalness: 0.85, roughness: 0.3 });

// ---- floor, ceiling, walls ----
mesh(new THREE.PlaneGeometry(XR - XL + 3.6, 6.0), floorM, (XL + XR) / 2 + 1.6, 0, -1.4, -Math.PI / 2);
mesh(new THREE.BoxGeometry(XR + 0.2, 0.1, ZN - Z_DOOR), ceilM, (XR - 0.1) / 2, CEIL + 0.05, (ZN + Z_DOOR) / 2);              // hall ceiling (the stair void to the left stays open)
mesh(new THREE.BoxGeometry(1.0, 0.1, ZN - ZB), ceilM, (XL - 0.1) / 2, CEIL + 0.05, (ZN + ZB) / 2);                         // over the winders
mesh(new THREE.BoxGeometry(1.0, 0.1, 5.0), std(0x2a241e), (XL - 0.1) / 2, 5.3, -2.0);                                         // the landing ceiling far above
mesh(new THREE.BoxGeometry(0.08, 2.8, -3.0 - Z_DOOR), wallM, PIV[0] + 0.0, CEIL + 1.4, (Z_DOOR - 3.0) / 2);                       // bulkhead over the hall
// left wall (behind the stair) and right wall with the front-room doorway (z -3.25..-2.45)
const wallH = 5.3;
mesh(new THREE.BoxGeometry(0.1, wallH, ZN - Z_DOOR), wallM, XL - 0.05, wallH / 2, (ZN + Z_DOOR) / 2);
const RD0 = -2.15, RD1 = -1.35;
for (const [z0, z1] of [[Z_DOOR, RD0], [RD1, ZN]]) { mesh(new THREE.BoxGeometry(0.1, CEIL, z1 - z0), wallM, XR + 0.05, CEIL / 2, (z0 + z1) / 2); mesh(new THREE.BoxGeometry(0.03, 0.95, z1 - z0), dadoM, XR - 0.012, 0.475, (z0 + z1) / 2); }
mesh(new THREE.BoxGeometry(0.1, CEIL - 2.05, RD1 - RD0), wallM, XR + 0.05, (CEIL + 2.05) / 2, (RD0 + RD1) / 2);
// damp creeping up from the doorstep on the right wall
const dampM = new THREE.MeshBasicMaterial({ map: dampT, transparent: true, depthWrite: false, color: 0x000000, opacity: 0.0 });
const dm = mesh(new THREE.PlaneGeometry(1.1, 0.55), std(0xffffff, { map: dampT, transparent: true, depthWrite: false, roughness: 0.9 }), XR - 0.004, 0.32, Z_DOOR + 0.6, 0, -Math.PI / 2, 0); dm.receiveShadow = true;
// dado rails and skirting
for (const z of [[Z_DOOR, RD0], [RD1, ZN]]) { mesh(new THREE.BoxGeometry(0.04, 0.05, z[1] - z[0]), whiteM, XR - 0.02, 0.96, (z[0] + z[1]) / 2); mesh(new THREE.BoxGeometry(0.03, 0.16, z[1] - z[0]), whiteM, XR - 0.015, 0.08, (z[0] + z[1]) / 2); }
// architrave round the front-room doorway
mesh(new THREE.BoxGeometry(0.05, 2.12, 0.08), whiteM, XR - 0.02, 1.06, RD0 - 0.04); mesh(new THREE.BoxGeometry(0.05, 2.12, 0.08), whiteM, XR - 0.02, 1.06, RD1 + 0.04); mesh(new THREE.BoxGeometry(0.05, 0.08, RD1 - RD0 + 0.16), whiteM, XR - 0.02, 2.09, (RD0 + RD1) / 2);

// ---- the front wall with the door, its two glass panes and the fanlight (the sun gets in only through these) ----
const DW = 0.86, DX = 0.25, DH = 2.04, FR = 0.43;
const fw = new THREE.Shape([[XL - 0.1, 0], [XR + 0.1, 0], [XR + 0.1, 5.4], [XL - 0.1, 5.4]].map(([x, y]) => new THREE.Vector2(x, y)));
const hole = new THREE.Path(); hole.moveTo(DX - DW / 2, 0.001); hole.lineTo(DX + DW / 2, 0.001); hole.lineTo(DX + DW / 2, DH); hole.absarc(DX, DH, FR, 0, Math.PI, false); hole.lineTo(DX - DW / 2, 0.001); fw.holes.push(hole);
const fwg = new THREE.ExtrudeGeometry(fw, { depth: 0.22, bevelEnabled: false, curveSegments: 32 }); fwg.translate(0, 0, -0.22);
mesh(fwg, wallM, 0, 0, Z_DOOR);
// fanlight glazing bars (sunburst) and transom
mesh(new THREE.BoxGeometry(DW + 0.06, 0.07, 0.12), whiteM, DX, DH + 0.01, Z_DOOR - 0.1);
for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; const b = mesh(new THREE.BoxGeometry(0.022, FR, 0.04), whiteM, DX + Math.cos(a) * FR / 2, DH + Math.sin(a) * FR / 2, Z_DOOR - 0.1, 0, 0, a - Math.PI / 2); }
mesh(new THREE.TorusGeometry(FR * 0.42, 0.014, 6, 24, Math.PI), whiteM, DX, DH, Z_DOOR - 0.1);
mesh(new THREE.TorusGeometry(FR - 0.01, 0.025, 6, 32, Math.PI), whiteM, DX, DH, Z_DOOR - 0.1);
// the door: four panels, the top two glazed (holes so the low sun throws two warm squares down the hall)
const doorS = new THREE.Shape([[-DW / 2, 0], [DW / 2, 0], [DW / 2, DH], [-DW / 2, DH]].map(([x, y]) => new THREE.Vector2(x, y)));
for (const sx of [-1, 1]) { const p = new THREE.Path(); const x0 = sx * 0.2 - 0.13, y0 = 1.32; p.moveTo(x0, y0); p.lineTo(x0 + 0.26, y0); p.lineTo(x0 + 0.26, y0 + 0.52); p.lineTo(x0, y0 + 0.52); p.lineTo(x0, y0); doorS.holes.push(p); }
const doorM = std(0x24384a, { roughness: 0.35 });                                                         // Jo's door: navy gloss, chipped
const door = mesh(new THREE.ExtrudeGeometry(doorS, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }), doorM, DX, 0.0, Z_DOOR - 0.09);
for (const sx of [-1, 1]) { mesh(new THREE.BoxGeometry(0.26, 0.6, 0.03), doorM, DX + sx * 0.2, 0.62, Z_DOOR - 0.03); mesh(new THREE.BoxGeometry(0.2, 0.52, 0.035), std(0x2c4256, { roughness: 0.35 }), DX + sx * 0.2, 0.62, Z_DOOR - 0.025); }
const pane = new THREE.MeshPhysicalMaterial({ color: 0xffe2b0, roughness: 0.35, transparent: true, opacity: 0.22, depthWrite: false });
for (const sx of [-1, 1]) { const g = mesh(new THREE.PlaneGeometry(0.26, 0.52), pane, DX + sx * 0.2, 1.58, Z_DOOR - 0.06); g.castShadow = false; }
// letterbox and knob
mesh(new RoundedBoxGeometry(0.26, 0.06, 0.02, 2, 0.008), brassM, DX, 1.02, Z_DOOR - 0.025); mesh(new THREE.SphereGeometry(0.03, 16, 12), brassM, DX - 0.32, 1.0, Z_DOOR - 0.01);
mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 16), brassM, DX + 0.3, 1.25, Z_DOOR - 0.03, Math.PI / 2, 0, 0);  // Yale lock
// outside: Gull Lane falling away to the water, the terrace opposite against an apricot sky (seen only through the glass)
const skyT = tex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a7890'); gr.addColorStop(0.45, '#f0a868'); gr.addColorStop(0.62, '#ffd49a'); gr.addColorStop(1, '#a86848'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a2a2a'; for (let x = 0, y = 300; x < w; x += 70) { y += 10; g.fillRect(x, y, 72, h - y); g.fillRect(x + 20, y - 30, 12, 30); } });
const sky = mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ map: skyT, color: C(0xffffff, 2.2) }), DX, 2.5, Z_DOOR - 6); sky.castShadow = false; sky.userData.noVolShadow = true;

// ---- the stairs: steep, along the left wall, climbing away toward the front door; three winders turn at the bottom ----
const SW = PIV[0] - XL;                                      // 0.85 wide
const winder = (i) => { const a0 = Math.PI * (0.5 + i / 6), a1 = Math.PI * (0.5 + (i + 1) / 6);   // fan from the hall side (+z) round to the flight (-x)
  const hit = (a) => { const c = Math.cos(a), s = Math.sin(a), t = SW / Math.max(Math.abs(c), Math.abs(s)); return [c * t, s * t]; };
  const pts = [[0, 0], hit(a0)]; if (a0 < 0.75 * Math.PI && a1 > 0.75 * Math.PI) pts.push([-SW, SW]); pts.push(hit(a1));
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: (i + 1) * RISE, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; };
for (let i = 0; i < 3; i++) mesh(winder(i), carpetM, PIV[0], 0, PIV[1]);
for (let i = 0; i < 3; i++) { const a = Math.PI * (0.5 + i / 6), L = SW / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));     // brass-edged nosings
  mesh(new THREE.BoxGeometry(L, 0.025, 0.03), std(0x5a3a22, { roughness: 0.5 }), PIV[0] + Math.cos(a) * L / 2, (i + 1) * RISE - 0.01, PIV[1] + Math.sin(a) * L / 2, 0, -a, 0); }
const NF = 11, FX = (XL + PIV[0]) / 2;
for (let k = 0; k < NF; k++) { const z1 = PIV[1] - k * GOING, y = (k + 4) * RISE, zc = z1 - GOING / 2;
  mesh(new THREE.BoxGeometry(SW, y, GOING), std(0x4a3020, { roughness: 0.6 }), FX, y / 2, zc);
  mesh(new THREE.BoxGeometry(0.62, 0.012, GOING + 0.01), carpetM, FX, y + 0.006, zc);
  mesh(new THREE.BoxGeometry(0.62, RISE, 0.012), carpetM, FX, y - RISE / 2, z1 + 0.002);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.68, 8), brassM, FX, y - RISE + 0.014, z1 + 0.014, 0, 0, Math.PI / 2);
  mesh(new THREE.BoxGeometry(0.06, 0.02, GOING + 0.02), std(0x5a3a22, { roughness: 0.5 }), PIV[0] - 0.08, y + 0.01, zc); }
// string board up the pitch, and the panelled cupboard under the high end
const pitch = Math.atan2(RISE, GOING), FL = NF * GOING / Math.cos(pitch);
mesh(new THREE.BoxGeometry(0.04, 0.24, FL + 0.1), whiteM, PIV[0] + 0.02, (4 * RISE + (NF + 3) * RISE) / 2 - 0.05, PIV[1] - NF * GOING / 2, pitch, 0, 0);
const cz0 = PIV[1] - 1.2, cz1 = PIV[1] - NF * GOING;
const cp = new THREE.Shape([[cz0, 0], [cz1, 0], [cz1, (NF + 3) * RISE - 0.15], [cz0, (cz0 - PIV[1]) / -GOING * RISE + 3 * RISE - 0.15]].map(([z, y]) => new THREE.Vector2(-z, y)));
const cpg = new THREE.ExtrudeGeometry(cp, { depth: 0.04, bevelEnabled: false }); cpg.rotateY(Math.PI / 2); mesh(cpg, whiteM, PIV[0] + 0.01, 0, 0);
mesh(new THREE.BoxGeometry(0.015, 1.4, 0.6), std(0xd8d0bc, { roughness: 0.5 }), PIV[0] + 0.03, 0.75, cz1 + 0.55); mesh(new THREE.SphereGeometry(0.02, 12, 10), brassM, PIV[0] + 0.05, 0.75, cz1 + 0.8);
// banister: newel at the pivot, handrail up the pitch, two balusters a tread
const RAIL = 0.9;
mesh(new THREE.BoxGeometry(0.1, 1.15, 0.1), whiteM, PIV[0], 0.575, PIV[1]); mesh(new THREE.SphereGeometry(0.065, 16, 12), whiteM, PIV[0], 1.21, PIV[1]); mesh(new THREE.BoxGeometry(0.13, 0.05, 0.13), whiteM, PIV[0], 1.15, PIV[1]);
const r0 = new THREE.Vector3(PIV[0], 3 * RISE + RAIL, PIV[1] - 0.03), r1 = new THREE.Vector3(PIV[0], (NF + 3) * RISE + RAIL, PIV[1] - NF * GOING);
mesh(new RoundedBoxGeometry(0.07, 0.06, r0.distanceTo(r1), 2, 0.02), std(0x5a3a22, { roughness: 0.35 }), PIV[0], (r0.y + r1.y) / 2, (r0.z + r1.z) / 2, pitch, 0, 0);
for (let k = 0; k < NF * 2; k++) { const z = PIV[1] - 0.06 - k * GOING / 2, yb = (Math.floor((PIV[1] - z) / GOING) + 4) * RISE, yt = 3 * RISE + RAIL + (PIV[1] - z) * Math.tan(pitch);
  mesh(new THREE.BoxGeometry(0.03, yt - yb, 0.03), whiteM, PIV[0], (yb + yt) / 2, z); }
// the winders' own short rail back to the wall: the bottom of the turn is open to the hall
// ---- hall things ----
// coat hooks with Wren's yellow mac and Jo's coat, by the door on the right
mesh(new THREE.BoxGeometry(0.03, 0.08, 0.7), std(0x5a3a22, { roughness: 0.5 }), XR - 0.015, 1.72, Z_DOOR + 0.75);
const coat = (z, col, len, w) => { const g = new THREE.LatheGeometry([[0.0, 0], [0.12 * w, 0.02], [0.17 * w, len * 0.6], [0.11 * w, len * 0.95], [0.03, len]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
  const m = mesh(g, std(col, { roughness: 0.75 }), XR - 0.11, 1.72 - len, z); m.scale.z = 0.55; return m; };
coat(Z_DOOR + 0.5, 0xd8a028, 0.78, 0.85); coat(Z_DOOR + 0.82, 0x4a3a34, 1.02, 1.0); coat(Z_DOOR + 1.02, 0x6a4a3a, 0.5, 0.6);
// telephone table with the phone and a notepad
const TZ = -0.45; mesh(new THREE.BoxGeometry(0.34, 0.03, 0.44), std(0x6a4428, { roughness: 0.45 }), XR - 0.2, 0.74, TZ); for (const [dx, dz] of [[-0.14, -0.19], [0.14, -0.19], [-0.14, 0.19], [0.14, 0.19]]) mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.73, 8), std(0x6a4428), XR - 0.2 + dx, 0.365, TZ + dz);
mesh(new RoundedBoxGeometry(0.16, 0.07, 0.2, 2, 0.02), std(0x8a2a22, { roughness: 0.4 }), XR - 0.2, 0.79, TZ - 0.05); mesh(new RoundedBoxGeometry(0.2, 0.04, 0.05, 2, 0.015), std(0x8a2a22, { roughness: 0.4 }), XR - 0.2, 0.85, TZ - 0.05, 0, Math.PI / 2, 0);
mesh(new THREE.BoxGeometry(0.1, 0.01, 0.14), std(0xeee4cc), XR - 0.22, 0.76, TZ + 0.13, 0, 0.3, 0);
// a framed school photo over the table, and a light switch by the front-room doorway
const photoT = tex(256, 320, (g, w, h) => { g.fillStyle = '#3a5a7a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(128, 150, 70, 78, 0, 0, 6.28); g.fill(); g.fillStyle = '#e6c4a8'; g.beginPath(); g.ellipse(128, 160, 52, 62, 0, 0, 6.28); g.fill(); g.fillStyle = '#2a3a5a'; g.fillRect(40, 250, 176, 70); grain(g, w, h, R, 20); });
mesh(new THREE.BoxGeometry(0.03, 0.36, 0.3), std(0xc8b088, { roughness: 0.4 }), XR - 0.015, 1.5, TZ); mesh(new THREE.PlaneGeometry(0.22, 0.28), std(0xffffff, { map: photoT, roughness: 0.3 }), XR - 0.032, 1.5, TZ, 0, -Math.PI / 2, 0);
const sw = mesh(new RoundedBoxGeometry(0.02, 0.09, 0.09, 2, 0.008), std(0xe8e0cc, { roughness: 0.3 }), XR - 0.01, 1.32, RD1 + 0.22); mesh(new THREE.BoxGeometry(0.02, 0.03, 0.016), brassM, XR - 0.022, 1.33, RD1 + 0.22);
// the hall pendant (lit: the house is getting ready for bed)
mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.45, 6), std(0x222222), 0.3, CEIL - 0.22, -2.3);
const shade = mesh(new THREE.CylinderGeometry(0.1, 0.2, 0.18, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xf0d8a8, emissive: C(0xffc070), emissiveIntensity: 1.3, side: THREE.DoubleSide, roughness: 0.9 }), 0.3, CEIL - 0.5, -2.3);
shade.castShadow = false; shade.userData.noVolShadow = true;
const bulb = mesh(new THREE.SphereGeometry(0.035, 12, 10), glowMat(0xffd090, 6), 0.3, CEIL - 0.56, -2.3); bulb.castShadow = false; bulb.userData.noVolShadow = true;
const hallL = new THREE.PointLight(0xffc890, 1.5, 6, 1.6); hallL.position.set(0.3, CEIL - 0.62, -2.3); hallL.castShadow = true; hallL.shadow.mapSize.set(1024, 1024); hallL.shadow.bias = -0.002; scene.add(hallL);

// ---- the doormat and the letters on it (frosted: an Impression to Read) ----
const matT = tex(256, 160, (g, w, h) => { g.fillStyle = '#7a5a34'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '40,28,14' : '160,120,70'},0.4)`; g.fillRect(R() * w, R() * h, 1, 2 + R() * 3); } g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); });
mesh(new THREE.BoxGeometry(0.78, 0.016, 0.5), std(0xffffff, { map: matT, roughness: 1 }), DX, 0.008, Z_DOOR + 0.33);
const envT = (seed, addr) => tex(256, 160, (g, w, h) => { const rr = rng(seed); g.fillStyle = rr() < 0.5 ? '#efe6d2' : '#e4d8bc'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3a5a'; g.font = '22px "Instrument Serif"'; g.fillText(addr, 30, 90); g.font = '16px "Instrument Serif"'; g.fillText('14 Gull Lane, the Staithe', 30, 116);
  g.fillStyle = '#a04a3a'; g.fillRect(w - 52, 14, 36, 42); g.strokeStyle = 'rgba(40,40,50,0.6)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(w - 96, 22 + k * 8); g.bezierCurveTo(w - 80, 16 + k * 8, w - 70, 28 + k * 8, w - 56, 22 + k * 8); g.stroke(); } grain(g, w, h, rr, 10); });
const frostM = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: C(0x9fd8ff), emissiveIntensity: 0.12 });
const lets = [];
[['Ms J. Ashby', 0.02, 0.28, 0.25], ['Wren Ashby', -0.12, 0.42, -0.35], ['The Occupier', 0.16, 0.36, 0.7], ['Wren Ashby', 0.04, 0.48, 0.05]].forEach(([a, dx, dz, ry], i) => {
  const l = mesh(new THREE.BoxGeometry(0.22, 0.003, 0.11), [std(0xe8dcc4), std(0xe8dcc4), frostM(envT(20 + i, a)), std(0xe8dcc4), std(0xe8dcc4), std(0xe8dcc4)], DX + dx, 0.019 + i * 0.004, Z_DOOR + dz, 0, ry, 0); lets.push(l); });
// frost on the letters (it's an Impression): a pale crystalline bloom on the mat
const frostTex = tex(256, 256, (g, w, h) => { const rr = rng(5); g.clearRect(0, 0, w, h); const branch = (x, y, a, len, d) => { if (d > 6 || len < 3) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    g.strokeStyle = `rgba(200,236,255,${0.55 - d * 0.06})`; g.lineWidth = Math.max(0.6, 2.2 - d * 0.3); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    branch(x2, y2, a + 0.5 + rr() * 0.3, len * 0.62, d + 1); branch(x2, y2, a - 0.5 - rr() * 0.3, len * 0.62, d + 1); if (rr() < 0.7) branch(x2, y2, a + (rr() - 0.5) * 0.2, len * 0.7, d + 1); };
  for (let i = 0; i < 9; i++) branch(128, 128, i / 9 * 6.28 + rr() * 0.3, 34 + rr() * 16, 0); });
const fm = mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: C(0xbfe6ff, 0.9), toneMapped: false }), DX + 0.02, 0.03, Z_DOOR + 0.38, -Math.PI / 2);
fm.castShadow = false; fm.userData.noVolShadow = true;

// ---- the front room through the doorway: lamp on, armchair, Jo's knitting; its window takes the sun too ----
const FRX = 4.0;
mesh(new THREE.BoxGeometry(FRX - XR, 0.1, Z_DOOR * -1 - 0.4), ceilM, (XR + FRX) / 2, CEIL + 0.05, (Z_DOOR - 0.4) / 2 - 0.2);
mesh(new THREE.BoxGeometry(0.1, CEIL, 4.4), std(0xb8a888, { roughness: 0.9 }), FRX + 0.05, CEIL / 2, -2.2);
mesh(new THREE.BoxGeometry(FRX - XR, CEIL, 0.1), std(0xb8a888, { roughness: 0.9 }), (XR + FRX) / 2, CEIL / 2, 0.0);
// the front-room door, open into the room: the one to close
// hinged at the far jamb and standing a little open into the hall, lamp-light spilling through the gap
const leaf = new THREE.Group(); leaf.position.set(XR - 0.02, 0, RD0); leaf.rotation.y = -0.32; scene.add(leaf);
mesh(new THREE.BoxGeometry(0.04, 2.0, 0.78), std(0xe0d8c4, { roughness: 0.4 }), 0, 1.0, 0.39, 0, 0, 0, leaf);
for (const y of [0.55, 1.45]) mesh(new THREE.BoxGeometry(0.05, 0.6, 0.55), std(0xd4ccb8, { roughness: 0.45 }), 0, y, 0.39, 0, 0, 0, leaf);
const knob = mesh(new THREE.SphereGeometry(0.028, 12, 10), brassM, -0.045, 1.0, 0.7, 0, 0, 0, leaf);
const fwS = new THREE.Shape([[XR, 0], [FRX + 0.1, 0], [FRX + 0.1, CEIL + 0.1], [XR, CEIL + 0.1]].map(([x, y]) => new THREE.Vector2(x, y)));
const wh = new THREE.Path(); wh.moveTo(1.7, 0.85); wh.lineTo(2.9, 0.85); wh.lineTo(2.9, 2.25); wh.lineTo(1.7, 2.25); wh.lineTo(1.7, 0.85); fwS.holes.push(wh);
const fwG = new THREE.ExtrudeGeometry(fwS, { depth: 0.22, bevelEnabled: false }); fwG.translate(0, 0, -0.22); mesh(fwG, std(0xb8a888, { roughness: 0.9 }), 0, 0, Z_DOOR);
for (const x of [2.3]) mesh(new THREE.BoxGeometry(0.04, 1.4, 0.06), whiteM, x, 1.55, Z_DOOR - 0.1); mesh(new THREE.BoxGeometry(1.2, 0.05, 0.08), whiteM, 2.3, 1.55, Z_DOOR - 0.1);
// net curtain (half-drawn): soft light through it
mesh(new THREE.PlaneGeometry(0.6, 1.3), new THREE.MeshStandardMaterial({ color: 0xf8eedc, transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 1 }), 2.0, 1.55, Z_DOOR + 0.02).castShadow = false;
const chair = new THREE.Group(); chair.position.set(1.6, 0, -2.2); chair.rotation.y = 0.9; scene.add(chair);
const fabric = std(0x7a4a3a, { roughness: 0.95 });
mesh(new RoundedBoxGeometry(0.8, 0.42, 0.8, 3, 0.08), fabric, 0, 0.3, 0, 0, 0, 0, chair); mesh(new RoundedBoxGeometry(0.8, 0.6, 0.2, 3, 0.08), fabric, 0, 0.75, -0.32, 0, 0, 0, chair);
for (const sx of [-1, 1]) mesh(new RoundedBoxGeometry(0.16, 0.3, 0.75, 3, 0.06), fabric, sx * 0.36, 0.58, 0.02, 0, 0, 0, chair);
mesh(new THREE.SphereGeometry(0.08, 12, 10), std(0x8a9ab0, { roughness: 1 }), 0.1, 0.55, 0.1, 0, 0, 0, chair);
const lampT = new THREE.Group(); lampT.position.set(2.5, 0, -2.6); scene.add(lampT);
mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 8), brassM, 0, 0.7, 0, 0, 0, 0, lampT); mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), brassM, 0, 0.015, 0, 0, 0, 0, lampT);
const ls = mesh(new THREE.CylinderGeometry(0.13, 0.22, 0.26, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xf0d0a0, emissive: C(0xffb060), emissiveIntensity: 1.6, side: THREE.DoubleSide }), 0, 1.45, 0, 0, 0, 0, lampT); ls.castShadow = false; ls.userData.noVolShadow = true;
const roomL = new THREE.PointLight(0xffb468, 3.2, 7, 1.5); roomL.position.set(2.5, 1.4, -2.6); scene.add(roomL);
mesh(new THREE.BoxGeometry(2.2, 0.01, 1.6), std(0x5a3a3a, { roughness: 1 }), 2.2, 0.006, -2.4);           // front-room rug

// ---- the landing above the stairs (seen through the void): a dim bulb, the start of Wren's world ----
mesh(new THREE.BoxGeometry(1.0, 0.1, 1.0), std(0x4a3020), (XL + PIV[0]) / 2, (NF + 3) * RISE - 0.05, Z_DOOR + 0.5);   // landing floor at the top
const landL = new THREE.PointLight(0xffd8a0, 0.5, 3, 2); landL.position.set(-0.5, 3.8, -3.6); scene.add(landL);

// ---- camera (eye height 1.25 m) and Theo's frosted hands ----
cam.position.set(0.2, 1.25, 0.95); cam.lookAt(0.16, 1.15, Z_DOOR); cam.updateMatrixWorld(true);
const rh = theoHand({ pose: 'open', side: 1, frost: true }); rh.position.set(0.22, -0.27, -0.52); rh.scale.setScalar(0.9); orient(rh, [0.2, 0.8, -0.55], [-0.15, 0.2, -1]); cam.add(rh);
const lhd = theoHand({ pose: 'open', side: -1, frost: true }); lhd.position.set(-0.28, -0.33, -0.52); lhd.scale.setScalar(0.9); orient(lhd, [-0.1, 0.6, -0.8], [0.3, 0.6, -0.3]); cam.add(lhd);
for (const h of [rh, lhd]) h.traverse((o) => { if (o.isMesh) { o.material.depthWrite = true; o.material.opacity = Math.min(0.55, o.material.opacity + 0.12); o.renderOrder = 5; } });
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);

// dust in the sun
motes(scene, { n: 900, min: [XL + 0.9, 0.2, Z_DOOR + 0.1], max: [XR, 2.4, 0.2], col: [1.0, 0.85, 0.6], size: 0.006, opacity: 0.8 });
scene.add(new THREE.HemisphereLight(0xffe0b8, 0x3a2a1c, 0.08));
// the low sun from up the lane, through the fanlight and the two door panes
const key = keyLight(scene, { dir: [-0.12, -0.52, 1], color: C(0xffb070), intensity: 7.5, size: 5, target: new THREE.Vector3(0.2, 0.6, -1.8), dist: 12 });
const lamps = [{ pos: hallL.position.clone(), color: [0.9, 0.62, 0.32] }, { pos: roomL.position.clone(), color: [1.0, 0.6, 0.25] }];
const fog = { density: 0.09, falloff: 0.0, baseY: 0, noiseAmt: 0.5, noiseScale: 0.9, ambient: [0.018, 0.012, 0.007], lamps, lampG: 0.3, maxDist: 12, steps: 64,
  key: { cam: key.cam, dir: key.dir, color: [2.6, 1.55, 0.75], g: 0.55 }, box: [[XL, 0, Z_DOOR], [FRX, CEIL, ZN]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.05, bloomAmt: 0.06, sat: 1.04, punch: 1.06, vignette: 0.5, grain: 0.03,
  shadowTint: [1.02, 0.98, 0.98], highTint: [1.06, 1.0, 0.9], lift: 0.012, aoAmt: 0.65 });

// ---- HUD: clock, Weight, household, and four prompts anchored to objects (03 §2.3, §18) ----
const scr = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
const tag = (anchor, { key, title, cost, dream, hazard = false, dx = 0, dy = -70, faced = false }) => {
  const [ax, ay] = scr(anchor), tx = ax + dx, ty = ay + dy;
  const col = hazard ? '#ff4f45' : '#e8e2d4', bg = hazard ? 'rgba(42,12,10,.78)' : 'rgba(26,21,16,.74)';
  const keyHtml = key ? `<span class="mono" style="display:inline-block;min-width:22px;padding:2px 7px;margin-right:9px;border:1.5px solid ${col};border-radius:6px;font-size:14px;text-align:center">${key}</span>` : '';
  return `<svg width="1600" height="900" style="position:absolute;left:0;top:0"><line x1="${ax}" y1="${ay}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="1.5" opacity=".7"/>
    <circle cx="${ax}" cy="${ay}" r="${hazard ? 6 : 4.5}" fill="${hazard ? 'none' : col}" stroke="${col}" stroke-width="2"/>${hazard ? `<circle cx="${ax}" cy="${ay}" r="12" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 4"/>` : ''}</svg>
  <div style="position:absolute;left:${tx}px;top:${ty}px;transform:translate(-50%,${dy > 0 ? '0' : '-100%'});background:${bg};border:1px solid ${hazard ? 'rgba(255,79,69,.6)' : 'rgba(232,226,212,.22)'};border-radius:14px;padding:${faced ? '10px 16px 11px' : '8px 13px 9px'};white-space:nowrap;box-shadow:0 4px 18px rgba(0,0,0,.35)${faced ? ',0 0 0 2px rgba(232,226,212,.25)' : ''}">
    <div style="font-size:${faced ? 20 : 17}px;color:${col};display:flex;align-items:center">${keyHtml}${title}</div>
    ${cost ? `<div class="mono" style="font-size:13px;margin-top:6px;color:${hazard ? '#ff9a8a' : 'rgba(232,226,212,.78)'}">${cost}</div>` : ''}
    ${dream ? `<div style="font-size:14px;margin-top:3px;color:#9fe6e8;font-family:'Instrument Serif',serif;font-style:italic">${dream}</div>` : ''}</div>`; };
const pip = (on, c = '#cfe9f4') => `<div style="width:15px;height:15px;border-radius:50%;border:2px solid ${c};background:${on ? c : 'none'};box-shadow:${on ? '0 0 8px rgba(160,220,255,.5)' : 'none'}"></div>`;
const upip = (on) => `<div style="width:9px;height:9px;border-radius:2px;border:1.5px solid rgba(232,226,212,.6);background:${on ? '#ffa23a' : 'none'}"></div>`;
scene.updateMatrixWorld(true);
const tags = [
  tag(knob.getWorldPosition(new THREE.Vector3()), { key: 'E', title: 'Close the front-room door', cost: '1 Weight · 1 min', dream: '→ dream: a wall of stacked doors', dx: 230, dy: 190, faced: true }),
  tag(new THREE.Vector3(XR - 0.02, 1.32, RD1 + 0.22), { key: 'E', title: 'Leave the hall light on', cost: '0 Weight · 1 min', dream: '→ dream: lit ground, no spawns', dx: 170, dy: -130 }),
  tag(new THREE.Vector3(DX - 0.02, 0.03, Z_DOOR + 0.42), { key: 'hold R', title: 'Read the letters', cost: '4 min · frosted: a memory', dream: '→ may show a Comfort or a Trigger', dx: -230, dy: -170 }),
  tag(new THREE.Vector3(PIV[0] - 0.25, 2 * RISE + 0.02, PIV[1] + 0.3), { key: '', title: '⚠ Steep stairs, turning', cost: 'hazard · a fall is 2 injuries', hazard: true, dx: 30, dy: -70 }),
];
// frost creeping in from the frame edges (03 §18): branching crystals, denser in the corners
const frostCv = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const rr = rng(77);
  const branch = (x, y, a, len, d) => { if (d > 7 || len < 2.5) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    g.strokeStyle = `rgba(214,240,255,${0.34 - d * 0.04})`; g.lineWidth = Math.max(0.5, 1.6 - d * 0.22); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    branch(x2, y2, a + 0.55 + rr() * 0.35, len * 0.6, d + 1); branch(x2, y2, a - 0.55 - rr() * 0.35, len * 0.6, d + 1); if (rr() < 0.75) branch(x2, y2, a + (rr() - 0.5) * 0.25, len * 0.74, d + 1); };
  const seeds = []; for (let i = 0; i < 60; i++) { const e = Math.floor(rr() * 4), t = rr(); const [x, y] = e === 0 ? [t * W, 0] : e === 1 ? [W, t * H] : e === 2 ? [t * W, H] : [0, t * H];
    const cx = Math.min(x, W - x), cy = Math.min(y, H - y), corner = 1 - Math.min(1, Math.hypot(Math.min(x, W - x) / W, Math.min(y, H - y) / H) * 3);
    if (rr() > 0.25 + corner * 0.9 && rr() > 0.35) continue; seeds.push([x, y, Math.atan2(H / 2 - y, W / 2 - x) + (rr() - 0.5) * 1.2, 14 + rr() * 34 * (0.4 + corner)]); }
  for (const [x, y, a, l] of seeds) branch(x, y, a, l, 0);
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62); vg.addColorStop(0, 'rgba(190,225,245,0)'); vg.addColorStop(1, 'rgba(190,225,245,0.16)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  return c.toDataURL(); })();
hud(`
<img src="${frostCv}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;mix-blend-mode:screen;opacity:.75">
<div style="position:absolute;left:44px;top:32px" class="soft">
  <div class="disp" style="font-size:46px;line-height:1">8:47 <span style="font-size:24px">pm</span></div>
  <div class="mono" style="font-size:15px;opacity:.85;margin-top:9px">Waking Hour · 43 min left · Wren sleeps 9:30</div>
  <div style="display:flex;align-items:center;gap:7px;margin-top:12px">${[1, 1, 1, 0].map((f) => pip(f)).join('')}<span class="mono" style="font-size:13px;opacity:.7;margin-left:6px">Weight 3 / 4</span></div></div>
<div style="position:absolute;right:40px;top:30px;width:330px;background:rgba(26,21,16,.55);border:1px solid rgba(232,226,212,.18);border-radius:14px;padding:12px 16px" class="soft">
  <div class="mono" style="font-size:12px;opacity:.6;margin-bottom:8px">Household · 14 Gull Lane</div>
  <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:18px">Wren <span class="mono" style="font-size:12px;opacity:.6">· 12</span></div><div class="mono" style="font-size:12px;opacity:.7;margin-top:2px">her room · reading in bed</div></div>
    <div style="text-align:right"><div style="display:flex;gap:4px;justify-content:flex-end">${[0, 0, 0].map(upip).join('')}</div><div class="mono" style="font-size:11px;opacity:.55;margin-top:4px">can't see you</div></div></div>
  <div style="height:1px;background:rgba(232,226,212,.14);margin:9px 0"></div>
  <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:18px">Jo <span class="mono" style="font-size:12px;opacity:.6">· mum</span></div><div class="mono" style="font-size:12px;opacity:.7;margin-top:2px">kitchen · washing up</div></div>
    <div style="text-align:right"><div style="display:flex;gap:4px;justify-content:flex-end">${[0, 0, 0].map(upip).join('')}</div><div class="mono" style="font-size:11px;opacity:.55;margin-top:4px">looks in at 10:00</div></div></div></div>
${tags.join('')}
<div style="position:absolute;left:${W / 2 - 3}px;top:${H / 2 - 3}px;width:6px;height:6px;border-radius:50%;background:rgba(232,226,212,.7)"></div>
<div class="mono soft" style="position:absolute;left:0;width:${W}px;bottom:34px;text-align:center;font-size:13px;opacity:.7">hold Q Listen &nbsp;·&nbsp; hold T Wait &nbsp;·&nbsp; undo is free until you move 3 m</div>
`);
await finish(pipe);
