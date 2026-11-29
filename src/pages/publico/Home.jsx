import { Link } from 'react-router-dom';

import {
  Scissors,
  CalendarDays,
  ArrowRight,
  Smartphone,
  ShieldCheck,
  Coffee,
  Award
} from 'lucide-react';

const caminhoImagens =
  `${import.meta.env.BASE_URL}imagens/ambientes/`;

function Home() {

  return (
    <div className="pagina-home">

      {/* Apresentação principal */}

      <section className="hero">

        <img
          src={`${caminhoImagens}barbearia-principal.webp`}
          alt="Ambiente sofisticado da YM Barber Concept"
          className="hero-imagem"
          fetchPriority="high"
        />

        <div className="hero-overlay"></div>

        <div className="hero-conteudo">

          <span className="hero-etiqueta">
            BARBEARIA INTELIGENTE
          </span>

          <h1>
            Mais que um corte.
            <span>Uma experiência.</span>
          </h1>

          <p>
            Descubra um novo conceito de barbearia,
            onde tradição, tecnologia e sofisticação
            se encontram para transformar o seu estilo.
          </p>

          <div className="hero-botoes">

            <Link
              to="/agendamento"
              className="botao-primario"
            >
              <CalendarDays size={20} />
              Agendar horário
            </Link>

            <Link
              to="/servicos"
              className="botao-secundario"
            >
              Conhecer serviços
              <ArrowRight size={20} />
            </Link>

          </div>

          <div className="hero-assinatura">
            Estilo, tecnologia e excelência.
          </div>

        </div>

      </section>

      {/* Diferenciais da barbearia */}

      <section className="secao-diferenciais">

        <div className="titulo-secao">

          <span>NOSSA ESSÊNCIA</span>

          <h2>Uma experiência exclusiva</h2>

          <p>
            Cada detalhe foi pensado para oferecer
            qualidade, conforto e inovação.
          </p>

        </div>

        <div className="grade-diferenciais">

          <article className="card-diferencial">

            <div className="diferencial-icone">
              <Scissors size={36} />
            </div>

            <h3>Profissionais especializados</h3>

            <p>
              Atendimento personalizado com técnicas
              modernas e atenção aos detalhes.
            </p>

          </article>

          <article className="card-diferencial">

            <div className="diferencial-icone">
              <Smartphone size={36} />
            </div>

            <h3>Tecnologia inteligente</h3>

            <p>
              Agendamentos digitais, autoatendimento
              e acompanhamento dos seus serviços.
            </p>

          </article>

          <article className="card-diferencial">

            <div className="diferencial-icone">
              <Coffee size={36} />
            </div>

            <h3>Conforto e exclusividade</h3>

            <p>
              Um ambiente sofisticado com bebidas
              e comodidades para nossos clientes.
            </p>

          </article>

          <article className="card-diferencial">

            <div className="diferencial-icone">
              <Award size={36} />
            </div>

            <h3>Excelência em cada detalhe</h3>

            <p>
              Produtos selecionados e serviços
              desenvolvidos para valorizar seu estilo.
            </p>

          </article>

        </div>

      </section>

      {/* Autoatendimento digital */}

      <section className="secao-tecnologia">

        <div className="tecnologia-container">

          <figure className="tecnologia-imagem">

            <img
              src={`${caminhoImagens}recepcao-autoatendimento.webp`}
              alt="Recepção inteligente com terminal de autoatendimento"
              loading="lazy"
              decoding="async"
            />

            <figcaption>
              <Smartphone size={18} />
              Conceito de autoatendimento inteligente
            </figcaption>

          </figure>

          <div className="tecnologia-conteudo">

            <span>INOVAÇÃO E PRATICIDADE</span>

            <h2>
              Sua experiência,
              no seu controle.
            </h2>

            <p>
              Acesse sua conta, acompanhe seus agendamentos,
              consulte seu histórico e solicite produtos
              diretamente pelo nosso sistema digital.
            </p>

            <div className="tecnologia-beneficios">

              <p>
                <ShieldCheck size={20} />
                Área exclusiva do cliente
              </p>

              <p>
                <CalendarDays size={20} />
                Agendamento digital
              </p>

              <p>
                <Smartphone size={20} />
                Autoatendimento inteligente
              </p>

              <p>
                <Coffee size={20} />
                Comanda digital
              </p>

            </div>

            <Link
              to="/login"
              className="botao-primario"
            >
              Acessar minha conta
              <ArrowRight size={20} />
            </Link>

          </div>

        </div>

      </section>

      {/* Convite para agendamento */}

      <section className="secao-agendamento">

        <div className="agendamento-home-conteudo">

          <span className="agendamento-home-etiqueta">
            VIVA ESSA EXPERIÊNCIA
          </span>

          <h2>Seu próximo estilo começa aqui.</h2>

          <p>
            Reserve seu horário e descubra
            a experiência YM Barber Concept.
          </p>

          <Link
            to="/agendamento"
            className="botao-primario"
          >
            <CalendarDays size={20} />
            Agendar agora
          </Link>

        </div>

      </section>

    </div>
  );
}

export default Home;