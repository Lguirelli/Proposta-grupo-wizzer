import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { SERVICOS } from "../data/proposta";
import { useMedia } from "../hooks/useMedia";
import { Disclosure } from "./Disclosure";
import { HairlineFigure } from "./HairlineFigure";

const EASE = [0.32, 0.72, 0, 1] as const;

/**
 * Desktop: lista editorial à esquerda, foto e descrição à direita que trocam
 * por máscara ao selecionar (clique, foco ou passar o mouse).
 * Tablet e mobile: células empilhadas, cada uma com o detalhe expansível.
 */
export function Servicos() {
  const amplo = useMedia("(min-width: 900px)", true);
  const hover = useMedia("(hover: hover) and (pointer: fine)");
  const [ativo, setAtivo] = useState(0);
  const [aberto, setAberto] = useState<string | null>(null);
  const s = SERVICOS[ativo];

  return (
    <section className="sec servicos" id="servicos" aria-labelledby="servicos-t">
      <div className="servicos__topo wrap">
        <h2 id="servicos-t" className="h-sec" data-reveal>
          Seis frentes de trabalho
        </h2>
        <p className="lead servicos__lead" data-reveal style={{ ["--i" as string]: 1 }}>
          Cada frente alimenta a próxima: a captação gera as peças, as peças abastecem o time comercial e os relatórios mostram o que ajustar no mês seguinte.
        </p>
      </div>

      {amplo ? (
        <div className="servicos__palco wrap">
          <ul className="servicos__lista" role="tablist" aria-label="Serviços" aria-orientation="vertical">
            {SERVICOS.map((sv, i) => (
              <li key={sv.id} role="presentation" data-reveal style={{ ["--i" as string]: i }}>
                <button
                  type="button"
                  role="tab"
                  id={`sv-tab-${sv.id}`}
                  aria-selected={i === ativo}
                  aria-controls="sv-painel"
                  tabIndex={i === ativo ? 0 : -1}
                  className="servicos__item"
                  onClick={() => setAtivo(i)}
                  onPointerEnter={() => hover && setAtivo(i)}
                  onFocus={() => setAtivo(i)}
                  onKeyDown={(e) => {
                    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
                    if (!d) return;
                    e.preventDefault();
                    const n = (ativo + d + SERVICOS.length) % SERVICOS.length;
                    setAtivo(n);
                    document.getElementById(`sv-tab-${SERVICOS[n].id}`)?.focus();
                  }}
                >
                  <span className="servicos__nome">{sv.nome}</span>
                  <span className="servicos__marca" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <div className="servicos__painel" id="sv-painel" role="tabpanel" aria-labelledby={`sv-tab-${s.id}`}>
            <div className="servicos__foto">
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={s.id}
                  className="servicos__foto-in"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <HairlineFigure nome={s.figura} rotulo={s.desenho} />
                </motion.div>
              </AnimatePresence>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={s.id}
                className="servicos__texto"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.36, ease: EASE }}
              >
                <h3 className="servicos__t">{s.nome}</h3>
                <p className="servicos__resumo">{s.resumo}</p>
                <p className="servicos__detalhe">{s.detalhe}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="servicos__celulas wrap">
          {SERVICOS.map((sv, i) => (
            <article key={sv.id} className={`svc ${i % 2 ? "svc--alt" : ""}`} data-reveal>
              <HairlineFigure nome={sv.figura} rotulo={sv.desenho} className="svc__img" />
              <div className="svc__corpo">
                <Disclosure
                  aberto={aberto === sv.id}
                  onToggle={() => setAberto((a) => (a === sv.id ? null : sv.id))}
                  titulo={sv.nome}
                  idBase={`svc-${sv.id}`}
                  intro={<p className="svc__resumo">{sv.resumo}</p>}
                >
                  <p className="svc__detalhe">{sv.detalhe}</p>
                </Disclosure>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
