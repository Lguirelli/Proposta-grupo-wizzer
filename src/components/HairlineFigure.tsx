import { useEffect, useRef, useState } from "react";

interface Figura {
  name: string;
  means: string;
  range: number[];
  mount: (ctx: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string | null } }, v: number) => {
    set: (v: number) => void;
    destroy: () => void;
  };
}
declare global {
  interface Window {
    HL?: { inject: (d: Document) => void; mk: (t: string, a: Record<string, string>, p: Element) => SVGSVGElement };
    __hairlineFigures?: Record<string, Figura>;
  }
}

interface Props {
  nome: string;
  /** Descrição para leitores de tela. */
  rotulo: string;
  /** Valor da figura (quantas partes estão montadas). Sem valor: a figura inteira. */
  valor?: number;
  /** Texto do canto quando nada está apontado. Sem legenda: o canto só aparece ao apontar. */
  legenda?: string;
  /** Traduz a leitura da figura ("torre 3") para o canto. */
  ler?: (leitura: string) => string;
  /** Monta a figura peça por peça quando ela entra na tela. */
  montar?: boolean;
  className?: string;
}

/** Monta uma figura Hairline (kernel, cena.js e figuras carregados em index.html) como o bench do pacote faz. */
/** A cor que de fato aparece atrás do desenho: os fundos translúcidos compostos sobre o da página. */
function fundoEfetivo(el: HTMLElement) {
  const camadas: number[][] = [];
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
    if (m) camadas.push([+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]);
  }
  let c = [233, 231, 226];
  for (const [r, g, b, a] of camadas.reverse()) c = [r * a + c[0] * (1 - a), g * a + c[1] * (1 - a), b * a + c[2] * (1 - a)];
  return `rgb(${c.map(Math.round).join(" ")})`;
}

export function HairlineFigure({ nome, rotulo, valor, legenda, ler, montar = true, className = "" }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const handle = useRef<ReturnType<Figura["mount"]> | null>(null);
  const [leitura, setLeitura] = useState("rest");
  const [visto, setVisto] = useState(!montar);
  const alvo = useRef<number>(0);
  // a escala do desenho depende da largura: ao mudar a largura, monta de novo para seguir a grade da página
  const [largura, setLargura] = useState(0);

  const fig = typeof window !== "undefined" ? window.__hairlineFigures?.[nome] : undefined;
  alvo.current = valor ?? fig?.range[2] ?? 0;

  useEffect(() => {
    const f = window.__hairlineFigures?.[nome];
    const HL = window.HL;
    const el = stage.current;
    if (!f || !HL || !el) return;
    HL.inject(document);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el);
    let txt: string | null = null;
    const read = {
      get textContent() {
        return txt;
      },
      set textContent(v: string | null) {
        txt = v == null ? "" : String(v);
        setLeitura(txt);
      },
    };
    // começa com o mínimo de partes; o resto é montado quando a figura aparece
    el.style.setProperty("--hairline-plate", fundoEfetivo(el));
    handle.current = f.mount({ stage: el, svg, read }, montar && !visto ? f.range[0] : alvo.current);
    return () => {
      handle.current?.destroy();
      handle.current = null;
      svg.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nome, montar, largura]);

  useEffect(() => {
    const el = stage.current;
    if (!el || !("ResizeObserver" in window)) return;
    let w = el.offsetWidth, t = 0;
    const ro = new ResizeObserver(() => {
      if (Math.abs(el.offsetWidth - w) < 1) return;
      w = el.offsetWidth;
      window.clearTimeout(t);
      t = window.setTimeout(() => setLargura(w), 150);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (visto || !stage.current) return;
    if (!("IntersectionObserver" in window)) {
      setVisto(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setVisto(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(stage.current);
    return () => io.disconnect();
  }, [visto]);

  useEffect(() => {
    if (visto) handle.current?.set(alvo.current);
  }, [visto, valor]);

  const canto = leitura === "rest" ? legenda : ler ? ler(leitura) : leitura.charAt(0).toUpperCase() + leitura.slice(1);

  return (
    <figure className={`hl ${className}`}>
      <div ref={stage} className="hl__stage" data-hairline={nome} data-hairline-theme="light" role="img" aria-label={rotulo} />
      {canto && (
        <figcaption className="hl__cap" aria-hidden="true">
          {canto}
        </figcaption>
      )}
    </figure>
  );
}
