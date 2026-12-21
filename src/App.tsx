import { MotionConfig } from "motion/react";
import { Atendimento } from "./components/Atendimento";
import { Campanhas } from "./components/Campanhas";
import { Capitulo } from "./components/Capitulo";
import { Condicoes } from "./components/Condicoes";
import { Encerramento } from "./components/Encerramento";
import { Extras } from "./components/Extras";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Indicador } from "./components/Indicador";
import { Planos } from "./components/Planos";
import { Servicos } from "./components/Servicos";
import { usePlano } from "./hooks/usePlano";
import { useReveal } from "./hooks/useReveal";

export default function App() {
  const [plano, escolher] = usePlano();
  useReveal();
  return (
    <MotionConfig reducedMotion="user">
      <a href="#conteudo" className="pular">Pular para o conteúdo</a>
      <Header />
      <Indicador />
      <main id="conteudo">
        <Hero />
        <Capitulo id="servicos" tom="a"><Servicos /></Capitulo>
        <Capitulo id="atendimento" tom="b"><Atendimento /></Capitulo>
        <Capitulo id="planos" tom="a"><Planos plano={plano} escolher={escolher} /></Capitulo>
        <Capitulo id="campanhas" tom="a"><Campanhas /></Capitulo>
        <Capitulo id="extras" tom="b"><Extras /></Capitulo>
        <Capitulo id="condicoes" tom="a"><Condicoes /></Capitulo>
        <Capitulo id="encerramento" tom="b"><Encerramento plano={plano} escolher={escolher} /></Capitulo>
      </main>
      <Footer />
    </MotionConfig>
  );
}
