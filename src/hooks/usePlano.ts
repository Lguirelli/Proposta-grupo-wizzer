import { useCallback, useEffect, useState } from "react";
import { isPlanoId, type PlanoId } from "../data/proposta";

const ler = (): PlanoId | null => {
  const v = new URLSearchParams(window.location.search).get("plano");
  return isPlanoId(v) ? v : null;
};

/**
 * Plano selecionado, sincronizado com ?plano= na URL.
 * Cada escolha cria uma entrada no histórico, então voltar/avançar percorre as seleções.
 * Um valor inválido na URL é ignorado (nenhum plano selecionado) e removido do endereço.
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

  const escolher = useCallback((id: PlanoId) => {
    setPlano(id);
    if (ler() === id) return;
    const params = new URLSearchParams(window.location.search);
    params.set("plano", id);
    history.pushState({ plano: id }, "", `${location.pathname}?${params.toString()}${location.hash}`);
  }, []);

  return [plano, escolher] as const;
}
