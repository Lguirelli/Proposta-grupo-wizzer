import { ICONES, type IconeNome } from "../icons";

/** Ícone do Material Symbols, embutido como SVG (sem fonte nem CDN). Decorativo: o nome acessível fica no controle. */
export function Icone({ nome, className = "" }: { nome: IconeNome; className?: string }) {
  return (
    <svg className={`ico ${className}`} viewBox="0 -960 960 960" aria-hidden="true" focusable="false">
      {ICONES[nome].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
