/* ========================================
   YM BARBER CONCEPT
   Dashboard do cliente
======================================== */

import { Link } from 'react-router-dom';

import {
  CalendarDays,
  CalendarPlus,
  Scissors,
  Wallet,
  Clock,
  UserRound,
  History,
  Receipt,
  Coffee,
  ArrowRight
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';

import {
  useAgendamento
} from '../../contexts/AgendamentoContext';

import {
  formatarMoeda,
  formatarDataBrasileira
} from '../../utils/agendamentoUtils';

import {
  statusAgendamento,
  statusPagamento
} from '../../data/horarios';

// Atalhos do painel

const atalhos = [
  {
    id: 1,
    titulo: 'Novo agendamento',
    descricao: 'Reserve seu próximo atendimento.',
    rota: '/agendamento',
    icone: CalendarPlus
  },
  {
    id: 2,
    titulo: 'Meu histórico',
    descricao: 'Consulte seus serviços realizados.',
    rota: '/cliente/historico',
    icone: History
  },
  {
    id: 3,
    titulo: 'Autoatendimento',
    descricao: 'Conheça nossas bebidas e produtos.',
    rota: '/cliente/autoatendimento',
    icone: Coffee
  },
  {
    id: 4,
    titulo: 'Minha comanda',
    descricao: 'Acompanhe seus consumos.',
    rota: '/cliente/comanda',
    icone: Receipt
  }
];

function DashboardCliente() {

  const { usuario } = useAuth();

  const {
    obterAgendamentosCliente
  } = useAgendamento();

  // Obter agendamentos do cliente autenticado

  const agendamentos =
    obterAgendamentosCliente();

  const primeiroNome =
    usuario?.nome?.trim().split(/\s+/)[0]
    || 'Cliente';

  // Agendamentos ativos

  const agendamentosAtivos =
    agendamentos.filter(item =>
      [
        statusAgendamento.CONFIRMADO,
        statusAgendamento.EM_ATENDIMENTO
      ].includes(item.status)
    );

  // Serviços realizados

  const servicosRealizados =
    agendamentos.filter(item =>
      item.status === statusAgendamento.CONCLUIDO
    );

  // Próximos atendimentos

  const agora = new Date();

  const proximosAgendamentos =
    agendamentos
      .filter(item =>
        item.status === statusAgendamento.CONFIRMADO &&
        new Date(
          `${item.data}T${item.horario}:00`
        ) >= agora
      )
      .sort((a, b) =>
        new Date(`${a.data}T${a.horario}:00`) -
        new Date(`${b.data}T${b.horario}:00`)
      );

  const proximoAgendamento =
    proximosAgendamentos[0] || null;

  // Total de pagamentos antecipados
  // dos agendamentos ativos

  const totalAntecipado =
    agendamentosAtivos
      .filter(item =>
        [
          statusPagamento.PARCIAL,
          statusPagamento.PAGO
        ].includes(item.statusPagamento)
      )
      .reduce(
        (total, item) =>
          total + Number(item.valorAntecipado || 0),
        0
      );

  // Indicadores do painel

  const indicadores = [
    {
      id: 1,
      titulo: 'Agendamentos ativos',
      valor: agendamentosAtivos.length,
      icone: CalendarDays
    },
    {
      id: 2,
      titulo: 'Serviços realizados',
      valor: servicosRealizados.length,
      icone: Scissors
    },
    {
      id: 3,
      titulo: 'Total antecipado',
      valor: formatarMoeda(totalAntecipado),
      icone: Wallet
    },
    {
      id: 4,
      titulo: 'Próximos atendimentos',
      valor: proximosAgendamentos.length,
      icone: Clock
    }
  ];

  return (
    <div className="dashboard-cliente">

      {/* Apresentação do painel */}

      <section className="cliente-boas-vindas">

        <div>

          <span className="etiqueta-secao">
            SUA EXPERIÊNCIA EXCLUSIVA
          </span>

          <h1>Olá, {primeiroNome}!</h1>

          <p>
            Acompanhe seus agendamentos e aproveite
            todos os nossos serviços.
          </p>

        </div>

        <Link
          to="/agendamento"
          className="botao-primario"
        >

          <CalendarPlus size={20} />

          Novo agendamento

        </Link>

      </section>

      {/* Indicadores do cliente */}

      <section
        className="grade-indicadores-cliente"
        aria-label="Indicadores do cliente"
      >

        {indicadores.map(item => {

          const Icone = item.icone;

          return (
            <article
              key={item.id}
              className="card-indicador-cliente"
            >

              <div className="indicador-icone">
                <Icone size={25} />
              </div>

              <span>{item.titulo}</span>

              <strong>{item.valor}</strong>

            </article>
          );

        })}

      </section>

      {/* Próximo agendamento */}

      <section className="card-proximo-agendamento">

        <div className="cliente-secao-cabecalho">

          <h2>Próximo agendamento</h2>

          <Link to="/cliente/agendamentos">

            Ver todos

            <ArrowRight size={17} />

          </Link>

        </div>

        {proximoAgendamento ? (

          <div className="proximo-agendamento-dados">

            <div className="proximo-agendamento-titulo">

              <h3>
                {proximoAgendamento.servicoNome}
              </h3>

              <span className="status-cliente confirmado">

                {proximoAgendamento.status}

              </span>

            </div>

            <div className="proximo-agendamento-info">

              <p>

                <UserRound size={20} />

                {proximoAgendamento.barbeiroNome}

              </p>

              <p>

                <CalendarDays size={20} />

                {formatarDataBrasileira(
                  proximoAgendamento.data
                )}

              </p>

              <p>

                <Clock size={20} />

                {proximoAgendamento.horario}
                {' - '}
                {proximoAgendamento.horarioFinal}

              </p>

              <p>

                <Wallet size={20} />

                Valor restante:{' '}

                {formatarMoeda(
                  proximoAgendamento.valorRestante
                )}

              </p>

            </div>

            <div className="proximo-agendamento-acoes">

              <Link
                to="/cliente/agendamentos"
                className="botao-secundario"
              >

                Ver detalhes

                <ArrowRight size={17} />

              </Link>

            </div>

          </div>

        ) : (

          <div className="cliente-estado-vazio">

            <CalendarDays size={48} />

            <h3>
              Nenhum próximo agendamento
            </h3>

            <p>
              Reserve um horário e desfrute
              da nossa experiência exclusiva.
            </p>

            <Link
              to="/agendamento"
              className="botao-primario"
            >

              <CalendarPlus size={19} />

              Agendar agora

            </Link>

          </div>

        )}

      </section>

      {/* Acesso rápido */}

      <section className="cliente-acesso-rapido">

        <div className="cliente-secao-cabecalho">

          <h2>Acesso rápido</h2>

        </div>

        <div className="grade-atalhos-cliente">

          {atalhos.map(item => {

            const Icone = item.icone;

            return (
              <Link
                key={item.id}
                to={item.rota}
                className="card-atalho-cliente"
              >

                <div className="atalho-icone">

                  <Icone size={27} />

                </div>

                <h3>{item.titulo}</h3>

                <p>{item.descricao}</p>

                <ArrowRight
                  size={20}
                  className="atalho-seta"
                />

              </Link>
            );

          })}

        </div>

      </section>

      {/* Aviso acadêmico */}

      <div className="cliente-aviso-academico">

        <p>
          Ambiente demonstrativo desenvolvido
          para fins acadêmicos. Os pagamentos
          e serviços registrados são simulados.
        </p>

      </div>

    </div>
  );
}

export default DashboardCliente;
