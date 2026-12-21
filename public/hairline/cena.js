/**
 * Cena: a small builder on the Hairline kernel for scenes made of rounded
 * solids (boxes and cylinders) that stand on a ground plane. Every figure of
 * this proposal is one of these scenes.
 *
 * A scene is a list of groups. A group marked `fixo` is scenery and always
 * stands. The others are the figure's value: the number of them that are
 * built. Raising the value sets new groups down from above, one after another;
 * lowering it lifts them away. The pointer picks a group by its RESTING
 * silhouette (rule 01) and lifts it, or, in `acima` mode, lifts every group
 * above it like an exploded section, staggered by distance (rule 02). One
 * bright stroke marks the group chosen, or at rest the scene's own mark (rule 04).
 *
 * Paint order is worked out once from the rest pose: a solid under another,
 * or behind it, is painted first (rule 06).
 */
(() => {
  const {
    Cam, clamp, fit, proj, facing, rrect, prism, poly, hull, circ, ringAt,
    tween, tset, tval, tdone, disposer, mk, solid, put, pointer, register,
  } = HL;

  const STEP = 45, E = 1e-3;

  const caixa = (x0, y0, x1, y1, z0, z1, r = 1.6) => ({ t: "c", b: [x0, y0, x1, y1], z: [z0, z1], r });
  const cil = (cx, cy, R, z0, z1) => ({ t: "o", b: [cx - R, cy - R, cx + R, cy + R], c: [cx, cy], R, z: [z0, z1] });
  const guia = (x0, y0, x1, y1, z = 0, r = 4) => ({ t: "g", b: [x0, y0, x1, y1], z: [z, z], r });

  /** A tower of n floors: each floor a slab that overhangs and a recessed body; the top floors step back. */
  function torre(x0, y0, w, d, n, fh, z = 0, o = {}) {
    const ov = o.ov ?? 1.2, recuo = o.recuo ?? 0, sl = o.laje ?? 1;
    const out = [];
    for (let i = 0; i < n; i++) {
      const back = recuo && i >= n - recuo ? (i - (n - recuo) + 1) * 1.6 : 0;
      const a = x0 + back * 0.4, b = y0 + back * 0.4, c = x0 + w - back, e = y0 + d - back * 0.6;
      const zi = z + i * fh;
      out.push(caixa(a - ov, b - ov, c + ov, e + ov, zi, zi + sl, 1.4));
      out.push(caixa(a, b, c, e, zi + sl, zi + fh, 1.2));
    }
    return out;
  }

  /** Outer ring and crease ring of a part, at rest. */
  function aneis(p) {
    if (p.t === "o") {
      const n = Math.max(24, Math.round(p.R * 6));
      const sh = (ring) => ring.map((q) => ({ ...q, u: q.u + p.c[0], v: q.v + p.c[1] }));
      return [sh(circ(p.R, n)), sh(circ(Math.max(0.3, p.R - Math.min(1, p.R * 0.3)), n))];
    }
    const [x0, y0, x1, y1] = p.b;
    const w = x1 - x0, d = y1 - y0, r = Math.min(p.r, w / 2 - 0.05, d / 2 - 0.05);
    const b = Math.min(1, w / 4, d / 4);
    return [rrect(x0, y0, x1, y1, Math.max(0.2, r), 4), rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.2, r - b), 4)];
  }

  const cruza = (a, b) => a.b[0] < b.b[2] - E && b.b[0] < a.b[2] - E && a.b[1] < b.b[3] - E && b.b[1] < a.b[3] - E;

  /** Must a be painted before b? true, false, or null when the rest pose does not say. */
  function antes(a, b) {
    if (cruza(a, b)) {
      if (a.z[1] <= b.z[0] + E) return true;
      if (b.z[1] <= a.z[0] + E) return false;
    }
    if (b.b[0] >= a.b[2] - E || b.b[1] >= a.b[3] - E) return true;
    if (a.b[0] >= b.b[2] - E || a.b[1] >= b.b[3] - E) return false;
    return null;
  }

  /** Back to front: a topological order of the parts, ties broken by depth. */
  function ordem(parts) {
    const n = parts.length, deg = new Array(n).fill(0), out = parts.map(() => []);
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const r = antes(parts[i], parts[j]);
        if (r === true) { out[i].push(j); deg[j]++; }
        else if (r === false) { out[j].push(i); deg[i]++; }
      }
    const chave = (p) => (p.b[0] + p.b[2]) / 2 + (p.b[1] + p.b[3]) / 2 + p.z[0] * 0.01;
    const left = new Set(parts.map((_, i) => i)), res = [];
    while (left.size) {
      let pick = -1;
      for (const i of left) if (deg[i] === 0 && (pick < 0 || chave(parts[i]) < chave(parts[pick]))) pick = i;
      if (pick < 0) for (const i of left) if (pick < 0 || deg[i] < deg[pick]) pick = i; // a cycle: take the least blocked
      left.delete(pick);
      res.push(parts[pick]);
      for (const j of out[pick]) deg[j]--;
    }
    return res;
  }

  function dentro([x, y], pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  /**
   * def: { grupos: [{ nome, pecas, fixo? }], min, lift = 10, entra = 18, modo: "um" | "acima",
   *        marca (index among the built groups, default the last), az = 45, k = 0.5, caber: [w, h] }
   */
  function cena(def) {
    return function mount({ stage, svg, read }, value) {
      const bag = disposer();
      const L = def.lift ?? 10, ENT = def.entra ?? 18, modo = def.modo ?? "um";
      const vivos = def.grupos.filter((g) => !g.fixo);
      const G = vivos.length, MIN = def.min ?? 1;
      const grupos = def.grupos.map((g) => ({ ...g, k: g.fixo ? -1 : vivos.indexOf(g), lift: tween(0), off: tween(0), shown: true, partes: [] }));
      const parts = [];
      grupos.forEach((g) => g.pecas.forEach((p) => { const q = { ...p, g }; g.partes.push(q); parts.push(q); }));

      // the camera, scaled so the most extreme pose (lifted, entering) fills the frame
      const C = Cam(def.az ?? 45, def.k ?? 0.5, 1);
      const pts = [];
      parts.forEach((p) => {
        const extra = p.g.fixo ? 0 : Math.max(L, ENT) * (modo === "acima" ? 1 : 1);
        for (const x of [p.b[0], p.b[2]]) for (const y of [p.b[1], p.b[3]]) { pts.push([x, y, p.z[0]]); pts.push([x, y, p.z[1] + extra]); }
      });
      fit(C, pts, 0, 0);
      let P = proj(C), a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
      pts.forEach((q) => { const s = P(q[0], q[1], q[2]); a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]); });
      const [cw, ch] = def.caber ?? [364, 288];
      C.S = Math.min(cw / (b - a), ch / (d - c));
      fit(C, pts, 200, 160);
      P = proj(C);
      const front = facing(C);

      const root = mk("g", {}, svg);
      // guides first: they belong to the ground and every plate covers them
      parts.filter((p) => p.t === "g").forEach((p) => {
        const ring = rrect(p.b[0], p.b[1], p.b[2], p.b[3], p.r, 14);
        p.el = mk("path", { d: poly(ringAt(P, ring, p.z[0])), class: "nf dash" }, p.g.fixo ? root : root);
      });
      const solids = ordem(parts.filter((p) => p.t !== "g"));
      solids.forEach((p) => {
        [p.ring, p.inner] = aneis(p);
        p.el = solid(root);
        p.last = null;
      });

      // each built group's resting silhouette, for the hit test
      vivos.forEach((_, k) => {
        const g = grupos.find((x) => x.k === k);
        const s = [];
        g.partes.filter((p) => p.t !== "g").forEach((p) => p.ring.forEach((q) => { s.push(P(q.u, q.v, p.z[0])); s.push(P(q.u, q.v, p.z[1])); }));
        g.hull = hull(s);
        g.topo = g.partes.filter((p) => p.t !== "g").reduce((m, p) => (!m || p.z[1] > m.z[1] ? p : m), null);
      });

      let n = clamp(Math.round(value), MIN, G), act = -1;
      const byK = (k) => grupos.find((x) => x.k === k);
      const mostra = (g, on) => {
        g.shown = on;
        g.partes.forEach((p) => {
          const node = p.el.g ?? p.el;
          if (on) node.removeAttribute("display");
          else node.setAttribute("display", "none");
        });
      };
      grupos.forEach((g) => { if (g.k >= n) { mostra(g, false); g.off = tween(ENT); } });

      function draw(p, now) {
        const dz = p.g.fixo ? 0 : tval(p.g.lift, now) + tval(p.g.off, now);
        const key = Math.round(dz * 100);
        if (key === p.last) return;
        p.last = key;
        put(p.el, prism(P, front, p.ring, p.inner, p.z[0] + dz, p.z[1] + dz));
      }

      const loop = register(stage, (_dt, now) => {
        let moving = false;
        solids.forEach((p) => draw(p, now));
        grupos.forEach((g) => {
          if (g.fixo) return;
          const done = tdone(g.lift, now) && tdone(g.off, now);
          if (!done) moving = true;
          else if (g.k >= n && g.shown) mostra(g, false);
        });
        return moving;
      });
      bag.add(loop.unregister);

      const marcaK = () => (act >= 0 ? act : clamp(def.marca ?? n - 1, 0, n - 1));
      function mark() {
        const m = marcaK();
        grupos.forEach((g) => g.topo && g.topo.el.sil.classList.toggle("hi", g.k === m));
      }

      function hit(p) {
        let best = -1;
        for (let k = n - 1; k >= 0; k--) if (dentro(p, byK(k).hull)) { best = k; break; }
        return best;
      }

      function alvo(i, a) {
        if (a < 0) return 0;
        if (modo === "acima") return i > a ? L : 0;
        return i === a ? L : 0;
      }

      function setActive(a) {
        if (a === act) return;
        const now = performance.now(), from = a >= 0 ? a : act;
        act = a;
        for (let k = 0; k < G; k++) tset(byK(k).lift, alvo(k, a), now, Math.abs(k - from) * STEP);
        read.textContent = a < 0 ? "rest" : def.ler ? def.ler(a) : byK(a).nome;
        mark();
        loop.wake();
      }

      function setCount(v) {
        const m = clamp(Math.round(v), MIN, G);
        if (m === n) return;
        const now = performance.now(), was = n;
        n = m;
        if (act >= n) setActive(-1);
        for (let k = 0; k < G; k++) {
          const g = byK(k);
          if (k < n && k >= was) { mostra(g, true); g.partes.forEach((p) => (p.last = null)); tset(g.off, 0, now, (k - was) * STEP * 2); }
          else if (k >= n && k < was) tset(g.off, ENT, now, (was - 1 - k) * STEP * 2);
        }
        mark();
        loop.wake();
      }

      mark();
      solids.forEach((p) => draw(p, performance.now()));
      bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
      bag.add(() => svg.replaceChildren());
      return { set: setCount, destroy: bag.dispose };
    };
  }

  window.HLcena = { cena, caixa, cil, guia, torre };
})();
