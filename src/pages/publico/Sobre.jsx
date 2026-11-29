import { Link } from 'react-router-dom';

import {
  Target,
  Eye,
  Heart,
  Award,
  ShieldCheck,
  Lightbulb,
  Users,
  Smartphone,
  CalendarDays,
  ArrowRight
} from 'lucide-react';

const caminhoImagens =
  `${import.meta.env.BASE_URL}imagens/ambientes/`;

function Sobre() {

  const valores = [
    {
      id: 1,
      icone: Award,
      titulo: 'Excelência',
      descricao: 'Compromisso com a qualidade em cada serviço realizado.'
    },
    {
      id: 2,
      icone: Lightbulb,
      titulo: 'Inovação',
      descricao: 'Tecnologia aplicada para transformar a experiência do cliente.'
    },
    {
      id: 3,
      icone: ShieldCheck,
      titulo: 'Confiança',
      descricao: 'Transparência, responsabilidade e respeito em cada atendimento.'
    },
    {
      id: 4,
      icone: Users,
      titulo: 'Valorização humana',
      descricao: 'Respeito aos clientes, colaboradores e profissionais.'
    }
  ];

  return (
    <div className="pagina-sobre">

      {/* Apresentação da empresa */}

      <section className="banner-pagina">

        <span>NOSSA IDENTIDADE</span>

        <h1>Sobre nós</h1>

        <p>
          Tradição, inovação e sofisticação
          em um novo conceito de barbearia.
        </p>

      </section>

      {/* Nossa história */}

      <section className="secao-historia">

        <figure className="historia-imagem historia-fotografia">

          <img
            src={`${caminhoImagens}barbearia-principal.webp`}
            alt="Conceito visual do ambiente da YM Barber Concept"
            loading="lazy"
            decoding="async"
          />

          <figcaption className="historia-fotografia-legenda">
            YM Barber Concept — Estilo, tecnologia e excelência.
          </figcaption>

        </figure>

        <div className="historia-conteudo">

          <span className="etiqueta-secao">
            NOSSA HISTÓRIA
          </span>

          <h2>Um novo conceito de barbearia</h2>

          <p>
            A YM Barber Concept nasceu como uma proposta
            inovadora de transformar a barbearia tradicional
            em uma experiência moderna, inteligente e exclusiva.
          </p>

          <p>
            Nosso conceito combina profissionais especializados,
            atendimento personalizado, conforto e tecnologia,
            criando um ambiente pensado para valorizar
            a identidade de cada cliente.
          </p>

          <p>
            Acreditamos que cuidar da aparência vai além
            de um corte de cabelo. É uma experiência de
            bem-estar, confiança e expressão pessoal.
          </p>

        </div>

      </section>

      {/* Missão, visão e propósito */}

      <section className="secao-institucional">

        <div className="titulo-secao">

          <span>O QUE NOS MOVE</span>

          <h2>Nosso compromisso</h2>

        </div>

        <div className="grade-institucional">

          <article className="card-institucional">

            <Target size={40} />

            <h3>Missão</h3>

            <p>
              Oferecer serviços de barbearia de excelência,
              integrando tecnologia, conforto e atendimento
              personalizado para superar as expectativas
              dos nossos clientes.
            </p>

          </article>

          <article className="card-institucional">

            <Eye size={40} />

            <h3>Visão</h3>

            <p>
              Tornar-se uma referência em barbearia inteligente,
              reconhecida pela inovação, qualidade dos serviços
              e valorização dos profissionais.
            </p>

          </article>

          <article className="card-institucional">

            <Heart size={40} />

            <h3>Propósito</h3>

            <p>
              Transformar o cuidado pessoal em uma experiência
              de autoestima, confiança e bem-estar.
            </p>

          </article>

        </div>

      </section>

      {/* Valores da empresa */}

      <section className="secao-valores">

        <div className="titulo-secao">

          <span>NOSSOS PRINCÍPIOS</span>

          <h2>Valores que nos representam</h2>

        </div>

        <div className="grade-valores">

          {valores.map(valor => {

            const Icone = valor.icone;

            return (
              <article
                className="card-valor"
                key={valor.id}
              >

                <Icone size={35} />

                <h3>{valor.titulo}</h3>

                <p>{valor.descricao}</p>

              </article>
            );

          })}

        </div>

      </section>

      {/* Tecnologia e inovação */}

      <section className="secao-conceito-digital">

        <div className="conceito-digital-conteudo">

          <span className="etiqueta-secao">
            O FUTURO DA BARBEARIA
          </span>

          <h2>Tecnologia a serviço das pessoas</h2>

          <p>
            Nossa proposta digital busca integrar clientes,
            barbeiros, colaboradores e administração
            em uma única plataforma.
          </p>

          <div className="lista-tecnologia">

            <p>
              <CalendarDays size={22} />
              Agendamento inteligente de serviços
            </p>

            <p>
              <Smartphone size={22} />
              Autoatendimento e comanda digital
            </p>

            <p>
              <Users size={22} />
              Gestão integrada de profissionais
            </p>

            <p>
              <ShieldCheck size={22} />
              Organização e controle das operações
            </p>

            <p>
              <Award size={22} />
              Experiência personalizada para cada cliente
            </p>

          </div>

          <Link
            to="/servicos"
            className="botao-primario"
          >
            Conheça nossos serviços
            <ArrowRight size={20} />
          </Link>

        </div>

      </section>

      {/* Identificação do projeto acadêmico */}

      <section className="secao-projeto-academico">

        <h2>Projeto Integrador</h2>

        <p>
          A YM Barber Concept é uma empresa fictícia,
          desenvolvida como projeto acadêmico do SENAI,
          com o objetivo de aplicar conhecimentos de
          desenvolvimento frontend utilizando React.
        </p>

        <p>
          Os dados, serviços, operações financeiras e
          funcionalidades comerciais apresentados nesta
          plataforma possuem finalidade demonstrativa.
        </p>

        <p>
          As imagens dos ambientes, profissionais e produtos
          são ilustrativas, produzidas para representar
          a identidade visual deste projeto acadêmico.
        </p>

      </section>

    </div>
  );
}

export default Sobre;