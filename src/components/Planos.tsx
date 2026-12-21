import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  COMPARACAO, LIMITES, LIMITE_VISITAS, PLANOS, linhaIgual, reais, type LinhaComparacao, type PlanoId,
} from "../data/proposta";
import { Disclosure } from "./Disclosure";
import { Icone } from "./Icone";

type Modo = "geral" | "completa" | "diferencas";
const MODOS: { id: Modo; rotulo: string }[] = [
  { id: "geral", rotulo: "Visão geral" },
  { id: "completa", rotulo: "Comparação completa" },
  { id: "diferencas", rotulo: "Mostrar diferenças" },
];
const EASE = [0.32, 0.72, 0, 1] as const;

const visivel = (l: LinhaComparacao, m: Modo) => (m === "geral" ? l.geral : m === "diferencas" ? !linhaIgual(l) : true);
/** A célula difere do plano anterior? (realce discreto do que muda de um plano para o outro) */
const muda = (l: LinhaComparacao, i: number) => {
  if (i === 0) return false;
  const a = l.valores[PLANOS[i - 1].id], b = l.valores[PLANOS[i].id];
  return a.destaque !== b.destaque || a.complemento !== b.complemento;
};

interface Props {
  plano: PlanoId | null;
  escolher: (id: PlanoId) => void;
}

/**
 * Um só componente, uma só marcação (role="table"), três composições por container query:
 * matriz em colunas (largo), grupos com os três planos lado a lado (médio) e
 * células empilhadas por categoria (estreito). Os dados vêm de COMPARACAO.
 */
