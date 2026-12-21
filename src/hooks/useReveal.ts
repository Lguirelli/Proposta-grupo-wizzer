import { useEffect } from "react";

/**
 * Entrada das partes de cada seção: elementos com [data-reveal] sobem e aparecem
 * quando entram na tela, em sequência (--i define o atraso). Elementos criados
 * depois (troca de layout ao redimensionar) também são observados.
 * Sem JavaScript, ou com movimento reduzido, tudo fica visível desde o início (ver CSS).
 */
export function useReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("js");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );
    const vistos = new WeakSet<Element>();
    const observar = (root: ParentNode) =>
      root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => {
        if (vistos.has(el)) return;
        vistos.add(el);
        io.observe(el);
      });
    observar(document);
    const mo = new MutationObserver(() => observar(document));
    mo.observe(document.getElementById("root")!, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}
