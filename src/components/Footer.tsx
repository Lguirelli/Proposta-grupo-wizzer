import { NAV } from "../data/proposta";

export function Footer() {
  return (
    <footer className="rodape">
      <div className="rodape__in wrap">
        <nav aria-label="Rodapé">
          <ul className="rodape__links">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`}>{n.rotulo}</a>
              </li>
            ))}
            <li>
              <a href="#topo">Voltar ao início</a>
            </li>
          </ul>
        </nav>
        <p className="rodape__nota">
          Proposta de prestação de serviços de marketing preparada para a Wizzer Incorporadora. Valores e condições sujeitos à negociação em contrato.
        </p>
        <p className="rodape__nome" aria-hidden="true">Proposta Wizzer</p>
        <p className="rodape__cred">
          Ilustrações desenhadas para esta proposta com o motor Hairline (Lucas Markes). Ícones: Material Symbols, Google Fonts (Apache 2.0). Nenhum desenho representa um empreendimento da Wizzer.
        </p>
      </div>
    </footer>
  );
}
