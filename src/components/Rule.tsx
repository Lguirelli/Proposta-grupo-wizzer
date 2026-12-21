import { useRef, type PointerEvent } from "react";

/**
 * Divisória arquitetônica: uma linha fina que se desenha ao entrar na tela,
 * com marcas de cota nas pontas e um trecho em destaque que acompanha o cursor.
 */
export function Rule({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
  };
  return (
    <div ref={ref} className={`rule ${className}`} data-reveal onPointerMove={mover} aria-hidden="true">
      <span className="rule__line" />
      <span className="rule__seg" />
      <span className="rule__tick rule__tick--a" />
      <span className="rule__tick rule__tick--b" />
    </div>
  );
}
