import { useEffect, useState } from "react";
import { CAPITULOS } from "../data/proposta";

const ignorar = (el: Element | null) =>
  !!el && (el.matches("input, textarea, select, [contenteditable]") || !!el.closest("[role='radiogroup'], [role='tablist'], [role='radio'], [role='tab']"));

/**
 * Índice de capítulos, como num deck: fixo à direita no desktop, barra de
 * progresso no celular. Não leva a lugar nenhum por clique: a
 * apresentação avança pela rolagem e pelas teclas → / Page Down (e volta com ← / Page Up).
 */
export function Indicador() {
  const [ativo, setAtivo] = useState(0);
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const els = CAPITULOS.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const meio = window.innerHeight * 0.45;
      let a = 0;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= meio) a = i;
      });
      setAtivo(a);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProg(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || ignorar(document.activeElement)) return;
      const d = e.key === "ArrowRight" || e.key === "PageDown" ? 1 : e.key === "ArrowLeft" || e.key === "PageUp" ? -1 : 0;
      if (!d) return;
      const alvo = CAPITULOS[Math.min(CAPITULOS.length - 1, Math.max(0, ativo + d))];
      e.preventDefault();
      document.getElementById(alvo.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ativo]);

  return (
    <>
      <nav className="ind" aria-label="Capítulos da apresentação: use as setas ← e → para avançar e voltar">
        <ol>
          {CAPITULOS.map((c, i) => (
            <li key={c.id}>
              <span className={`ind__i${i === ativo ? " is-on" : ""}`} aria-current={i === ativo ? "step" : undefined}>
                <span className="ind__n">{String(i + 1).padStart(2, "0")}</span>
                <span className="ind__t">{c.nome}</span>
              </span>
            </li>
          ))}
        </ol>
      </nav>
      <div className="prog" aria-hidden="true">
        <span style={{ transform: `scaleX(${prog})` }} />
      </div>
    </>
  );
}
