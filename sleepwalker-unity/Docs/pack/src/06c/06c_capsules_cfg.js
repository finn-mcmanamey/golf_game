// Framings for each Steam capsule, rendered at its real pixel size. cam/look in world metres (stair plane z = -6,
// curl centre (2.3, 5.8)); logo box in CSS px. One idea everywhere: the child's hand, the thread, the sleeper, the curl round the moon.
export const CAPSULES = {
  debug: { fov: 60, cam: [-2.5, 1.6, 6], look: [1.2, 3.6, -6], hand: { pos: [-0.2, -0.22, -0.42] }, logo: null },
  // header 920x430: logo left on the dark, the curl and the sleeper right, the hand bottom-left reaching in
  header: { fov: 46, cam: [-1.6, 1.25, 5.5], look: [-2.2, 4.2, -6], hand: { pos: [-0.12, -0.2, -0.4], fwd: [0.3, 0.3, -1] }, moonSize: 3.6, 
    logo: { x: 34, y: 92, w: 400 } },
  // small 462x174: the logo carries it; the sleeper glows at the right, the thread enters from the bottom edge
  small: { motes: 150, fov: 30, cam: [-1.2, 1.6, 5.5], look: [-2.6, 3.9, -6], threadFrom: [-1.0, 0.6, 3.6], moonSize: 3.6, 
    logo: { x: 12, y: 50, w: 262, threadW: 44, tail: false } },
  // main 1232x706: the full read, hand to sleeper to moon, logo lower left over the water
  main: { fov: 50, cam: [-2.2, 1.3, 5.0], look: [-1.4, 4.0, -6], hand: { pos: [0.0, -0.2, -0.4], fwd: [0.3, 0.3, -1] }, moonSize: 3.6,
    logo: { x: 48, base: 556, w: 500, reflect: 0.3 } },
  // vertical 748x896: curl at the top, sleeper in the middle, hand at the bottom, logo over the water
  vertical: { fov: 60, cam: [0.3, 1.2, 4.8], look: [1.3, 5.6, -6], hand: { pos: [-0.22, -0.28, -0.46], fwd: [0.45, 0.5, -1] }, moonSize: 3.4,
    logo: { x: 44, y: 40, w: 660 } },
  // library capsule 600x900
  library: { fov: 64, cam: [0.4, 1.2, 4.8], look: [1.4, 6.0, -6], hand: { pos: [-0.2, -0.3, -0.46], fwd: [0.45, 0.5, -1] }, moonSize: 3.4,
    logo: { x: 34, y: 46, w: 532 } },
  // ---- B variants for the A/B test: 'the haloed sleeper'. Closer; the moon sits behind her head, the hand is big ----
  headerB: { fov: 40, cam: [-0.9, 1.05, 1.2], look: [0.9, 2.9, -6], hand: { pos: [-0.16, -0.17, -0.36], fwd: [0.4, 0.35, -1] }, moonSize: 2.0, moonOffset: [-0.7, -2.45, 0], motes: 250,
    logo: { x: 28, y: 64, w: 380 } },
  smallB: { fov: 30, cam: [-0.9, 1.05, 1.2], look: [-0.6, 3.0, -6], threadFrom: [-0.8, 0.2, 0.0], moonSize: 2.0, moonOffset: [-0.7, -2.45, 0], motes: 120,
    logo: { x: 12, y: 50, w: 262, threadW: 44, tail: false } },
  // library hero 1920x620 (Steam wants 3840x1240): no text; the left third stays quiet for Steam's logo overlay
  hero: { fov: 34, cam: [-3.5, 1.3, 9], look: [0.4, 4.0, -6], threadFrom: [-4.5, 0.0, 6.0], moonSize: 3.6, logo: null },
};
