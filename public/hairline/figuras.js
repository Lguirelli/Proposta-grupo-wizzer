/**
 * The proposal's figures, one per chapter or item, each a scene on cena.js.
 * World units are arbitrary; every scene is scaled to fill its 400 x 320 frame.
 * No words inside any drawing: names go to the read-out (rule 10).
 */
(() => {
  const { cena, caixa, cil, guia, torre } = HLcena;
  const fig = (name, means, range, tour, def) => hairline({ name, means, rules: [1, 2, 4, 6, 9], range, tour, mount: cena(def) });
  const T = [[150, 190], [220, 150], [270, 200], null];

  /* Abertura: a block of six towers on one lot. */
  fig("quadra", "A block of towers on one lot: point at a tower and it lifts out of the block.", [3, 5, 6], T, {
    lift: 9,
    entra: 22,
    min: 3,
    marca: 2,
    ler: (k) => "torre " + (k + 1),
    grupos: [
      { fixo: true, pecas: [guia(-16, -16, 80, 64, 0, 8), caixa(-8, -8, 72, 56, 0, 2.4, 3)] },
      { nome: "A", pecas: torre(0, 0, 15, 14, 9, 5, 2.4, { recuo: 2 }) },
      { nome: "B", pecas: torre(24, -2, 12, 12, 6, 5, 2.4) },
      { nome: "C", pecas: torre(44, 2, 14, 15, 12, 5, 2.4, { recuo: 3 }) },
      { nome: "D", pecas: torre(4, 28, 14, 12, 4, 5, 2.4) },
      { nome: "E", pecas: torre(26, 24, 16, 14, 7, 5, 2.4, { recuo: 1 }) },
      { nome: "F", pecas: torre(52, 34, 11, 11, 3, 5, 2.4) },
    ],
  });

  /* Vídeos e fotos: a small studio, a model on its plinth, a light and a camera on a tripod. */
  fig("estudio", "A studio set: a model on a plinth, a light and a camera aimed at it. Point at a piece to lift it.", [1, 2, 3], T, {
    lift: 8,
    min: 1,
    ler: (k) => ["maquete", "luz", "câmera"][k],
    grupos: [
      { fixo: true, pecas: [caixa(-34, -30, 40, 34, 0, 1.2, 3), caixa(-34, -30, 40, -28.4, 1.2, 46, 0.6), caixa(-34, -28.4, -32.4, 20, 1.2, 46, 0.6)] },
      { nome: "maquete", pecas: [caixa(-12, -22, 6, -8, 1.2, 12, 1.4), ...torre(-8, -19, 10, 8, 4, 4.4, 12, { ov: 0.8 })] },
      { nome: "luz", pecas: [cil(-22, 10, 4.5, 1.2, 2.4), cil(-22, 10, 0.9, 2.4, 32), caixa(-28, 4, -16, 12, 30, 40, 1.6)] },
      { nome: "câmera", pecas: [cil(28, 24, 5, 1.2, 2.4), cil(28, 24, 1, 2.4, 20), caixa(23, 20, 33, 30, 20, 28, 1.6), caixa(25, 14, 31, 20, 21, 27, 2.4), caixa(25, 27, 31, 30, 28, 30.4, 0.8)] },
    ],
  });

  /* Artes e design: a stack of artboards pulled apart. */
  const prancha = (i, img) => {
    const z = i * 9, x = i * 3, y = -i * 2;
    const p = [caixa(x, y, x + 50, y + 36, z, z + 1.2, 2)];
    if (img === 0) p.push(caixa(x + 4, y + 4, x + 30, y + 24, z + 1.2, z + 2), caixa(x + 34, y + 4, x + 46, y + 7, z + 1.2, z + 1.8, 0.6), caixa(x + 34, y + 10, x + 44, y + 12, z + 1.2, z + 1.8, 0.6), caixa(x + 4, y + 28, x + 46, y + 32, z + 1.2, z + 1.8, 0.8));
    if (img === 1) p.push(caixa(x + 4, y + 4, x + 46, y + 18, z + 1.2, z + 2), caixa(x + 4, y + 22, x + 30, y + 25, z + 1.2, z + 1.8, 0.6), caixa(x + 4, y + 28, x + 22, y + 31, z + 1.2, z + 1.8, 0.6));
    if (img === 2) p.push(caixa(x + 4, y + 4, x + 22, y + 32, z + 1.2, z + 2), caixa(x + 26, y + 4, x + 46, y + 32, z + 1.2, z + 2));
    if (img === 3) p.push(caixa(x + 4, y + 4, x + 46, y + 8, z + 1.2, z + 1.8, 0.8), cil(x + 25, y + 21, 8, z + 1.2, z + 2));
    if (img === 4) p.push(caixa(x + 4, y + 4, x + 46, y + 32, z + 1.2, z + 2, 1.4));
    return p;
  };
  fig("pranchas", "A stack of artboards, each a different layout: point at one and the boards above it lift away.", [3, 4, 5], T, {
    modo: "acima",
    lift: 14,
    min: 3,
    ler: (k) => "peça " + (k + 1),
    grupos: [0, 1, 2, 3, 4].map((i) => ({ nome: "peça " + (i + 1), pecas: prancha(i, i) })),
  });

  /* Planejamento: a planning board, four weeks of tiles; the planned days stand taller. */
  const plano = [[1, 0, 3, 0, 1, 0, 0], [0, 2, 0, 1, 0, 3, 0], [2, 0, 1, 0, 0, 1, 0], [0, 1, 0, 3, 1, 0, 0]];
  fig("calendario", "A planning board of four weeks: planned days stand taller. Point at a week and it lifts.", [2, 3, 4], T, {
    lift: 7,
    min: 2,
    marca: 1,
    ler: (k) => "semana " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-4, -4, 74, 44, 0, 2.2, 3)] },
      ...plano.map((row, w) => ({
        nome: "semana " + (w + 1),
        pecas: row.map((h, d) => caixa(d * 10, w * 10, d * 10 + 8, w * 10 + 8, 2.2, 3.4 + h * 3, 1.4)),
      })),
    ],
  });

  /* Apoio comercial: a sales table with a scale model of a development on it. */
  fig("maquete", "A sales table holding a scale model: point at a building of the model to lift it.", [1, 2, 3], T, {
    lift: 9,
    min: 1,
    marca: 1,
    ler: (k) => "bloco " + (k + 1),
    grupos: [
      { fixo: true, pecas: [cil(-26, -16, 1.4, 0, 24), cil(26, -16, 1.4, 0, 24), cil(-26, 16, 1.4, 0, 24), cil(26, 16, 1.4, 0, 24), caixa(-30, -20, 30, 20, 24, 26, 2.4), caixa(-22, -14, 22, 14, 26, 27.4, 2), cil(-6, 30, 1, 0, 14), caixa(-12, 25, 0, 35, 14, 15.6, 1.6), caixa(-12, 35, 0, 36.4, 15.6, 30, 0.6)] },
      { nome: "bloco 1", pecas: torre(-18, -10, 10, 9, 5, 3.6, 27.4, { ov: 0.7, laje: 0.7 }) },
      { nome: "bloco 2", pecas: torre(-3, -11, 9, 9, 8, 3.6, 27.4, { ov: 0.7, laje: 0.7, recuo: 2 }) },
      { nome: "bloco 3", pecas: torre(10, -4, 9, 14, 3, 3.6, 27.4, { ov: 0.7, laje: 0.7 }) },
    ],
  });

  /* Relatórios: six months of results as columns on a plate. */
  const alturas = [9, 13, 11, 17, 21, 27];
  fig("barras", "Six months of results stood up as columns: point at a month to lift it.", [3, 5, 6], T, {
    lift: 6,
    min: 3,
    ler: (k) => "mês " + (k + 1),
    grupos: [
      { fixo: true, pecas: [guia(-10, -10, 80, 26, 0, 6), caixa(-4, -4, 74, 20, 0, 2, 3)] },
      ...alturas.map((h, i) => ({ nome: "mês " + (i + 1), pecas: [caixa(i * 12, 2, i * 12 + 8, 14, 2, 2 + h, 1.6)] })),
    ],
  });

  /* Melhorias com IA: a three by three grid of modules, some with a control on top. */
  const mod = [[8, 0], [12, 1], [9, 0], [14, 0], [10, 1], [7, 0], [11, 0], [9, 1], [13, 0]];
  fig("modulos", "A grid of modules, some fitted with a control: point at one and it lifts out of the grid.", [5, 7, 9], T, {
    lift: 9,
    min: 5,
    marca: 4,
    ler: (k) => "módulo " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-4, -4, 48, 48, 0, 2, 3)] },
      ...mod.map(([h, btn], i) => {
        const x = (i % 3) * 16, y = Math.floor(i / 3) * 16;
        const p = [caixa(x, y, x + 12, y + 12, 2, 2 + h, 2)];
        if (btn) p.push(cil(x + 6, y + 6, 3, 2 + h, 3.4 + h));
        return { nome: "m" + i, pecas: p };
      }),
    ],
  });

  /* Atendimento: a desk with a laptop, the building it serves, and a camera at the building, joined by a path. */
  fig("atendimento", "Remote and on site: a desk with a laptop, the building, and a camera at work there. Point at one to lift it.", [1, 2, 3], T, {
    lift: 8,
    min: 1,
    marca: 0,
    ler: (k) => ["remoto", "obra", "captação"][k],
    grupos: [
      { fixo: true, pecas: [guia(-6, 12, 70, 20, 0, 4), guia(-34, -26, 86, 50, 0, 8)] },
      { nome: "remoto", pecas: [cil(-30, -12, 1.2, 0, 18), cil(-4, -12, 1.2, 0, 18), cil(-30, 12, 1.2, 0, 18), cil(-4, 12, 1.2, 0, 18), caixa(-34, -16, 0, 16, 18, 20, 1.8), caixa(-26, -8, -8, 6, 20, 21.2, 1.2), caixa(-26, -9.4, -8, -8, 21.2, 32, 0.6)] },
      { nome: "obra", pecas: torre(42, -16, 15, 13, 6, 4.4, 0, { recuo: 1 }) },
      { nome: "captação", pecas: [cil(60, 30, 4, 0, 1.2), cil(60, 30, 0.9, 1.2, 18), caixa(56, 26, 64, 34, 18, 24, 1.4), caixa(57.5, 21, 62.5, 26, 18.8, 23.2, 2)] },
    ],
  });

  /* Vídeos e animações 3D: a massing model on a turntable, with the camera's orbit. */
  fig("giratorio", "A massing model on a turntable, its camera orbit drawn round it. Point at a volume to lift it.", [1, 2, 3], T, {
    lift: 10,
    min: 1,
    marca: 1,
    ler: (k) => "volume " + (k + 1),
    grupos: [
      { fixo: true, pecas: [guia(-40, -40, 40, 40, 0, 40), cil(0, 0, 30, 0, 3), cil(0, 0, 27, 3, 5)] },
      { nome: "v1", pecas: [caixa(-17, -15, -1, 1, 5, 24, 1.6)] },
      { nome: "v2", pecas: [caixa(1, -15, 15, -1, 5, 38, 1.6)] },
      { nome: "v3", pecas: [caixa(-12, 3, 13, 14, 5, 14, 1.6)] },
    ],
  });

  /* Apresentações interativas: a tablet whose interface cards lift off the screen. */
  fig("tela", "A tablet whose interface cards stand off the screen: point at a card and it lifts further.", [2, 4, 5], T, {
    lift: 7,
    min: 2,
    marca: 0,
    ler: (k) => "card " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-32, -22, 32, 22, 0, 3, 4), caixa(-29, -19, 29, 19, 3, 3.6, 2)] },
      { nome: "c1", pecas: [caixa(-25, -15, -3, 3, 3.6, 6, 1.6)] },
      { nome: "c2", pecas: [caixa(1, -15, 25, -8, 3.6, 5.2, 1.4)] },
      { nome: "c3", pecas: [caixa(1, -5, 25, 3, 3.6, 5.2, 1.4)] },
      { nome: "c4", pecas: [caixa(-25, 7, 5, 15, 3.6, 5.2, 1.4)] },
      { nome: "c5", pecas: [cil(17, 11, 4.4, 3.6, 7)] },
    ],
  });

  /* Ferramentas com IA: a core with tool modules docked round it. */
  const roda = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i / 6) * Math.PI * 2 + 0.3, x = Math.cos(a) * 21, y = Math.sin(a) * 21;
    return { nome: "f" + i, pecas: [caixa(x - 5, y - 5, x + 5, y + 5, 2, 2 + [10, 7, 12, 8, 11, 6][i], 2)] };
  });
  fig("nucleo", "A core with tool modules docked round it: point at a module and it lifts from its dock.", [3, 5, 6], T, {
    lift: 9,
    min: 3,
    ler: (k) => "ferramenta " + (k + 1),
    grupos: [{ fixo: true, pecas: [cil(0, 0, 32, 0, 2), cil(0, 0, 7, 2, 22), cil(0, 0, 4, 22, 25)] }, ...roda],
  });

  /* Automação de processos: a conveyor carrying boxes under a station. */
  fig("esteira", "A conveyor carrying boxes under a station: point at a box and it lifts off the belt.", [3, 5, 6], T, {
    lift: 8,
    min: 3,
    ler: (k) => "etapa " + (k + 1),
    grupos: [
      { fixo: true, pecas: [cil(-36, 0, 1.4, 0, 10), cil(36, 0, 1.4, 0, 10), caixa(-42, -6, 42, 6, 10, 13, 3), caixa(4, -16, 10, -10, 0, 34, 1.4), caixa(2, -12, 12, 4, 30, 34, 1.6)] },
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ nome: "b" + i, pecas: [caixa(-38 + i * 13, -4, -30 + i * 13, 4, 13, 13 + [7, 6, 8, 6, 7, 5][i], 1.4)] })),
    ],
  });

  /* Materiais de lançamento: a sales stand, wall, counter, totem and flag. */
  fig("estande", "A launch stand set up piece by piece: wall, counter, totem and flag. Point at a piece to lift it.", [2, 3, 4], T, {
    lift: 8,
    min: 2,
    marca: 1,
    ler: (k) => ["painel", "balcão", "totem", "bandeira"][k],
    grupos: [
      { fixo: true, pecas: [guia(-38, -32, 38, 32, 0, 6), caixa(-32, -26, 32, 26, 0, 2, 2)] },
      { nome: "painel", pecas: [caixa(-30, -24, 26, -21.6, 2, 40, 0.8)] },
      { nome: "balcão", pecas: [caixa(-14, -4, 14, 6, 2, 14, 1.4), caixa(-16, -6, 16, 8, 14, 15.6, 1.6)] },
      { nome: "totem", pecas: [caixa(18, 8, 25, 13, 2, 34, 1.4)] },
      { nome: "bandeira", pecas: [cil(-26, 16, 0.8, 2, 42), caixa(-25.2, 15.6, -12, 16.4, 30, 41, 0.3)] },
    ],
  });

  /* Condições: a stack of documents, the top one with its clauses, and a pen. */
  const folha = (i) => {
    const z = i * 4, x = i * 2.4, y = i * 1.6;
    const p = [caixa(x, y, x + 34, y + 44, z, z + 0.8, 1.2)];
    for (let l = 0; l < 4; l++) p.push(caixa(x + 4, y + 6 + l * 6, x + (l === 3 ? 20 : 30), y + 8 + l * 6, z + 0.8, z + 1.2, 0.5));
    return p;
  };
  fig("documentos", "A stack of documents, each with its clauses: point at one and the sheets above it lift away.", [3, 4, 5], T, {
    modo: "acima",
    lift: 10,
    min: 3,
    ler: (k) => "folha " + (k + 1),
    grupos: [
      { fixo: true, pecas: [caixa(-5, -5, 52, 54, 0, 0.1, 3), caixa(42, 6, 45.5, 42, 0.1, 3.5, 1.7)] },
      ...[0, 1, 2, 3, 4].map((i) => ({ nome: "folha " + (i + 1), pecas: folha(i).map((p) => ({ ...p, z: [p.z[0] + 0.1, p.z[1] + 0.1] })) })),
    ],
  });
})();
