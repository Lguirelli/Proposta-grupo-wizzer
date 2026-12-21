import { useEffect, useRef, useState } from "react";
import { NAV } from "../data/proposta";
import { Icone } from "./Icone";

/** Barra simples: nome da proposta, seis links e o botão persistente "Comparar planos". */
export function Header() {
  const [solida, setSolida] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [menu, setMenu] = useState(false);
  const [ativo, setAtivo] = useState<string | null>(null);
  const btnMenu = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);

  // fundo sólido depois da abertura; some ao rolar para baixo e volta ao rolar para cima
  useEffect(() => {
    let ultimo = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolida(y > 40);
      if (Math.abs(y - ultimo) > 6) {
        setOculta(y > ultimo && y > window.innerHeight * 0.9);
        ultimo = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // link da seção visível
  useEffect(() => {
    const secs = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAtivo(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // menu móvel: Escape fecha, foco vai para o primeiro link e volta ao botão
  useEffect(() => {
    if (!menu) return;
    painel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        btnMenu.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  useEffect(() => {
    if (menu) setOculta(false);
  }, [menu]);

  // a cabeça da tabela de comparação fica logo abaixo do cabeçalho quando ele está visível
  useEffect(() => {
    document.documentElement.style.setProperty("--hdr-vis", oculta ? "0px" : "var(--hdr-h)");
  }, [oculta]);

  return (
    <header className={`hdr ${solida ? "is-solid" : ""} ${oculta && !menu ? "is-hidden" : ""} ${menu ? "is-menu" : ""}`}>
      <a href="#topo" className="hdr__marca" onClick={() => setMenu(false)}>
        <span>Proposta de marketing</span>
        <span>Wizzer<span className="hdr__marca-ext"> Incorporadora</span></span>
      </a>
      <nav className="hdr__nav" aria-label="Seções da proposta">
        <ul>
          {NAV.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} aria-current={ativo === n.id ? "true" : undefined}>
                {n.rotulo}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#planos" className="btn btn--accent btn--sm hdr__cta" onClick={() => setMenu(false)}>
        Comparar planos
      </a>
      <button
        ref={btnMenu}
        type="button"
        className="hdr__menu"
        aria-expanded={menu}
        aria-controls="menu-movel"
        onClick={() => setMenu((m) => !m)}
      >
        <span className="hdr__menu-txt">{menu ? "Fechar" : "Menu"}</span>
        <Icone nome={menu ? "close" : "menu"} className="hdr__menu-ico" />
      </button>
      <div id="menu-movel" ref={painel} className="hdr__painel" hidden={!menu}>
        <nav aria-label="Seções da proposta (menu)">
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setMenu(false)} aria-current={ativo === n.id ? "true" : undefined}>
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
