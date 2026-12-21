import { useState } from "react";
import { CAMPANHAS, type Campanha } from "../data/proposta";
import { HairlineFigure } from "./HairlineFigure";

/**
 * Uma escada de quatro níveis: o mês regular e três formatos combinados à parte. Escolher uma opção
 * acrescenta pavimentos ao prédio desenhado: o volume de produção cresce com a demanda.
 */
export function Campanhas() {
  const todas: Campanha[] = [CAMPANHAS.escopo, ...CAMPANHAS.itens];
  const [sel, setSel] = useState("escopo");
  const atual = todas.find((c) => c.id === sel)!;

  return (
    <section className="sec camp" id="campanhas" aria-labelledby="camp-t">
      <div className="wrap camp__grid">
        <div className="camp__texto">
          <h2 id="camp-t" className="h-big" data-reveal>
            {CAMPANHAS.titulo}
          </h2>
          <p className="lead" data-reveal style={{ ["--i" as string]: 1 }}>
            {CAMPANHAS.texto}
          </p>
          <div className="camp__escada" role="radiogroup" aria-label="Volume de produção">
            {todas.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={sel === c.id}
                tabIndex={sel === c.id ? 0 : -1}
                className="camp__degrau"
                onClick={() => setSel(c.id)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  const n = (i + d + todas.length) % todas.length;
                  setSel(todas[n].id);
                  (e.currentTarget.parentElement?.children[n] as HTMLElement)?.focus();
                }}
                data-reveal
                style={{ ["--i" as string]: i + 2 }}
              >
                <span className="camp__d-nome">{c.nome}</span>
                <span className="camp__d-cond">{c.condicao}</span>
                <span className="camp__d-desc">{c.descricao}</span>
              </button>
            ))}
          </div>
          <p className="camp__aviso" data-reveal>
            {CAMPANHAS.aprovacao}
          </p>
        </div>
        <div className="camp__fig" data-reveal style={{ ["--i" as string]: 1 }}>
          <HairlineFigure
            nome="pavimentos"
            valor={atual.volume}
            legenda={`${atual.volume} pavimentos`}
            ler={(l) => `Pavimento ${Number(l.replace(/\D/g, ""))}`}
            rotulo={`Desenho de um prédio com ${atual.volume} pavimentos: quanto maior a demanda escolhida, mais pavimentos.`}
          />
          <p className="camp__ex">{CAMPANHAS.exemplos}</p>
        </div>
      </div>
    </section>
  );
}
