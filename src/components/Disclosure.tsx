import { AnimatePresence, motion } from "motion/react";
import { useId, type ReactNode } from "react";
import { Icone } from "./Icone";

interface Props {
  aberto: boolean;
  onToggle: () => void;
  titulo: ReactNode;
  children: ReactNode;
  className?: string;
  /** Nível de título que envolve o botão (acessibilidade do accordion). */
  nivel?: 3 | 4;
  idBase?: string;
  /** Conteúdo sempre visível entre o título e o painel (o essencial). */
  intro?: ReactNode;
}

/** Accordion acessível: botão com aria-expanded/aria-controls e painel com altura animada. */
export function Disclosure({ aberto, onToggle, titulo, children, className = "", nivel = 3, idBase, intro }: Props) {
  const auto = useId();
  const id = idBase ?? auto;
  const H = nivel === 3 ? "h3" : "h4";
  return (
    <div className={`disc ${aberto ? "is-open" : ""} ${className}`}>
      <H className="disc__h">
        <button type="button" className="disc__btn" aria-expanded={aberto} aria-controls={`${id}-p`} id={`${id}-b`} onClick={onToggle}>
          <span className="disc__titulo">{titulo}</span>
          <span className="disc__icon"><Icone nome="add" className="disc__mais" /><Icone nome="remove" className="disc__menos" /></span>
        </button>
      </H>
      {intro}
      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div
            id={`${id}-p`}
            role="region"
            aria-labelledby={`${id}-b`}
            className="disc__panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.42, ease: [0.32, 0.72, 0, 1] }, opacity: { duration: 0.28 } }}
          >
            <motion.div
              className="disc__inner"
              initial={{ y: -8 }}
              animate={{ y: 0 }}
              exit={{ y: -6 }}
              transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
            >
              {children}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
