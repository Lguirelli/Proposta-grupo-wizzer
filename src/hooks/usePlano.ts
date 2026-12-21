import { useEffect, useState } from "react";
import { isPlanoId, type PlanoId } from "../data/proposta";

const ler = (): PlanoId | null => {
  const v = new URLSearchParams(window.location.search).get("plano");
  return isPlanoId(v) ? v : null;
};

/**
 * Plano destacado na comparação, lido de ?plano= na URL (um link pode abrir a
 * proposta já com um plano marcado). Um valor inválido é ignorado e removido do endereço.
 */
export function usePlano() {
  const [plano, setPlano] = useState<PlanoId | null>(ler);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("plano") && !isPlanoId(params.get("plano"))) {
      params.delete("plano");
      const q = params.toString();
      history.replaceState(history.state, "", `${location.pathname}${q ? `?${q}` : ""}${location.hash}`);
    }
    const onPop = () => setPlano(ler());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return plano;
}
