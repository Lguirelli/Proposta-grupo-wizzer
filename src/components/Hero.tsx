import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { CAMPANHAS, PLANOS, reais } from "../data/proposta";
import { HairlineFigure } from "./HairlineFigure";
import { Icone } from "./Icone";

const menor = Math.min(...PLANOS.map((p) => p.mensalidade));
const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduzir ? "0%" : "-12%"]);
  const yTxt = useTransform(scrollYProgress, [0, 1], ["0px", reduzir ? "0px" : "-60px"]);

  const linhas = ["Marketing para", "cada fase do", "empreendimento."];
  const ent = (d: number) =>
    reduzir ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: EASE } };

  return (
    <section className="hero" id="topo" ref={ref} aria-labelledby="hero-titulo">
      <div className="hero__media" aria-hidden="true">
        <HeroLinhas />
      </div>
      <motion.div
        className="hero__fig"
        style={{ y }}
        initial={reduzir ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: EASE }}
      >
        <HairlineFigure
          nome="quadra"
          rotulo="Desenho isométrico de um conjunto de seis torres sobre um mesmo lote."
          ler={(l) => l.replace("torre", "Torre")}
        />
      </motion.div>

      <motion.div className="hero__corpo" style={{ y: yTxt }}>
        <h1 id="hero-titulo" className="hero__titulo">
          {linhas.map((l, i) => (
            <span className="hero__linha" key={l}>
              <motion.span
                className="hero__linha-in"
                initial={reduzir ? false : { y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.1, delay: 0.35 + i * 0.12, ease: EASE }}
              >
                {l}
              </motion.span>
              {i < linhas.length - 1 && " "}
            </span>
          ))}
        </h1>
        <div className="hero__apoio">
          <div>
          <motion.p className="hero__sub" {...ent(0.7)}>
            Proposta de prestação de serviços para a Wizzer Incorporadora.
          </motion.p>
          <motion.p className="hero__txt" {...ent(0.8)}>
            Produção de conteúdo, materiais para vendas e apoio às campanhas, com três opções de atendimento.
          </motion.p>
          </div>
          <motion.div className="hero__acoes" {...ent(0.9)}>
            <a href="#servicos" className="btn btn--light">
              Conhecer os serviços
            </a>
            <a href="#planos" className="btn btn--ghost">
              Comparar planos
            </a>
          </motion.div>
        </div>
      </motion.div>

      <motion.ul className="hero__fatos" {...ent(1.1)}>
        <li>
          <p className="hero__fato-t">A partir de {reais(menor)} por mês</p>
          <p className="hero__fato-d">Três planos com visitas, artes e vídeos definidos.</p>
          <a href="#planos" className="link-seta">Ver os planos<Icone nome="arrow_forward" /></a>
        </li>
        <li>
          <p className="hero__fato-t">Remoto e presencial</p>
          <p className="hero__fato-d">Visitas agendadas conforme o trabalho do período.</p>
          <a href="#atendimento" className="link-seta">Como funciona<Icone nome="arrow_forward" /></a>
        </li>
        <li>
          <p className="hero__fato-t">Campanhas sob demanda</p>
          <p className="hero__fato-d">Produção adicional {CAMPANHAS.itens[0].precoPrefixo} {CAMPANHAS.itens[0].preco}, sempre com aprovação prévia.</p>
          <a href="#campanhas" className="link-seta">Ver opções<Icone nome="arrow_forward" /></a>
        </li>
      </motion.ul>
    </section>
  );
}

/** Linhas de cota sobre a foto: níveis de pavimento que se desenham na abertura e um prumo que segue o cursor. */
function HeroLinhas() {
  const niveis = [0.22, 0.38, 0.54, 0.7];
  return (
    <svg className="hero__linhas" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      {niveis.map((n, i) => (
        <g key={n} style={{ ["--d" as string]: `${0.9 + i * 0.14}s` }}>
          <line className="cota" x1="0" x2="1000" y1={n * 1000} y2={n * 1000} />
          <line className="cota-tick" x1={968} x2={968} y1={n * 1000 - 9} y2={n * 1000 + 9} />
        </g>
      ))}
    </svg>
  );
}
