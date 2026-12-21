import { useState } from "react";
import { EXTRAS } from "../data/proposta";
import { Disclosure } from "./Disclosure";
import { HairlineFigure } from "./HairlineFigure";

/** Composição de desenhos em tamanhos desiguais; cada projeto tem a descrição expansível. */
export function Extras() {
  const [aberto, setAberto] = useState<string | null>(null);
  return (
    <section className="sec extras" id="extras" aria-labelledby="extras-t">
      <div className="wrap extras__topo">
        <h2 id="extras-t" className="h-big" data-reveal>
          Projetos extras, sob orçamento
        </h2>
        <p className="lead" data-reveal style={{ ["--i" as string]: 1 }}>
          Trabalhos fora da mensalidade, contratados à parte quando fizerem sentido.
        </p>
      </div>
      <div className="wrap extras__mosaico">
        {EXTRAS.map((x, i) => (
          <article key={x.id} className={`ext ext--${i + 1}`} data-reveal style={{ ["--i" as string]: i % 2 }}>
            <div className="ext__foto">
              <HairlineFigure nome={x.figura} rotulo={x.desenho} />
            </div>
            <div className="ext__corpo">
              <Disclosure
                aberto={aberto === x.id}
                onToggle={() => setAberto((a) => (a === x.id ? null : x.id))}
                titulo={x.nome}
                idBase={`ext-${x.id}`}
                intro={<p className="ext__resumo">{x.resumo}</p>}
              >
                <p className="ext__detalhe">{x.detalhe}</p>
                <p className="ext__tag">Orçamento à parte</p>
              </Disclosure>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
