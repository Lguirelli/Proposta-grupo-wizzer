import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { CAPITULOS } from "../data/proposta";

/**
 * Um capítulo da apresentação: ocupa ao menos uma tela, entra com o fundo abrindo
 * uma máscara a partir das bordas (o texto nunca é recortado) e, ao sair, recua (escala e escurece) enquanto
 * o próximo sobe. A folha de rosto do capítulo (número, nome, linha) fica no topo.
 */
export function Capitulo({ id, tom = "a", children }: { id: string; tom?: "a" | "b"; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const i = CAPITULOS.findIndex((c) => c.id === id);
  const cap = CAPITULOS[i];

  const entra = useScroll({ target: ref, offset: ["start end", "start 35%"] }).scrollYProgress;
  const sai = useScroll({ target: ref, offset: ["end end", "end start"] }).scrollYProgress;
  const clip = useTransform(entra, [0, 1], ["inset(9% 6% 0% 6%)", "inset(0% 0% 0% 0%)"]);
  const scale = useTransform(sai, [0, 1], [1, 0.93]);
  const brilho = useTransform(sai, [0, 0.9], [0, 0.72]);

  return (
    <div ref={ref} className={`cap cap--${tom}`} data-capitulo={id}>
      <motion.div className="cap__in" style={reduzir ? undefined : { scale }}>
        <motion.div className="cap__bg" style={reduzir ? undefined : { clipPath: clip }} aria-hidden="true" />
        <div className="cap__folio wrap" aria-hidden="true" data-reveal>
          <span className="cap__num">{String(i + 1).padStart(2, "0")}</span>
          <span className="cap__nome">{cap.nome}</span>
          <span className="cap__linha" />
          <span className="cap__total">{String(CAPITULOS.length).padStart(2, "0")}</span>
        </div>
        {children}
        {!reduzir && <motion.div className="cap__sombra" style={{ opacity: brilho }} aria-hidden="true" />}
      </motion.div>
    </div>
  );
}
