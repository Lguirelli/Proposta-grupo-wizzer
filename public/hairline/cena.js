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
 *
 * Drawing hierarchy, so a figure reads at a glance (the construction style of
 * an architect's sheet): every piece has a level. 1 is structure (slabs,
 * plates, frames), drawn in the darkest, widest stroke; 2 is a part; 3 is a
 * detail (mullions, text lines, joints), the faintest. Lines (`linha`) are
 * strokes in space that belong to a group and move with it, for detail no
 * solid should carry. Behind everything run the construction lines: the
 * footprint's edges extended across the whole frame, and the axes and level of
 * the group marked, in the accent, which follow the pointer.
 */
(() => {
  const {
    Cam, clamp, fit, proj, facing, rrect, prism, poly, hull, circ, ringAt,
    tween, tset, tval, tdone, disposer, mk, solid, put, pointer, register,
  } = HL;

  const STEP = 45, E = 1e-3;

  const caixa = (x0, y0, x1, y1, z0, z1, r = 1.6, nv = 2) => ({ t: "c", b: [x0, y0, x1, y1], z: [z0, z1], r, nv });
  const cil = (cx, cy, R, z0, z1, nv = 2) => ({ t: "o", b: [cx - R, cy - R, cx + R, cy + R], c: [cx, cy], R, z: [z0, z1], nv });
  /** A stroke through points [x, y, z]. Its footprint is the points' box, kept a hair thick so paint order can place it. */
  const linha = (pts, nv = 3) => {
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), zs = pts.map((q) => q[2]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys);
    return { t: "l", pts, b: [x0, y0, Math.max(...xs, x0 + 0.04), Math.max(...ys, y0 + 0.04)], z: [Math.min(...zs), Math.max(...zs)], nv };
  };
  /**
   * A stroke on a moving part becomes relief: a thin solid along the same
   * segment, set just proud of the face it sits on (toward +x or +y, the faces
   * the camera sees) or on top of the surface. Detail stays, loose lines go.
   * Diagonals and polylines have no clean relief and are dropped.
   */
  function relevo(p) {
    if (p.pts.length !== 2) return null;
    const [[x0, y0, z0], [x1, y1, z1]] = p.pts, w = 0.22, h = 0.18;
    const dx = Math.abs(x1 - x0) > E, dy = Math.abs(y1 - y0) > E, dz = Math.abs(z1 - z0) > E;
    if (dx + dy + dz !== 1) return null;
    const ax = Math.min(x0, x1), bx = Math.max(x0, x1), ay = Math.min(y0, y1), by = Math.max(y0, y1), az = Math.min(z0, z1), bz = Math.max(z0, z1);
    if (dz) return null; // vertical posts crowd a drawing: leave them out
    if (dx) return caixa(ax, ay, bx, ay + w, az, az + h, 0.08, 3);
    return caixa(ax, ay, ax + w, by, az, az + h, 0.08, 3);
  }
  /** Re-level pieces: nivel(2, caixa(...), ...) */
  const nivel = (nv, ...ps) => ps.map((p) => ({ ...p, nv }));
  const guia = (x0, y0, x1, y1, z = 0, r = 4) => ({ t: "g", b: [x0, y0, x1, y1], z: [z, z], r });

  /**
   * A tower of n floors, each built of parts: a slab that overhangs (structure),
   * a recessed glazed body (part), mullions on the two faces the camera sees
   * (detail), and a plant room on the roof. The top floors step back.
   * o: { ov, recuo, laje, passo (mullion spacing), cobertura (roof plant, default true) }
   */
  function torre(x0, y0, w, d, n, fh, z = 0, o = {}) {
    // One body per volume, not a pile of floors: a base slab (structure), the
    // glazed body (part), floor lines on the two faces the camera sees
    // (detail), a roof slab. The top `recuo` floors step back as a second body.
    const ov = o.ov ?? 1.2, recuo = Math.min(o.recuo ?? 0, n - 1), sl = o.laje ?? 1;
    const out = [];
    const volume = (a, b, c, e, z0, nf) => {
      const z1 = z0 + nf * fh;
      out.push(caixa(a, b, c, e, z0, z1, 1.2, 2));
      for (let i = 2; i < nf; i += 2) {
        const zi = z0 + i * fh;
        out.push(linha([[c, b, zi], [c, e, zi]]), linha([[a, e, zi], [c, e, zi]]));
      }
      return z1;
    };
    out.push(caixa(x0 - ov, y0 - ov, x0 + w + ov, y0 + d + ov, z, z + sl, 1.4, 1));
    let zt = volume(x0, y0, x0 + w, y0 + d, z + sl, n - recuo);
    let topo = [x0, y0, x0 + w, y0 + d];
    if (recuo) {
      const a = x0 + w * 0.12, b = y0 + d * 0.12, c = x0 + w * 0.72, e = y0 + d * 0.78;
      out.push(caixa(x0 - ov * 0.4, y0 - ov * 0.4, x0 + w + ov * 0.4, y0 + d + ov * 0.4, zt, zt + sl * 0.6, 1.4, 1));
      zt = volume(a, b, c, e, zt + sl * 0.6, recuo);
      topo = [a, b, c, e];
    }
    if (o.cobertura !== false) {
      const [a, b, c, e] = topo;
      out.push(caixa(a - ov * 0.5, b - ov * 0.5, c + ov * 0.5, e + ov * 0.5, zt, zt + sl, 1.4, 1));
    }
    return out;
  }

  /** Mullions: vertical strokes on the faces at x = c and y = e, every `passo`, between z0 and z1. */
  function montantes(a, b, c, e, z0, z1, passo = 3.4) {
    const out = [];
    const nx = Math.max(1, Math.round((e - b) / passo)), ny = Math.max(1, Math.round((c - a) / passo));
    for (let k = 1; k < nx; k++) { const y = b + ((e - b) * k) / nx; out.push(linha([[c, y, z0], [c, y, z1]])); }
    for (let k = 1; k < ny; k++) { const x = a + ((c - a) * k) / ny; out.push(linha([[x, e, z0], [x, e, z1]])); }
    return out;
  }

  /** A tree: trunk and one canopy. */
  const arvore = (x, y, z = 0, h = 6) => [cil(x, y, 0.5, z, z + h * 0.5, 3), cil(x, y, h * 0.36, z + h * 0.5, z + h, 3)];

  /** A stand: a foot disc, a pole and a head plate. */
  const tripe = (x, y, z0, z1, r = 4) => [
    cil(x, y, r * 0.6, z0, z0 + 0.6, 1),
    cil(x, y, 0.45, z0 + 0.6, z1 - 0.6, 2),
    cil(x, y, 1.1, z1 - 0.6, z1, 1),
  ];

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
      // Strokes stay only where nothing moves: a group that lifts carries solids alone,
      // so the only lines left are the fixed ground's reference lines and the grid.
      grupos.forEach((g) => g.pecas.forEach((p) => {
        if (p.t === "l" && !g.fixo) { p = relevo(p); if (!p) return; }
        const q = { ...p, g }; g.partes.push(q); parts.push(q);
      }));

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
      const corpo = parts.filter((p) => p.t === "c" || p.t === "o");
      const bx = [Math.min(...corpo.map((p) => p.b[0])), Math.min(...corpo.map((p) => p.b[1])), Math.max(...corpo.map((p) => p.b[2])), Math.max(...corpo.map((p) => p.b[3]))];

      // The page's grid. One isometric lattice runs under the whole page (a CSS
      // background drawn from the document's top-left corner: nodes every 12 px
      // across and 6 px down, lines at the drawings' own angle). Each figure is
      // scaled so its footprint spans a whole number of the page's cells, and
      // shifted so the corner of that footprint lands on one of the page's nodes:
      // every drawing rests on the same grid.
      const CEL = 12; // px along x between neighbouring nodes on one line
      const cz = Math.cos(C.az), sz = Math.sin(C.az);
      const r = Math.max(0.1, (stage.offsetWidth || 400) / 400); // px per viewBox unit
      const GRADE = CEL / (cz * r);
      const W = bx[2] - bx[0];
      const nC = Math.max(1, Math.floor((W * C.S) / GRADE));
      C.S = (GRADE * nC) / W;
      fit(C, pts, 200, 160);
      P = proj(C);
      const ex = [GRADE * cz, GRADE * sz * C.k], ey = [-GRADE * sz, GRADE * cz * C.k];
      const canto = P(bx[0], bx[1], 0);
      const desloc = [0, 0];
      const front = facing(C);

      const root = mk("g", {}, svg);
      /** Page position of the stage, from layout alone (transforms ignored). */
      const pagina = () => {
        let x = 0, y = 0;
        for (let el = stage; el; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
        return [x, y];
      };
      function alinha() {
        const [px, py] = pagina();
        // the page origin in viewBox units, then the nearest node to the corner
        const ax0 = -px / r, ay0 = -py / r, dx = canto[0] - ax0, dy = canto[1] - ay0;
        const det = ex[0] * ey[1] - ex[1] * ey[0];
        const i = Math.round((dx * ey[1] - dy * ey[0]) / det), j = Math.round((ex[0] * dy - ex[1] * dx) / det);
        desloc[0] = ax0 + i * ex[0] + j * ey[0] - canto[0];
        desloc[1] = ay0 + i * ex[1] + j * ey[1] - canto[1];
        root.setAttribute("transform", `translate(${desloc[0].toFixed(3)} ${desloc[1].toFixed(3)})`);
      }
      alinha();
      const ro = "ResizeObserver" in window ? new ResizeObserver(() => alinha()) : null;
      ro?.observe(document.body);
      document.fonts?.ready.then(alinha);
      bag.add(() => ro?.disconnect());
      // construction lines first, then guides: they belong to the ground and every plate covers them
      const span = Math.max(bx[2] - bx[0], bx[3] - bx[1]) * 4;
      const reta = (x0, y0, z0, x1, y1, z1) => HL.open([P(x0, y0, z0), P(x1, y1, z1)]);
      const cons = mk("g", { class: "cons" }, root);
      if (def.eixos === true) {
        for (const x of [bx[0], bx[2]]) mk("path", { d: reta(x, bx[1] - span, 0, x, bx[3] + span, 0), class: "nf eixo" }, cons);
        for (const y of [bx[1], bx[3]]) mk("path", { d: reta(bx[0] - span, y, 0, bx[2] + span, y, 0), class: "nf eixo" }, cons);
      }
      const ax = def.eixos !== true ? null : [mk("path", { class: "nf eixo ac" }, cons), mk("path", { class: "nf eixo ac" }, cons), mk("path", { class: "nf eixo ac nivel" }, cons)];
      parts.filter((p) => p.t === "g").forEach((p) => {
        const ring = rrect(p.b[0], p.b[1], p.b[2], p.b[3], p.r, 14);
        p.el = mk("path", { d: poly(ringAt(P, ring, p.z[0])), class: "nf dash" }, p.g.fixo ? root : root);
      });
      const solids = ordem(parts.filter((p) => p.t !== "g"));
      solids.forEach((p) => {
        if (p.t === "l") {
          p.el = mk("path", { class: "nf ln nv" + (p.nv ?? 3) }, root);
        } else {
          [p.ring, p.inner] = aneis(p);
          p.el = solid(root);
          p.el.g.setAttribute("class", "nv" + (p.nv ?? 2));
        }
        p.last = null;
      });

      // each built group's resting silhouette, for the hit test
      vivos.forEach((_, k) => {
        const g = grupos.find((x) => x.k === k);
        const s = [];
        g.partes.filter((p) => p.t === "c" || p.t === "o").forEach((p) => p.ring.forEach((q) => { s.push(P(q.u, q.v, p.z[0])); s.push(P(q.u, q.v, p.z[1])); }));
        g.hull = hull(s);
        const sol = g.partes.filter((p) => p.t === "c" || p.t === "o");
        g.caixa = [Math.min(...sol.map((p) => p.b[0])), Math.min(...sol.map((p) => p.b[1])), Math.max(...sol.map((p) => p.b[2])), Math.max(...sol.map((p) => p.b[3])), Math.max(...sol.map((p) => p.z[1]))];
        g.topo = sol.reduce((m, p) => (!m || p.z[1] > m.z[1] ? p : m), null);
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
        if (p.t === "l") p.el.setAttribute("d", HL.open(p.pts.map((q) => P(q[0], q[1], q[2] + dz))));
        else put(p.el, prism(P, front, p.ring, p.inner, p.z[0] + dz, p.z[1] + dz));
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
        // the marked group's axes on the ground, and its level across the frame
        const g = byK(m);
        if (ax && g && g.caixa) {
          const [x0, y0, x1, y1, zt] = g.caixa, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          ax[0].setAttribute("d", reta(cx, bx[1] - span, 0, cx, bx[3] + span, 0));
          ax[1].setAttribute("d", reta(bx[0] - span, cy, 0, bx[2] + span, cy, 0));
          const t = P(x1, y1, zt + (act >= 0 && modo === "um" ? L : 0));
          ax[2].setAttribute("d", `M-400 ${t[1].toFixed(1)}H800`);
        }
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
      bag.add(pointer(stage, { move: (p) => setActive(hit([p[0] - desloc[0], p[1] - desloc[1]])), leave: () => setActive(-1) }));
      bag.add(() => svg.replaceChildren());
      return { set: setCount, destroy: bag.dispose };
    };
  }

  window.HLcena = { cena, caixa, cil, guia, torre, linha, nivel, montantes, arvore, tripe };
})();
