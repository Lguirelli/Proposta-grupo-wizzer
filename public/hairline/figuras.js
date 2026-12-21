/**
 * The proposal's figures, one per chapter or item, each a scene on cena.js.
 * World units are arbitrary; every scene is scaled to fill its 400 x 320 frame.
 * No words inside any drawing: names go to the read-out (rule 10).
 *
 * Every object is assembled from its parts, the way it would be built:
 * structure first (level 1, the darkest stroke), then the parts (2), then the
 * details (3, the faintest). Nothing is one big block.
 */
(() => {
  const { cena, caixa, cil, guia, torre, linha, nivel, montantes, arvore, tripe } = HLcena;
  const fig = (name, means, range, tour, def) => hairline({ name, means, rules: [1, 2, 4, 6, 9], range, tour, mount: cena(def) });
  const T = [[150, 190], [220, 150], [270, 200], null];
  const seq = (n) => Array.from({ length: n }, (_, i) => i);
  /** Horizontal strokes on a face at y = yf, from x0 to x1, between z0 and z1. */
  const faixasY = (x0, x1, yf, z0, z1, n) => seq(n).map((k) => { const z = z0 + ((z1 - z0) * (k + 1)) / (n + 1); return linha([[x0, yf, z], [x1, yf, z]]); });
  /** Strokes lying on a top surface at height z: rows along x. */
  const linhasTopo = (x0, y0, x1, y1, z, n, curta = -1) => seq(n).map((k) => { const y = y0 + ((y1 - y0) * (k + 0.5)) / n; return linha([[x0, y, z], [k === curta ? x0 + (x1 - x0) * 0.55 : x1, y, z]]); });

  /* Abertura: a block of six towers on one lot, with its trees and lot lines. */
  const quadraDef = {
    lift: 9,
    entra: 22,
    min: 3,
    marca: 2,
    ler: (k) => "torre " + (k + 1),
    grupos: [
      {
        fixo: true,
        pecas: [
          guia(-16, -16, 80, 64, 0, 8),
          caixa(-8, -8, 72, 56, 0, 2.4, 3, 1),
          linha([[-8, 21, 2.4], [72, 21, 2.4]]),
          linha([[40, -8, 2.4], [40, 56, 2.4]]),
          ...[4, 16, 27].flatMap((y) => arvore(68, y, 2.4, 6)),
          ...[8, 22, 36].flatMap((x) => arvore(x, 51, 2.4, 6)),
        ],
      },
      { nome: "A", pecas: torre(0, 0, 15, 14, 9, 5, 2.4, { recuo: 2 }) },
      { nome: "B", pecas: torre(24, -2, 12, 12, 6, 5, 2.4) },
      { nome: "C", pecas: torre(44, 2, 14, 15, 12, 5, 2.4, { recuo: 3 }) },
      { nome: "D", pecas: torre(4, 28, 14, 12, 4, 5, 2.4) },
      { nome: "E", pecas: torre(26, 24, 16, 14, 7, 5, 2.4, { recuo: 1 }) },
      { nome: "F", pecas: torre(52, 34, 11, 11, 3, 5, 2.4) },
    ],
  };
  fig("quadra", "A block of towers on one lot: point at a tower and it lifts out of the block.", [3, 5, 6], T, quadraDef);

  /* Vídeos e fotos: a studio of wall panels, a model on its plinth, a softbox and a camera on tripods. */
  fig("estudio", "A studio set: a model on a plinth, a light and a camera aimed at it. Point at a piece to lift it.", [1, 2, 3], T, {
    lift: 8,
    min: 1,
    ler: (k) => ["maquete", "luz", "câmera"][k],
    grupos: [
      {
        fixo: true,
        pecas: [
          caixa(-34, -30, 40, 34, 0, 1.2, 3, 1),
          ...seq(4).map((k) => caixa(-34 + k * 18.5, -30, -34 + k * 18.5 + 18.1, -28.4, 1.2, 46, 0.4, 2)),
          ...seq(3).map((k) => caixa(-34, -28.4 + k * 16.2, -32.4, -28.4 + k * 16.2 + 15.8, 1.2, 46, 0.4, 2)),
          ...[-16, 2, 20].map((x) => linha([[x, -26, 1.2], [x, 32, 1.2]])),
          ...[-12, 6, 22].map((y) => linha([[-30, y, 1.2], [38, y, 1.2]])),
        ],
      },
      {
        nome: "maquete",
        pecas: [caixa(-12, -22, 6, -8, 1.2, 11, 1.2, 2), caixa(-13, -23, 7, -7, 11, 12, 1.4, 1), ...torre(-8, -19, 10, 8, 4, 4.4, 12, { ov: 0.8, passo: 2.6 })],
      },
      {
        nome: "luz",
        pecas: [
          ...tripe(-22, 10, 1.2, 22, 5),
          cil(-22, 10, 0.6, 22, 29, 2),
          caixa(-28, 4, -16, 12, 29, 30.2, 0.8, 1),
          caixa(-27.4, 4.6, -16.6, 11.4, 30.2, 39, 1.2, 2),
          caixa(-28, 4, -16, 12, 39, 40.2, 0.8, 1),
          linha([[-16.6, 6, 31.5], [-16.6, 10, 31.5], [-16.6, 10, 37.5], [-16.6, 6, 37.5], [-16.6, 6, 31.5]]),
        ],
      },
      {
        nome: "câmera",
        pecas: [
          ...tripe(28, 24, 1.2, 19, 5),
          caixa(23, 20, 33, 30, 19, 20.4, 1, 1),
          caixa(23.4, 20.4, 32.6, 29.6, 20.4, 27, 1.4, 2),
          caixa(25, 14, 31, 20, 21, 27, 2.4, 2),
          caixa(25.6, 12.6, 30.4, 14, 21.6, 26.4, 2, 1),
          caixa(26, 26, 30, 29, 27, 29.2, 0.8, 3),
          linha([[32.6, 22, 23], [32.6, 28, 23]]),
          linha([[32.6, 22, 25], [32.6, 26, 25]]),
        ],
      },
    ],
  });

  /* Artes e design: a stack of artboards pulled apart, each with its column grid and layout. */
  const prancha = (i) => {
    const z = i * 9, x = i * 3, y = -i * 2, t = z + 1.2;
    const p = [caixa(x, y, x + 50, y + 36, z, t, 2, 1)];
    // the column grid, under the layout
    for (const gx of [4, 17.3, 30.6, 46]) p.push(linha([[x + gx, y + 3, t], [x + gx, y + 33, t]]));
    const bloco = (a, b, c, d, h = 0.8) => caixa(x + a, y + b, x + c, y + d, t, t + h, 0.6, 2);
    const texto = (a, b, c, n) => linhasTopo(x + a, y + b, x + c, y + b + n * 2.4, t, n, n - 1);
    if (i === 0) p.push(bloco(4, 4, 30.6, 24), ...texto(33, 4, 46, 4), bloco(4, 28, 46, 32, 0.5));
    if (i === 1) p.push(bloco(4, 4, 46, 18), ...texto(4, 21, 30.6, 3), bloco(33, 22, 46, 32));
    if (i === 2) p.push(bloco(4, 4, 17.3, 32), bloco(19, 4, 46, 18), ...texto(19, 21, 46, 4));
    if (i === 3) p.push(bloco(4, 4, 46, 8, 0.5), cil(x + 25, y + 21, 8, t, t + 0.8, 2), cil(x + 25, y + 21, 3, t + 0.8, t + 1.4, 3));
    if (i === 4) p.push(bloco(4, 4, 46, 26, 1), ...texto(4, 28, 30.6, 2));
    return p;
  };
  fig("pranchas", "A stack of artboards, each a different layout: point at one and the boards above it lift away.", [3, 4, 5], T, {
    modo: "acima",
    lift: 14,
    min: 3,
    ler: (k) => "peça " + (k + 1),
    grupos: seq(5).map((i) => ({ nome: "peça " + (i + 1), pecas: prancha(i) })),
  });

  /* Planejamento: a planning board, four weeks of day tiles; planned days carry stacked tokens. */
  const plano = [[1, 0, 3, 0, 1, 0, 0], [0, 2, 0, 1, 0, 3, 0], [2, 0, 1, 0, 0, 1, 0], [0, 1, 0, 3, 1, 0, 0]];
  fig("calendario", "A planning board of four weeks: planned days carry stacked tokens. Point at a week and it lifts.", [2, 3, 4], T, {
    lift: 7,
    min: 2,
    marca: 1,
    ler: (k) => "semana " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-4, -12, 74, 44, 0, 2.2, 3, 1), ...seq(7).map((d) => caixa(d * 10 + 1, -9, d * 10 + 7, -6, 2.2, 3, 0.6, 3))] },
      ...plano.map((row, w) => ({
        nome: "semana " + (w + 1),
        pecas: row.flatMap((h, d) => {
          const x = d * 10, y = w * 10;
          const p = [caixa(x, y, x + 8, y + 8, 2.2, 3.4, 1.2, 2)];
          for (let k = 0; k < h; k++) p.push(caixa(x + 1.4, y + 1.4, x + 6.6, y + 6.6, 3.4 + k * 2.6, 5.4 + k * 2.6, 1, k === h - 1 ? 1 : 2));
          if (!h) p.push(linha([[x + 2, y + 4, 3.4], [x + 6, y + 4, 3.4]]));
          return p;
        }),
      })),
    ],
  });

  /* Apoio comercial: a sales table holding a scale model, its lot and trees, and a stand of brochures. */
  fig("maquete", "A sales table holding a scale model: point at a building of the model to lift it.", [1, 2, 3], T, {
    lift: 9,
    min: 1,
    marca: 1,
    ler: (k) => "bloco " + (k + 1),
    grupos: [
      {
        fixo: true,
        pecas: [
          ...[[-26, -16], [26, -16], [-26, 16], [26, 16]].map(([x, y]) => cil(x, y, 1.4, 0, 22, 2)),
          caixa(-29, -19, 29, 19, 22, 24, 1.6, 2),
          caixa(-30, -20, 30, 20, 24, 26, 2.4, 1),
          caixa(-22, -14, 22, 14, 26, 27.4, 2, 2),
          linha([[-22, 5, 27.4], [22, 5, 27.4]]),
          ...arvore(-19, 9, 27.4, 4),
          ...arvore(-10, 10, 27.4, 4),
          ...arvore(17, 10, 27.4, 4),
          cil(-6, 31, 1, 0, 14, 2),
          caixa(-12, 26, 0, 36, 14, 15.4, 1.4, 1),
          ...seq(3).map((k) => caixa(-11 + k * 3.8, 34.6, -8 + k * 3.8, 36, 15.4, 24, 0.4, 3)),
        ],
      },
      { nome: "bloco 1", pecas: torre(-18, -10, 10, 9, 5, 3.6, 27.4, { ov: 0.7, laje: 0.7, passo: 2.4 }) },
      { nome: "bloco 2", pecas: torre(-3, -11, 9, 9, 8, 3.6, 27.4, { ov: 0.7, laje: 0.7, recuo: 2, passo: 2.4 }) },
      { nome: "bloco 3", pecas: torre(10, -10, 9, 13, 3, 3.6, 27.4, { ov: 0.7, laje: 0.7, passo: 2.4 }) },
    ],
  });

  /* Relatórios: six months of results, each a column of stacked segments before a scale wall. */
  const alturas = [3, 4, 4, 6, 7, 9];
  fig("barras", "Six months of results stood up as columns of segments: point at a month to lift it.", [3, 5, 6], T, {
    lift: 6,
    min: 3,
    ler: (k) => "mês " + (k + 1),
    grupos: [
      {
        fixo: true,
        pecas: [
          guia(-10, -10, 80, 26, 0, 6),
          caixa(-4, -4, 74, 20, 0, 2, 3, 1),
          caixa(-4, -4, 74, -2.6, 2, 32, 0.4, 2),
          ...faixasY(-3, 73, -2.6, 2, 32, 4),
          ...seq(6).map((i) => linha([[i * 12 + 4, 15.5, 2], [i * 12 + 4, 18.5, 2]])),
        ],
      },
      ...alturas.map((h, i) => ({
        nome: "mês " + (i + 1),
        pecas: seq(h).map((k) => caixa(i * 12, 2, i * 12 + 8, 14, 2 + k * 3, 4.6 + k * 3, 1, k === h - 1 ? 1 : 2)),
      })),
    ],
  });

  /* Melhorias com IA: a three by three grid of modules, each a body under a cap, some fitted with a control. */
  const mod = [[8, 0], [12, 1], [9, 0], [14, 0], [10, 1], [7, 0], [11, 0], [9, 1], [13, 0]];
  fig("modulos", "A grid of modules, some fitted with a control: point at one and it lifts out of the grid.", [5, 7, 9], T, {
    lift: 9,
    min: 5,
    marca: 4,
    ler: (k) => "módulo " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-4, -4, 48, 48, 0, 2, 3, 1), ...[14, 30].flatMap((v) => [linha([[v, -2, 2], [v, 46, 2]]), linha([[-2, v, 2], [46, v, 2]])])] },
      ...mod.map(([h, btn], i) => {
        const x = (i % 3) * 16, y = Math.floor(i / 3) * 16;
        const p = [caixa(x + 0.6, y + 0.6, x + 11.4, y + 11.4, 2, h, 1.6, 2), caixa(x, y, x + 12, y + 12, h, h + 1.4, 2, 1)];
        p.push(...seq(3).map((k) => linha([[x + 11.4, y + 3 + k * 3, h - 3.5], [x + 11.4, y + 3 + k * 3, h - 1]])));
        if (btn) p.push(cil(x + 6, y + 6, 3, h + 1.4, h + 2.6, 2), cil(x + 6, y + 6, 1.4, h + 2.6, h + 3.2, 3));
        return { nome: "m" + i, pecas: p };
      }),
    ],
  });

  /* Atendimento: a desk with a laptop and chair, the building under construction with its crane, and a camera on site. */
  fig("atendimento", "Remote and on site: a desk with a laptop, the building, and a camera at work there. Point at one to lift it.", [1, 2, 3], T, {
    lift: 8,
    min: 1,
    marca: 0,
    ler: (k) => ["remoto", "obra", "captação"][k],
    grupos: [
      { fixo: true, pecas: [guia(-6, 12, 70, 20, 0, 4), guia(-34, -26, 86, 50, 0, 8)] },
      {
        nome: "remoto",
        pecas: [
          ...[[-30, -12], [-4, -12], [-30, 12], [-4, 12]].map(([x, y]) => cil(x, y, 1.1, 0, 18, 2)),
          caixa(-34, -16, 0, 16, 18, 20, 1.8, 1),
          caixa(-26, -8, -8, 6, 20, 21, 1.2, 2),
          ...linhasTopo(-24, -6, -10, 2, 21, 3),
          caixa(-26, -9.4, -8, -8, 21, 32, 0.6, 1),
          ...faixasY(-24, -12, -8, 22, 31, 4),
          cil(-17, 24, 1.8, 0, 0.8, 3),
          cil(-17, 24, 0.6, 0.8, 9, 3),
          caixa(-22, 19, -12, 29, 9, 10.6, 1.4, 2),
          caixa(-22, 28.6, -12, 30, 10.6, 19, 0.6, 2),
        ],
      },
      {
        nome: "obra",
        pecas: [
          ...torre(42, -16, 15, 13, 6, 4.4, 0, { recuo: 1 }),
          caixa(64, -22, 67, -19, 0, 2, 0.6, 1),
          caixa(64.6, -21.4, 66.4, -19.6, 2, 44, 0.3, 2),
          ...seq(10).map((k) => linha([[66.4, -21.4 + (k % 2) * 1.8, 2 + k * 4.2], [66.4, -21.4 + ((k + 1) % 2) * 1.8, 2 + (k + 1) * 4.2]])),
          caixa(38, -22, 78, -19, 44, 45.4, 0.4, 1),
          caixa(72, -23, 78, -18, 45.4, 48, 0.6, 2),
          linha([[48, -20.5, 44], [48, -20.5, 34]], 1),
          caixa(46.8, -21.6, 49.2, -19.4, 32.4, 34, 0.4, 2),
        ],
      },
      { nome: "captação", pecas: [...tripe(60, 30, 0, 17, 4), caixa(56, 26, 64, 34, 17, 18, 0.8, 1), caixa(56.4, 26.4, 63.6, 33.6, 18, 23, 1.2, 2), caixa(57.5, 21, 62.5, 26, 18.6, 22.6, 2, 2), caixa(58, 20, 62, 21, 19, 22.2, 1.4, 1)] },
    ],
  });

  /* Vídeos e animações 3D: a massing model on a graduated turntable, with the camera's orbit. */
  fig("giratorio", "A massing model on a turntable, its camera orbit drawn round it. Point at a volume to lift it.", [1, 2, 3], T, {
    lift: 10,
    min: 1,
    marca: 1,
    ler: (k) => "volume " + (k + 1),
    grupos: [
      {
        fixo: true,
        pecas: [
          guia(-40, -40, 40, 40, 0, 40),
          cil(0, 0, 30, 0, 3, 1),
          cil(0, 0, 27, 3, 5, 2),
          ...seq(16).map((k) => { const a = (k / 16) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return linha([[c * 28, s * 28, 5], [c * (k % 4 ? 26 : 24), s * (k % 4 ? 26 : 24), 5]]); }),
          ...tripe(33, 33, 0, 10, 3.4),
          caixa(30, 30, 36, 36, 10, 14, 1, 2),
        ],
      },
      { nome: "v1", pecas: torre(-16, -14, 14, 14, 4, 4.6, 5, { ov: 0.6, laje: 0.6, cobertura: false }) },
      { nome: "v2", pecas: torre(2, -14, 12, 12, 7, 4.6, 5, { ov: 0.6, laje: 0.6, recuo: 2 }) },
      { nome: "v3", pecas: [caixa(-12, 4, 13, 14, 5, 6, 1, 1), caixa(-11.4, 4.6, 12.4, 13.4, 6, 12, 1, 2), ...montantes(-11.4, 4.6, 12.4, 13.4, 6, 12, 3), caixa(-12, 4, 13, 14, 12, 13, 1, 1)] },
    ],
  });

  /* Apresentações interativas: a tablet whose interface cards stand off the screen, each with its own content. */
  fig("tela", "A tablet whose interface cards stand off the screen: point at a card and it lifts further.", [2, 4, 5], T, {
    lift: 7,
    min: 2,
    marca: 0,
    ler: (k) => "card " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-32, -22, 32, 22, 0, 2.4, 4, 1), caixa(-30.4, -20.4, 30.4, 20.4, 2.4, 3, 3, 2), caixa(-29, -19, 29, 19, 3, 3.6, 2, 3), cil(30.8, 0, 0.6, 2.4, 2.8, 3)] },
      { nome: "c1", pecas: [caixa(-25, -15, -3, 3, 3.6, 5, 1.6, 1), caixa(-23, -13, -5, -3, 5, 5.6, 0.8, 2), ...linhasTopo(-23, -1, -9, 2.4, 5, 2, 1)] },
      { nome: "c2", pecas: [caixa(1, -15, 25, -8, 3.6, 4.8, 1.4, 1), cil(4.6, -11.5, 1.6, 4.8, 5.4, 2), ...linhasTopo(8, -13.6, 23, -9.4, 4.8, 2, 1)] },
      { nome: "c3", pecas: [caixa(1, -5, 25, 3, 3.6, 4.8, 1.4, 1), ...seq(5).map((k) => caixa(3 + k * 4.4, -3, 6 + k * 4.4, 1, 4.8, 5.4 + [1, 2.2, 1.6, 3, 2.4][k], 0.4, 2))] },
      { nome: "c4", pecas: [caixa(-25, 7, 5, 15, 3.6, 4.8, 1.4, 1), ...linhasTopo(-22, 8.6, 2, 13.4, 4.8, 3, 2)] },
      { nome: "c5", pecas: [cil(17, 11, 4.4, 3.6, 5, 1), cil(17, 11, 3, 5, 6.2, 2), cil(17, 11, 1.2, 6.2, 6.8, 3)] },
    ],
  });

  /* Ferramentas com IA: a segmented core with tool modules docked round it, each joined by its line. */
  const roda = seq(6).map((i) => {
    const a = (i / 6) * Math.PI * 2 + 0.3, x = Math.cos(a) * 21, y = Math.sin(a) * 21, h = 2 + [10, 7, 12, 8, 11, 6][i];
    return {
      nome: "f" + i,
      pecas: [caixa(x - 4.4, y - 4.4, x + 4.4, y + 4.4, 2, h, 1.6, 2), caixa(x - 5, y - 5, x + 5, y + 5, h, h + 1.2, 2, 1), cil(x, y, 1.6, h + 1.2, h + 2, 3)],
    };
  });
  fig("nucleo", "A core with tool modules docked round it: point at a module and it lifts from its dock.", [3, 5, 6], T, {
    lift: 9,
    min: 3,
    ler: (k) => "ferramenta " + (k + 1),
    grupos: [
      {
        fixo: true,
        pecas: [
          cil(0, 0, 32, 0, 2, 1),
          ...seq(6).map((i) => { const a = (i / 6) * Math.PI * 2 + 0.3; return linha([[Math.cos(a) * 8, Math.sin(a) * 8, 2], [Math.cos(a) * 15, Math.sin(a) * 15, 2]]); }),
          cil(0, 0, 8, 2, 4, 1),
          ...seq(4).map((k) => cil(0, 0, 6.4, 4 + k * 4.4, 8 + k * 4.4, 2)),
          cil(0, 0, 7.4, 21.6, 23, 1),
          cil(0, 0, 3.6, 23, 25, 3),
        ],
      },
      ...roda,
    ],
  });

  /* Automação de processos: a conveyor of slats between rails, under a scanning gantry, carrying taped boxes. */
  fig("esteira", "A conveyor carrying boxes under a station: point at a box and it lifts off the belt.", [3, 5, 6], T, {
    lift: 8,
    min: 3,
    ler: (k) => "etapa " + (k + 1),
    grupos: [
      {
        fixo: true,
        pecas: [
          ...[[-38, -5], [38, -5], [-38, 5], [38, 5]].map(([x, y]) => cil(x, y, 1.1, 0, 10, 2)),
          caixa(-42, -7, 42, -5.6, 10, 13.4, 0.5, 1),
          caixa(-42, 5.6, 42, 7, 10, 13.4, 0.5, 1),
          ...seq(21).map((k) => caixa(-41.6 + k * 4, -5.6, -38.4 + k * 4, 5.6, 11.6, 13, 0.4, 3)),
          caixa(4, -14, 7, -11, 0, 34, 0.6, 2),
          caixa(4, 11, 7, 14, 0, 34, 0.6, 2),
          caixa(3, -15, 8, 15, 34, 36, 0.8, 1),
          caixa(3.6, -6, 7.4, 6, 30.6, 34, 1, 2),
          linha([[5.5, 0, 30.6], [5.5, 0, 22]], 3),
        ],
      },
      ...seq(6).map((i) => {
        const x = -38 + i * 13, h = 13 + [7, 6, 8, 6, 7, 5][i];
        return { nome: "b" + i, pecas: [caixa(x, -4, x + 8, 4, 13, h, 1, 2), caixa(x - 0.3, -4.3, x + 8.3, 4.3, h, h + 0.8, 1, 1), linha([[x + 4, -4.3, h + 0.8], [x + 4, 4.3, h + 0.8]])] };
      }),
    ],
  });

  /* Materiais de lançamento: a sales stand set up piece by piece on its tiled floor. */
  fig("estande", "A launch stand set up piece by piece: wall, counter, totem and flag. Point at a piece to lift it.", [2, 3, 4], T, {
    lift: 8,
    min: 2,
    marca: 1,
    ler: (k) => ["painel", "balcão", "totem", "bandeira"][k],
    grupos: [
      {
        fixo: true,
        pecas: [guia(-38, -32, 38, 32, 0, 6), caixa(-32, -26, 32, 26, 0, 2, 2, 1), ...[-16, 0, 16].map((x) => linha([[x, -26, 2], [x, 26, 2]])), ...[-8, 10].map((y) => linha([[-32, y, 2], [32, y, 2]]))],
      },
      {
        nome: "painel",
        pecas: [...seq(4).map((k) => caixa(-30 + k * 14, -24, -30 + k * 14 + 13.6, -21.6, 2, 37, 0.4, 2)), caixa(-30.6, -24.6, 26.6, -21, 37, 39, 0.6, 1), caixa(-24, -21.6, -6, -21, 14, 30, 0.3, 3), ...faixasY(-2, 20, -21.6, 18, 30, 3)],
      },
      {
        nome: "balcão",
        pecas: [caixa(-13, -3, 13, 5, 2, 3, 0.8, 1), caixa(-13, -3, 13, 5, 3, 13.4, 1.2, 2), ...faixasY(-11, 11, 5, 5, 11, 2), caixa(-15, -5, 15, 7, 13.4, 15, 1.6, 1)],
      },
      { nome: "totem", pecas: [caixa(17.4, 7.4, 25.6, 13.6, 2, 3.2, 0.8, 1), caixa(18, 8, 25, 13, 3.2, 34, 1.2, 2), caixa(19, 13, 24, 13.6, 20, 31, 0.3, 3), ...faixasY(20, 23, 13.6, 8, 16, 3)] },
      {
        nome: "bandeira",
        pecas: [cil(-26, 16, 3, 2, 3.2, 1), cil(-26, 16, 0.8, 3.2, 42, 1), caixa(-25.2, 15.6, -12, 16.4, 28, 41, 0.3, 2), linha([[-24, 16.4, 31], [-14, 16.4, 31]]), linha([[-24, 16.4, 34], [-17, 16.4, 34]])],
      },
    ],
  });

  /* Condições: a stack of documents, each with its clauses and a signature line, and a pen in three parts. */
  const folha = (i) => {
    const z = 0.1 + i * 4, x = i * 2.4, y = i * 1.6, t = z + 0.8;
    const p = [caixa(x, y, x + 34, y + 44, z, t, 1.2, 1)];
    p.push(caixa(x + 4, y + 4, x + 22, y + 7, t, t + 0.4, 0.5, 2));
    for (let l = 0; l < 6; l++) p.push(linha([[x + 4, y + 12 + l * 4, t], [x + (l % 3 === 2 ? 20 : 30), y + 12 + l * 4, t]]));
    p.push(linha([[x + 18, y + 39, t], [x + 30, y + 39, t]], 2));
    return p;
  };
  fig("documentos", "A stack of documents, each with its clauses: point at one and the sheets above it lift away.", [3, 4, 5], T, {
    modo: "acima",
    lift: 10,
    min: 3,
    ler: (k) => "folha " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-5, -5, 52, 54, 0, 0.1, 3, 3), caixa(42, 6, 45.5, 30, 0.1, 3.5, 1.7, 1), caixa(42.3, 30, 45.2, 38, 0.1, 3.2, 1.4, 2), caixa(42.6, 38, 44.9, 42, 0.1, 2.6, 1.1, 2), caixa(43.2, 8, 44.3, 20, 3.5, 4.3, 0.5, 3)] },
      ...seq(5).map((i) => ({ nome: "folha " + (i + 1), pecas: folha(i) })),
    ],
  });

  /* Campanhas: a tower on its podium inside a lot. More demand sets more floors on it; the floors above the one you point at lift apart. */
  const W = 34, D = 28, FH = 9;
  const pav = (i) => {
    const dx = Math.round(1.6 * Math.sin(i * 0.8) * 10) / 10, dy = Math.round(1.2 * Math.cos(i * 0.6) * 10) / 10;
    const back = i >= 7 ? (i - 6) * 2.5 : 0;
    const a = dx, b = dy, c = W + dx - back, e = D + dy - back * 0.7, z = 4 + i * FH;
    return [
      caixa(a - 2, b - 2, c + 2, e + 2, z, z + 1.4, 2, 1),
      caixa(a, b, c, e, z + 1.4, z + FH, 1.6, 2),
      ...montantes(a, b, c, e, z + 1.4, z + FH, 3.6),
      linha([[c + 2, b - 2, z + 1.4 + 2.4], [c + 2, e + 2, z + 1.4 + 2.4], [a - 2, e + 2, z + 1.4 + 2.4]], 2),
    ];
  };
  hairline({
    name: "pavimentos",
    means: "A tower on its lot: more demand sets more floors on it, and the floors above the one you point at lift apart.",
    rules: [1, 2, 4, 6, 9],
    range: [4, 7, 10],
    tour: [[200, 222], [198, 160], [202, 110], null],
    mount: cena({
      modo: "acima",
      lift: 10,
      entra: 16,
      min: 4,
      ler: (k) => "pav " + String(k + 1).padStart(2, "0"),
      caber: [330, 300],
      grupos: [
        {
          fixo: true,
          pecas: [
            guia(-18, -18, W + 18, D + 18, 0, 6),
            caixa(-8, -8, W + 8, D + 8, 0, 3, 3, 1),
            caixa(-7, -7, W + 7, D + 7, 3, 4, 2.4, 2),
            ...faixasY(-6, W + 6, D + 8, 0.6, 2.4, 1),
            ...[[-13, 8], [-13, 20], [W + 13, 4], [W + 13, 16]].flatMap(([x, y]) => arvore(x, y, 0, 7)),
          ],
        },
        ...seq(10).map((i) => ({ nome: "pav " + (i + 1), pecas: pav(i) })),
      ],
    }),
  });
})();
