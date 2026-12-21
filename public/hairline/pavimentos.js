/**
 * Pavimentos: a tower standing on its podium inside a dashed lot. The value is
 * how many floors are built: raise it and the new floors are set down from
 * above one after another, like a crane placing them; lower it and they are
 * lifted away. Point at a floor and every floor above it lifts, an exploded
 * section through the building, staggered outward from the floor touched.
 *
 * The pattern: discrete items stacked at different heights. Tweens for which
 * floor, a stagger by distance, and a hit test on the floors' resting centres,
 * so a floor lifting out from under the pointer cannot change the choice.
 */
const {
  Cam, clamp, fit, proj, facing, rings, prism, rrect, ringAt, poly,
  tween, tset, tval, tdone, disposer, mk, solid, put, pointer, register,
} = HL;

const MAX = 10, MIN = 4, W = 34, D = 28, FH = 10, SLAB = 1.6, OV = 2.6, BASE = 4, R = 2.4, B = 1;
const LIFT = 10, ENTER = 16, STEP = 45;
const PM = 8, LOT = 18;

/** Floor i's footprint at rest: a slow twist up the tower, and the top floors set back as terraces. */
function foot(i) {
  const dx = Math.round(1.6 * Math.sin(i * 0.8) * 10) / 10;
  const dy = Math.round(1.2 * Math.cos(i * 0.6) * 10) / 10;
  const back = i >= 7 ? (i - 6) * 2.5 : 0;
  return [dx, dy, W + dx - back, D + dy - back * 0.7];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  const top = BASE + MAX * FH + LIFT + ENTER;
  fit(C, [[-LOT, -LOT, 0], [W + LOT, D + LOT, 0], [W + LOT, -LOT, 0], [-LOT, D + LOT, 0], [0, 0, top], [W, D, top]], 200, 168);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  // the lot: a dashed guide on the ground, painted before the podium it belongs to
  mk("path", { d: poly(ringAt(P, rrect(-LOT, -LOT, W + LOT, D + LOT, 6, 6), 0)), class: "nf dash" }, g);
  // the podium
  const [pr, pi] = rings(-PM, -PM, W + PM, D + PM, 5, 1.6);
  put(solid(g), prism(P, front, pr, pi, 0, BASE));

  const floors = [];
  for (let i = 0; i < MAX; i++) {
    const [x0, y0, x1, y1] = foot(i);
    // a floor is its slab, overhanging as a balcony edge, and the recessed body standing on it
    const [sr, si] = rings(x0 - OV, y0 - OV, x1 + OV, y1 + OV, R + 1, B);
    const [ring, inner] = rings(x0, y0, x1, y1, R, B);
    const grp = mk("g", {}, g);
    const slab = solid(grp), s = solid(grp);
    floors.push({ sr, si, ring, inner, slab, s, grp, z0: BASE + i * FH, lift: tween(0), off: tween(0), last: null, shown: true, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 });
  }

  let n = clamp(Math.round(value), MIN, MAX), act = -1;
  floors.forEach((f, i) => { if (i >= n) { f.shown = false; f.grp.setAttribute("display", "none"); f.off = tween(ENTER); } });

  function draw(f, now) {
    const z = f.z0 + tval(f.lift, now) + tval(f.off, now);
    const key = Math.round(z * 100);
    if (key === f.last) return;
    f.last = key;
    put(f.slab, prism(P, front, f.sr, f.si, z, z + SLAB));
    put(f.s, prism(P, front, f.ring, f.inner, z + SLAB, z + FH));
  }

  const loop = register(stage, (_dt, now) => {
    let moving = false;
    floors.forEach((f, i) => {
      draw(f, now);
      const done = tdone(f.lift, now) && tdone(f.off, now);
      if (!done) moving = true;
      else if (i >= n && f.shown) { f.shown = false; f.grp.setAttribute("display", "none"); }
    });
    return moving;
  });
  bag.add(loop.unregister);

  // the bright mark: the floor chosen, or at rest the top floor built so far
  function mark() {
    const lit = act >= 0 ? act : n - 1;
    floors.forEach((f, i) => f.slab.sil.classList.toggle("hi", i === lit));
  }

  // hit test on the RESTING pose: the floor whose resting middle is nearest the pointer, inside the tower's resting width
  const mid = (i) => P(floors[i].cx, floors[i].cy, BASE + i * FH + FH / 2);
  const span = [P(-OV, D + OV, BASE)[0] - 4, P(W + OV, -OV, BASE)[0] + 4];
  function hit([x, y]) {
    if (x < span[0] || x > span[1]) return -1;
    const lo = mid(0)[1] + FH * 2, hi = mid(n - 1)[1] - FH * 2;
    if (y > lo || y < hi) return -1;
    let best = -1, bd = Infinity;
    for (let i = 0; i < n; i++) { const d = Math.abs(mid(i)[1] - y); if (d < bd) { bd = d; best = i; } }
    return best;
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    floors.forEach((f, i) => tset(f.lift, a >= 0 && i > a ? LIFT : 0, now, Math.abs(i - from) * STEP));
    read.textContent = a < 0 ? "rest" : "pav " + String(a + 1).padStart(2, "0");
    mark();
    loop.wake();
  }

  function setCount(v) {
    const m = clamp(Math.round(v), MIN, MAX);
    if (m === n) return;
    const now = performance.now(), was = n;
    n = m;
    if (act >= n) setActive(-1);
    floors.forEach((f, i) => {
      if (i < n && i >= was) {
        // a new floor: shown above its place, then set down, the lowest first
        f.shown = true; f.grp.removeAttribute("display"); f.last = null;
        tset(f.off, 0, now, (i - was) * STEP * 2);
      } else if (i >= n && i < was) {
        tset(f.off, ENTER, now, (was - 1 - i) * STEP * 2);
      }
    });
    mark();
    loop.wake();
  }

  mark();
  floors.forEach((f) => draw(f, performance.now()));
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return { set: setCount, destroy: bag.dispose };
}

hairline({
  name: "pavimentos",
  means: "A tower on its lot: more demand sets more floors on it, and the floors above the one you point at lift apart.",
  rules: [1, 2, 5, 9],
  range: [4, 7, 10],
  tour: [[200, 222], [198, 160], [202, 110], null],
  mount,
});
