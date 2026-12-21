import { useRef, type ReactNode } from "react";
import { CAPITULOS } from "../data/proposta";

/**
 * Um capítulo da apresentação: ocupa ao menos uma tela, sobre a mesma grade da página.
 * A folha de rosto do capítulo (número, nome, linha) fica no topo.
 */
export function Capitulo({ id, tom = "a", children }: { id: string; tom?: "a" | "b"; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const i = CAPITULOS.findIndex((c) => c.id === id);
  const cap = CAPITULOS[i];

  return (
    <div ref={ref} className={`cap cap--${tom}`} data-capitulo={id}>
      <div className="cap__in">
        <div className="cap__folio wrap" aria-hidden="true" data-reveal>
          <span className="cap__num">{String(i + 1).padStart(2, "0")}</span>
          <span className="cap__nome">{cap.nome}</span>
          <span className="cap__linha" />
          <span className="cap__total">{String(CAPITULOS.length).padStart(2, "0")}</span>
        </div>
        {children}
      </div>
    </div>
  );
}
