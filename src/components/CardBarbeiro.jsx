import { useState, useId } from 'react';
import { Link } from 'react-router-dom';

import {
  Star,
  Award,
  Users,
  CalendarDays,
  UserRound,
  ChevronDown,
  ChevronUp,
  Scissors,
  Camera,
  CircleCheck,
  Clock
} from 'lucide-react';

/* Compatibilidade com imagens locais e personalizadas */

function resolverImagem(imagem) {

  if (!imagem) return '';

  if (imagem.startsWith('/imagens/')) {

    return `${import.meta.env.BASE_URL}${imagem.slice(1)}`;

  }

  return imagem;

}

function CardBarbeiro({ barbeiro }) {

  const [mostrarPortfolio, setMostrarPortfolio] =
    useState(false);

  const [fotoComErro, setFotoComErro] =
    useState(null);

  const portfolioId = useId();

  const portfolio = barbeiro.portfolio || [];

  const trabalhos = barbeiro.trabalhos || [];

  const foto = resolverImagem(barbeiro.foto);

  const avaliacao = Number(barbeiro.avaliacao || 0);

  const atendimentos = Number(
    barbeiro.atendimentos || 0
  ).toLocaleString('pt-BR');

  return (

    <article className="card-barbeiro">

      {/* Fotografia profissional */}

      <div className="barbeiro-foto">

        {foto && fotoComErro !== foto ? (

          <img
            src={foto}
            alt={`Retrato de ${barbeiro.nome}`}
            loading="lazy"
            decoding="async"
            onError={() => setFotoComErro(foto)}
          />

        ) : (

          <div className="foto-placeholder">

            <UserRound size={70} strokeWidth={1.3} />

            <span>YM Barber Concept</span>

          </div>

        )}

        <div className="barbeiro-foto-overlay"></div>

        {/* Disponibilidade */}

        <span
          className={`barbeiro-status ${
            barbeiro.disponivel
              ? 'disponivel'
              : 'indisponivel'
          }`}
        >

          {barbeiro.disponivel ? (

            <CircleCheck size={14} />

          ) : (

            <Clock size={14} />

          )}

          {barbeiro.disponivel
            ? 'Disponível'
            : 'Indisponível'}

        </span>

        <div className="barbeiro-identidade-foto">

          <Scissors size={18} />

          <span>YM BARBER CONCEPT</span>

        </div>

      </div>

      {/* Informações profissionais */}

      <div className="barbeiro-conteudo">

        <span className="barbeiro-cargo">
          {barbeiro.cargo}
        </span>

        <h3>{barbeiro.nome}</h3>

        <p className="barbeiro-especialidade">
          {barbeiro.especialidade}
        </p>

        {/* Estatísticas profissionais */}

        <div className="barbeiro-estatisticas">

          <div className="barbeiro-estatistica">

            <Star size={21} />

            <strong>
              {avaliacao > 0
                ? avaliacao.toFixed(1)
                : '—'}
            </strong>

            <span>
              {avaliacao > 0
                ? 'Avaliação'
                : 'Sem avaliações'}
            </span>

          </div>

          <div className="barbeiro-estatistica">

            <Award size={21} />

            <strong>
              {barbeiro.novoProfissional
                ? 'Novo'
                : `${barbeiro.experiencia} anos`}
            </strong>

            <span>
              {barbeiro.novoProfissional
                ? 'Na equipe'
                : 'Experiência'}
            </span>

          </div>

          <div className="barbeiro-estatistica">

            <Users size={21} />

            <strong>{atendimentos}</strong>

            <span>Atendimentos</span>

          </div>

        </div>

        {/* Biografia */}

        <p className="barbeiro-biografia">
          {barbeiro.biografia}
        </p>

        {/* Portfólio profissional */}

        <button
          type="button"
          className="botao-portfolio"
          aria-expanded={mostrarPortfolio}
          aria-controls={portfolioId}
          onClick={() =>
            setMostrarPortfolio(anterior => !anterior)
          }
        >

          <Camera size={18} />

          {mostrarPortfolio
            ? 'Ocultar portfólio'
            : 'Ver portfólio'}

          {mostrarPortfolio ? (

            <ChevronUp size={18} />

          ) : (

            <ChevronDown size={18} />

          )}

        </button>

        {mostrarPortfolio && (

          <div
            className="barbeiro-portfolio"
            id={portfolioId}
          >

            <h4>Especialidades e trabalhos</h4>

            {portfolio.length > 0 && (

              <div className="barbeiro-portfolio-etiquetas">

                {portfolio.map((trabalho, indice) => (

                  <span key={`${trabalho}-${indice}`}>
                    {trabalho}
                  </span>

                ))}

              </div>

            )}

            {portfolio.length === 0 &&
              trabalhos.length === 0 && (

              <p className="barbeiro-portfolio-vazio">
                Portfólio em construção.
              </p>

            )}

            {trabalhos.length > 0 && (

              <div className="barbeiro-galeria">

                {trabalhos.map(trabalho => (

                  <figure
                    key={trabalho.id}
                    className="barbeiro-trabalho"
                  >

                    {trabalho.imagem && (

                      <img
                        src={resolverImagem(trabalho.imagem)}
                        alt={trabalho.titulo}
                        loading="lazy"
                        decoding="async"
                      />

                    )}

                    <figcaption>

                      {trabalho.categoria && (

                        <span className="trabalho-categoria">
                          {trabalho.categoria}
                        </span>

                      )}

                      <strong>
                        {trabalho.titulo}
                      </strong>

                      <p>{trabalho.descricao}</p>

                    </figcaption>

                  </figure>

                ))}

              </div>

            )}

          </div>

        )}

        {/* Agendamento */}

        {barbeiro.disponivel ? (

          <Link
            to={`/agendamento?barbeiro=${barbeiro.id}`}
            className="botao-primario"
            aria-label={`Agendar com ${barbeiro.nome}`}
          >

            <CalendarDays size={18} />

            Agendar com profissional

          </Link>

        ) : (

          <button
            type="button"
            className="botao-indisponivel"
            disabled
          >

            <Clock size={17} />

            Temporariamente indisponível

          </button>

        )}

      </div>

    </article>

  );

}

export default CardBarbeiro;