import { useState } from "react";
import { CONDICOES, PERGUNTAS } from "../data/proposta";
import { Disclosure } from "./Disclosure";
import { HairlineFigure } from "./HairlineFigure";

export function Condicoes() {
  const [aberta, setAberta] = useState<string | null>(PERGUNTAS[0].id);
  return (
    <section className="sec cond" id="condicoes" aria-labelledby="cond-t">
      <div className="wrap cond__grid">
        <div className="cond__col">
          <h2 id="cond-t" className="h-big" data-reveal>
            Condições da proposta
          </h2>
          <ul className="cond__fatos" data-reveal style={{ ["--i" as string]: 1 }}>
            {CONDICOES.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="cond__faq" data-reveal style={{ ["--i" as string]: 2 }}>
            {PERGUNTAS.map((q) => (
              <Disclosure
                key={q.id}
                aberto={aberta === q.id}
                onToggle={() => setAberta((a) => (a === q.id ? null : q.id))}
                titulo={q.pergunta}
                idBase={`faq-${q.id}`}
                className="faq"
              >
                {q.resposta.map((r) => (
                  <p key={r}>{r}</p>
                ))}
              </Disclosure>
            ))}
          </div>
        </div>
        <div className="cond__fig" data-reveal>
          <HairlineFigure
            nome="documentos"
            rotulo="Desenho de uma pilha de documentos com cláusulas e uma caneta ao lado."
            ler={(l) => l.replace("folha", "Documento")}
          />
        </div>
      </div>
    </section>
  );
}
