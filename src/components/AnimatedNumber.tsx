import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { reais } from "../data/proposta";

/** Valor em reais que desliza até o novo número (texto final sempre correto no DOM). */
export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const atual = useRef(value);
  const reduzir = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const de = atual.current;
    atual.current = value;
    if (reduzir || de === value) {
      el.textContent = reais(value);
      return;
    }
    const ctrl = animate(de, value, {
      duration: 0.5,
      ease: [0.32, 0.72, 0, 1],
      onUpdate: (v) => (el.textContent = reais(Math.round(v / 10) * 10)),
      onComplete: () => (el.textContent = reais(value)),
    });
    return () => {
      ctrl.stop();
      el.textContent = reais(value);
    };
  }, [value, reduzir]);

  return (
    <span ref={ref} className={className} data-value={value}>
      {reais(value)}
    </span>
  );
}