export function Planos({ plano, escolher }: Props) {
  const [modo, setModo] = useState<Modo>("geral");
  const [detalhe, setDetalhe] = useState<string | null>(null);
  const [limites, setLimites] = useState(false);
  const ocultas = COMPARACAO.filter((l) => !visivel(l, modo));
  const iguais = COMPARACAO.filter(linhaIgual);

  return (
    <section className="sec planos" id="planos" aria-labelledby="planos-t">
      <div className="wrap planos__topo">
        <h2 id="planos-t" className="h-big" data-reveal>
          Três planos, lado a lado
        </h2>
        <p className="lead planos__lead" data-reveal style={{ ["--i" as string]: 1 }}>
          O que muda entre eles é a frequência das visitas, o volume de peças e o quanto o trabalho se aproxima das vendas.
        </p>
      </div>

      <div className="wrap">
        <div className="planos__barra" data-reveal style={{ ["--i" as string]: 2 }}>
          <div className="seg" role="radiogroup" aria-label="Modo de comparação">
            {MODOS.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={modo === m.id}
                tabIndex={modo === m.id ? 0 : -1}
                className="seg__op"
                onClick={() => setModo(m.id)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  const i = (MODOS.findIndex((x) => x.id === modo) + d + MODOS.length) % MODOS.length;
                  setModo(MODOS[i].id);
                  (e.currentTarget.parentElement?.children[i] as HTMLElement)?.focus();
                }}
              >
                {modo === m.id && <motion.span layoutId="seg-ativo" className="seg__ativo" transition={{ duration: 0.45, ease: EASE }} />}
                <span className="seg__txt">{m.rotulo}</span>
              </button>
            ))}
          </div>
          <p className="planos__estado" aria-live="polite">
            {modo === "geral" && `${COMPARACAO.length - ocultas.length} itens principais de ${COMPARACAO.length}.`}
            {modo === "completa" && `Todos os ${COMPARACAO.length} itens.`}
            {modo === "diferencas" && (
              <>
                Ocultos por serem iguais nos três planos: {iguais.map((l) => l.servico).join(" e ")}.{" "}
                <button type="button" className="link-btn" onClick={() => setModo("completa")}>
                  Mostrar tudo
                </button>
              </>
            )}
          </p>
        </div>

        <div className="cmp-wrap">
          <div className="cmp" data-sel={plano ?? undefined} role="table" aria-label="Comparação entre os planos Básico, Profissional e Estratégico">
            <div role="rowgroup" className="cmp__head">
              <div role="row" className="cmp__hrow">
                <div role="columnheader" className="cmp__canto">
                  <span>Serviço</span>
                </div>
                {PLANOS.map((p) => {
                  const sel = plano === p.id;
                  return (
                    <div role="columnheader" key={p.id} className={`cmp__plano ${sel ? "is-sel" : ""}`} data-plano={p.id} aria-label={`${p.nome}, ${reais(p.mensalidade)} por mês`}>
                      <span className="cmp__pnome">{p.nome}</span>
                      <span className="cmp__preco">
                        <span className="cmp__preco-v">{reais(p.mensalidade)}</span>
                        <span className="cmp__preco-u">/mês</span>
                      </span>
                      <span className="cmp__pvis">
                        Até {p.visitasSemana} {p.visitasSemana > 1 ? "visitas" : "visita"} por semana
                      </span>
                      <button type="button" className="cmp__sel" aria-pressed={sel} onClick={() => escolher(p.id)}>
                        <Icone nome={sel ? "check_circle" : "radio_button_unchecked"} className="cmp__sel-ico" />
                        {sel ? "Selecionado" : "Selecionar"}
                        <span className="sr-only"> plano {p.nome}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div role="rowgroup" className="cmp__body">
              <AnimatePresence initial={false}>
                {COMPARACAO.filter((l) => visivel(l, modo)).map((l) => {
                  const aberto = detalhe === l.id;
                  return (
                    <motion.div
                      role="row"
                      key={l.id}
                      className={`cmp__row ${aberto ? "is-open" : ""}`}
                      data-linha={l.id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ height: { duration: 0.45, ease: EASE }, opacity: { duration: 0.3 } }}
                    >
                      <div className="cmp__row-in">
                        <div role="rowheader" className="cmp__serv">
                          <span className="cmp__serv-nome">{l.servico}</span>
                          <button
                            type="button"
                            className="cmp__info"
                            aria-expanded={aberto}
                            aria-controls={`det-${l.id}`}
                            onClick={() => setDetalhe(aberto ? null : l.id)}
                          >
                            <Icone nome={aberto ? "remove" : "info"} className="cmp__info-ico" />
                            <span className="cmp__info-txt">{aberto ? "Fechar" : "Detalhes"}</span>
                            <span className="sr-only"> sobre {l.servico}</span>
                          </button>
                        </div>
                        {PLANOS.map((p, i) => {
                          const v = l.valores[p.id];
                          const curto = !v.complemento && v.destaque.length > 14;
                          return (
                            <div
                              role="cell"
                              key={p.id}
                              className={`cmp__cell ${plano === p.id ? "is-sel" : ""} ${muda(l, i) ? "is-up" : ""} ${curto ? "is-texto" : ""}`}
                              data-plano={p.id}
                            >
                              <span className="cmp__pl" aria-hidden="true">{p.nome}</span>
                              <span className="cmp__val">
                                <span className="cmp__v">{v.destaque}</span>
                                {v.complemento && <span className="cmp__c"> {v.complemento}</span>}
                              </span>
                            </div>
                          );
                        })}
                        <AnimatePresence initial={false}>
                          {aberto && (
                            <motion.div
                              role="cell"
                              aria-colspan={4}
                              id={`det-${l.id}`}
                              className="cmp__det"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.38, ease: EASE }}
                            >
                              <p>{l.detalhe}</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="limites" data-reveal>
          <Disclosure
            aberto={limites}
            onToggle={() => setLimites((v) => !v)}
            titulo={<>Limites de produção <span className="limites__n">{LIMITES.length} condições</span></>}
            idBase="limites"
            intro={<p className="limites__intro">Valem para os três planos: visitas agendadas, entregas que não acumulam e até duas rodadas de ajustes.</p>}
          >
            <ul className="limites__lista">
              {LIMITES.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <p className="limites__nota">{LIMITE_VISITAS}</p>
          </Disclosure>
        </div>
      </div>
    </section>
  );
}
