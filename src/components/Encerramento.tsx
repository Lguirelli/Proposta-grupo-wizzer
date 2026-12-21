import { AnimatePresence, motion } from "motion/react";
import { PLANOS, reais, resumoPlano, type PlanoId } from "../data/proposta";
import { HairlineFigure } from "./HairlineFigure";

interface Props {
  plano: PlanoId | null;
  escolher: (id: PlanoId) => void;
}
const EASE = [0.32, 0.72, 0, 1] as const;
/** Quantas torres o desenho do encerramento monta para cada plano. */
const TORRES: Record<PlanoId, number> = { basico: 3, profissional: 4, estrategico: 5 };

export function Encerramento({ plano, escolher }: Props) {
  const id: PlanoId = plano ?? "profissional";
  const { plano: p, servicos, condicoes } = resumoPlano(id);

  return (
    <section className="sec fim" id="encerramento" aria-labelledby="fim-t">
      <div className="fim__tira">
        <HairlineFigure
          nome="quadra"
          valor={TORRES[id]}
          className="hl--faixa"
          legenda={`Plano ${p.nome}`}
          ler={(l) => l.replace("torre", "Torre")}
          rotulo={`Desenho de um conjunto de torres: o plano ${p.nome} aparece com ${TORRES[id]} torres montadas.`}
        />
      </div>
      <div className="fim__campo">
        <div className="wrap fim__grid">
          <div className="fim__texto">
            <h2 id="fim-t" className="h-big" data-reveal>
              Qual plano cabe no momento da Wizzer?
            </h2>
            <p className="lead" data-reveal style={{ ["--i" as string]: 1 }}>
              Os planos podem ser ajustados às prioridades e ao volume previsto. Como o prazo inicial é de seis meses com revisão em 90 dias, o plano escolhido agora pode ser revisto com o trabalho já em andamento.
            </p>
            <div className="fim__planos" role="radiogroup" aria-label="Plano do resumo" data-reveal style={{ ["--i" as string]: 2 }}>
              {PLANOS.map((pl, i) => (
                <button
                  key={pl.id}
                  type="button"
                  role="radio"
                  aria-checked={id === pl.id}
                  tabIndex={id === pl.id ? 0 : -1}
                  className="fim__op"
                  onClick={() => escolher(pl.id)}
                  onKeyDown={(e) => {
                    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                    if (!d) return;
                    e.preventDefault();
                    const n = (i + d + PLANOS.length) % PLANOS.length;
                    escolher(PLANOS[n].id);
                    (e.currentTarget.parentElement?.children[n] as HTMLElement)?.focus();
                  }}
                >
                  <span className="fim__op-n">{pl.nome}</span>
                  <span className="fim__op-p">{reais(pl.mensalidade)}</span>
                </button>
              ))}
            </div>
            {!plano && <p className="fim__dica">Nenhum plano escolhido ainda. O resumo mostra o Profissional.</p>}
          </div>

          <div className="resumo" aria-live="polite" data-testid="resumo">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <h3 className="resumo__t">
                  Plano {p.nome}
                  <span className="resumo__preco">
                    {reais(p.mensalidade)}
                    <span> por mês</span>
                  </span>
                </h3>
                <p className="resumo__foco">{p.foco}</p>
                <dl className="resumo__nums">
                  <div>
                    <dt>Visitas</dt>
                    <dd>
                      até {p.visitasSemana}<span> por semana</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Artes</dt>
                    <dd>
                      até {p.artesSemana}<span> por semana</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Vídeos</dt>
                    <dd>
                      até {p.videosMes}<span> por mês</span>
                    </dd>
                  </div>
                </dl>
                <h4 className="resumo__sub">Principais serviços</h4>
                <ul className="resumo__lista">
                  {servicos.map((s) => (
                    <li key={s.servico}>
                      <span>{s.servico}</span>
                      <span>{s.valor}</span>
                    </li>
                  ))}
                </ul>
                <h4 className="resumo__sub">Condições</h4>
                <ul className="resumo__cond">
                  {condicoes.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
