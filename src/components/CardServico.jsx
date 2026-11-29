import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Scissors,
  Clock,
  CalendarDays,
  Crown
} from 'lucide-react';

function CardServico({ servico }) {

  const [imagemComErro, setImagemComErro] = useState(false);

  const servicoRoyal = servico.id === 9;

  const precoFormatado = servico.preco.toLocaleString(
    'pt-BR',
    {
      style: 'currency',
      currency: 'BRL'
    }
  );

  return (
    <article
      className={`card-servico ${
        servicoRoyal ? 'card-servico-royal' : ''
      }`}
    >

      {/* Fotografia do serviço */}

      <div className="servico-imagem-container">

        {servico.imagem && !imagemComErro ? (

          <img
            src={servico.imagem}
            alt={servico.nome}
            className="servico-imagem"
            loading="lazy"
            decoding="async"
            onError={() => setImagemComErro(true)}
          />

        ) : (

          <div className="servico-imagem-alternativa">

            <Scissors size={55} strokeWidth={1.3} />

            <span>YM Barber Concept</span>

          </div>

        )}

        <div className="servico-imagem-overlay"></div>

        <span className="servico-categoria-imagem">
          {servico.categoria}
        </span>

        {servicoRoyal && (

          <span className="servico-selo-royal">
            <Crown size={16} />
            Experiência premium
          </span>

        )}

      </div>

      {/* Informações do serviço */}

      <div className="servico-conteudo">

        <span className="servico-categoria">
          {servico.categoria}
        </span>

        <h3>{servico.nome}</h3>

        <p className="servico-descricao">
          {servico.descricao}
        </p>

        {/* Preço e duração */}

        <div className="servico-informacoes">

          <div className="servico-valor">

            <span>Valor do serviço</span>

            <strong className="servico-preco">
              {precoFormatado}
            </strong>

          </div>

          <span className="servico-duracao">
            <Clock size={17} />
            {servico.duracao} min
          </span>

        </div>

        {/* Agendamento */}

        <Link
          to={`/agendamento?servico=${servico.id}`}
          className="botao-primario"
          aria-label={`Agendar ${servico.nome}`}
        >
          <CalendarDays size={18} />
          Agendar serviço
        </Link>

      </div>

    </article>
  );

}

export default CardServico;