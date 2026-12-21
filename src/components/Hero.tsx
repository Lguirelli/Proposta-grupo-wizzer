import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { CAMPANHAS, PLANOS, reais } from "../data/proposta";
import { HairlineFigure } from "./HairlineFigure";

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
      <motion.div
        className="hero__fig"
        style={{ y }}
        initial={reduzir ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: EASE }}
      >
        <HairlineFigure
          nome="quadra"
          rotulo="Desenho isométrico de um conjunto de cinco torres sobre um mesmo lote."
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
        </div>
      </motion.div>

      <motion.ul className="hero__fatos" {...ent(1.1)}>
        <li>
          <p className="hero__fato-t">A partir de {reais(menor)} por mês</p>
          <p className="hero__fato-d">Três planos com visitas, artes e vídeos definidos.</p>
        </li>
        <li>
          <p className="hero__fato-t">Remoto e presencial</p>
          <p className="hero__fato-d">Visitas agendadas conforme o trabalho do período.</p>
        </li>
        <li>
          <p className="hero__fato-t">Campanhas sob demanda</p>
          <p className="hero__fato-d">Produção adicional {CAMPANHAS.itens[0].precoPrefixo} {CAMPANHAS.itens[0].preco}, sempre com aprovação prévia.</p>
        </li>
      </motion.ul>
    </section>
  );
}
