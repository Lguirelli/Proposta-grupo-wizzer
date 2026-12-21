import { ATENDIMENTO } from "../data/proposta";
import { HairlineFigure } from "./HairlineFigure";

/** Dois blocos com composições distintas: remoto em campo grafite, presencial sobre fotografia. */
export function Atendimento() {
  const { remoto, presencial } = ATENDIMENTO;
  return (
    <section className="sec atend" id="atendimento" aria-labelledby="atend-t">
      <div className="wrap atend__topo">
        <h2 id="atend-t" className="h-big" data-reveal>
          <span>Presencial quando necessário.</span> <span>Remoto quando fizer mais sentido.</span>
        </h2>
        <p className="lead atend__lead" data-reveal style={{ ["--i" as string]: 1 }}>
          {ATENDIMENTO.texto}
        </p>
      </div>
      <div className="wrap atend__blocos">
        <article className="atend__bloco atend__bloco--remoto" data-reveal aria-labelledby="atend-remoto">
          <h3 id="atend-remoto" className="h-blk">{remoto.titulo}</h3>
          <p className="atend__desc">{remoto.texto}</p>
          <ul className="atend__lista atend__lista--cols">
            {remoto.itens.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </article>
        <article className="atend__bloco atend__bloco--presencial" data-reveal style={{ ["--i" as string]: 1 }} aria-labelledby="atend-pres">
          <HairlineFigure nome="atendimento" rotulo="Desenho de uma mesa com notebook, do prédio em obra e de uma câmera no tripé junto a ele, ligados por um caminho." className="atend__foto" />
          <div className="atend__sobre">
            <h3 id="atend-pres" className="h-blk">{presencial.titulo}</h3>
            <p className="atend__desc">{presencial.texto}</p>
            <ul className="atend__lista">
              {presencial.itens.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
