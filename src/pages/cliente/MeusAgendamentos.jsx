/* ========================================
   YM BARBER CONCEPT
   Gerenciamento de agendamentos do cliente
======================================== */

import { useState } from 'react';

import { Link } from 'react-router-dom';

import {
  CalendarDays,
  CalendarPlus,
  Scissors,
  UserRound,
  Clock,
  Wallet,
  Search,
  ChevronDown,
  ChevronUp,
  XCircle,
  CheckCircle,
  AlertCircle,
  ClipboardList
} from 'lucide-react';

import {
  useAgendamento
} from '../../contexts/AgendamentoContext';

import {
  statusAgendamento,
  formasPagamento
} from '../../data/horarios';

import {
  formatarMoeda,
  formatarDataBrasileira
} from '../../utils/agendamentoUtils';

// Filtros disponíveis

const filtros = [
  { titulo: 'Todos', valor: 'Todos' },
  {
    titulo: 'Confirmados',
    valor: statusAgendamento.CONFIRMADO
  },
  {
    titulo: 'Em atendimento',
    valor: statusAgendamento.EM_ATENDIMENTO
  },
  {
    titulo: 'Concluídos',
    valor: statusAgendamento.CONCLUIDO
  },
  {
    titulo: 'Cancelados',
    valor: statusAgendamento.CANCELADO
  },
  {
    titulo: 'Não compareceu',
    valor: statusAgendamento.NAO_COMPARECEU
  }
];

// Classes dos estados do agendamento

const classesStatus = {
  [statusAgendamento.CONFIRMADO]: 'confirmado',
  [statusAgendamento.EM_ATENDIMENTO]: 'em-atendimento',
  [statusAgendamento.CONCLUIDO]: 'concluido',
  [statusAgendamento.CANCELADO]: 'cancelado',
  [statusAgendamento.NAO_COMPARECEU]: 'nao-compareceu'
};

function MeusAgendamentos() {

  const {
    obterAgendamentosCliente,
    cancelarAgendamento,
    erroArmazenamento
  } = useAgendamento();

  // Estados da página

  const [filtro, setFiltro] = useState('Todos');

  const [busca, setBusca] = useState('');

  const [detalhesAbertos, setDetalhesAbertos] =
    useState(null);

  const [confirmacaoCancelamento,
    setConfirmacaoCancelamento] = useState(null);

  const [mensagem, setMensagem] = useState('');

  const [erro, setErro] = useState('');

  // Agendamentos do cliente autenticado

  const agendamentos =
    obterAgendamentosCliente();

  // Filtrar e ordenar agendamentos

  const agendamentosFiltrados = agendamentos
    .filter(item => {

      const correspondeStatus =
        filtro === 'Todos' ||
        item.status === filtro;

      const textoBusca =
        busca.trim().toLowerCase();

      const correspondeBusca = [
        item.servicoNome,
        item.barbeiroNome,
        item.codigo,
        formatarDataBrasileira(item.data)
      ].some(valor =>
        String(valor || '')
          .toLowerCase()
          .includes(textoBusca)
      );

      return correspondeStatus &&
        correspondeBusca;

    })
    .sort((a, b) =>
      new Date(`${b.data}T${b.horario}:00`) -
      new Date(`${a.data}T${a.horario}:00`)
    );

  // Verificar possibilidade de cancelamento

  function podeCancelar(item) {

    return (
      item.status === statusAgendamento.CONFIRMADO &&
      new Date(`${item.data}T${item.horario}:00`) >
        new Date()
    );

  }

  // Abrir ou fechar detalhes

  function alternarDetalhes(id) {

    setDetalhesAbertos(anterior =>
      anterior === id ? null : id
    );

  }

  // Solicitar confirmação

  function solicitarCancelamento(id) {

    setMensagem('');
    setErro('');
    setConfirmacaoCancelamento(id);

  }

  // Confirmar cancelamento

  function confirmarCancelamento(id) {

    setMensagem('');
    setErro('');

    const agendamento = agendamentos.find(
      item => item.id === id
    );

    if (!agendamento || !podeCancelar(agendamento)) {

      setErro(
        'Este agendamento não pode ser cancelado.'
      );

      setConfirmacaoCancelamento(null);

      return;

    }

    const resultado = cancelarAgendamento(id);

    if (!resultado.sucesso) {

      setErro(
        resultado.mensagem ||
        'Não foi possível cancelar o agendamento.'
      );

      return;

    }

    setConfirmacaoCancelamento(null);

    setMensagem(
      'Agendamento cancelado com sucesso!'
    );

  }

  // Identificar forma de pagamento

  function obterFormaPagamento(id) {

    return formasPagamento.find(
      item => item.id === id
    )?.nome || 'Não informada';

  }

  return (
    <div className="pagina-meus-agendamentos">

      {/* Cabeçalho da página */}

      <section className="cliente-boas-vindas">

        <div>

          <span className="etiqueta-secao">
            GERENCIE SUA EXPERIÊNCIA
          </span>

          <h1>Meus agendamentos</h1>

          <p>
            Consulte os detalhes e gerencie
            suas reservas na YM Barber Concept.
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

      {/* Mensagens do sistema */}

      {mensagem && (

        <div
          className="mensagem-sucesso"
          role="status"
        >

          <CheckCircle size={22} />

          {mensagem}

        </div>

      )}

      {(erro || erroArmazenamento) && (

        <div
          className="mensagem-erro"
          role="alert"
        >

          <AlertCircle size={22} />

          {erro || erroArmazenamento}

        </div>

      )}

      {/* Busca e filtros */}

      <section className="filtros-cliente">

        <div className="busca-cliente">

          <Search size={22} />

          <input
            type="search"
            placeholder="Buscar serviço, barbeiro, data ou código..."
            aria-label="Buscar agendamentos"
            value={busca}
            onChange={event =>
              setBusca(event.target.value)
            }
          />

        </div>

        <div className="filtros-status-cliente">

          {filtros.map(item => (

            <button
              key={item.valor}
              type="button"
              className={
                filtro === item.valor
                  ? 'ativo'
                  : ''
              }
              aria-pressed={filtro === item.valor}
              onClick={() => setFiltro(item.valor)}
            >

              {item.titulo}

            </button>

          ))}

        </div>

        <p
          className="total-registros-cliente"
          aria-live="polite"
        >

          {agendamentosFiltrados.length}
          {' '}agendamento(s) encontrado(s)

        </p>

      </section>

      {/* Lista de agendamentos */}

      <section className="lista-agendamentos-cliente">

        {agendamentosFiltrados.length > 0 ? (

          agendamentosFiltrados.map(item => (

            <article
              key={item.id}
              className="card-agendamento-cliente"
            >

              {/* Serviço e status */}

              <div className="card-agendamento-topo">

                <div className="card-agendamento-titulo">

                  <Scissors size={27} />

                  <div>

                    <h2>{item.servicoNome}</h2>

                    <span>
                      Reserva YM Barber Concept
                    </span>

                  </div>

                </div>

                <span className={
                  `status-cliente ${
                    classesStatus[item.status] || ''
                  }`
                }>

                  {item.status}

                </span>

              </div>

              {/* Informações principais */}

              <div className="card-agendamento-info">

                <p>

                  <UserRound size={20} />

                  {item.barbeiroNome}

                </p>

                <p>

                  <CalendarDays size={20} />

                  {formatarDataBrasileira(item.data)}

                </p>

                <p>

                  <Clock size={20} />

                  {item.horario} - {item.horarioFinal}

                </p>

                <p>

                  <Wallet size={20} />

                  {obterFormaPagamento(
                    item.formaPagamento
                  )} simulado

                </p>

              </div>

              {/* Informações financeiras */}

              <div className="card-agendamento-valores">

                <div>

                  <span>Valor total</span>

                  <strong>
                    {formatarMoeda(item.valorTotal)}
                  </strong>

                </div>

                <div>

                  <span>Antecipado</span>

                  <strong>
                    {formatarMoeda(item.valorAntecipado)}
                  </strong>

                </div>

                <div>

                  <span>
                    {item.status ===
                      statusAgendamento.CANCELADO
                      ? 'Saldo original'
                      : 'Valor restante'}
                  </span>

                  <strong>
                    {formatarMoeda(item.valorRestante)}
                  </strong>

                </div>

              </div>

              {/* Detalhes adicionais */}

              {detalhesAbertos === item.id && (

                <div className="agendamento-detalhes">

                  <h3>

                    <ClipboardList size={21} />

                    Detalhes da reserva

                  </h3>

                  <p>

                    <strong>Código:</strong>{' '}

                    {item.codigo}

                  </p>

                  <p>

                    <strong>Duração:</strong>{' '}

                    {item.duracao} minutos

                  </p>

                  <p>

                    <strong>Status do pagamento:</strong>{' '}

                    {item.statusPagamento}

                  </p>

                  <p>

                    <strong>Observações:</strong>{' '}

                    {item.observacoes ||
                      'Nenhuma observação informada.'}

                  </p>

                  <p className="aviso-formulario">

                    Pagamento exclusivamente simulado.

                  </p>

                </div>

              )}

              {/* Confirmação de cancelamento */}

              {confirmacaoCancelamento === item.id && (

                <div className="confirmar-cancelamento">

                  <AlertCircle size={26} />

                  <h3>Cancelar agendamento?</h3>

                  <p>
                    O horário será liberado para
                    outros clientes.
                  </p>

                  <p>
                    O cancelamento não realiza
                    estorno automático do pagamento
                    antecipado simulado.
                  </p>

                  <div className="cancelamento-acoes">

                    <button
                      type="button"
                      className="botao-secundario"
                      onClick={() =>
                        setConfirmacaoCancelamento(null)
                      }
                    >

                      Manter reserva

                    </button>

                    <button
                      type="button"
                      className="botao-cancelar"
                      onClick={() =>
                        confirmarCancelamento(item.id)
                      }
                    >

                      Confirmar cancelamento

                    </button>

                  </div>

                </div>

              )}

              {/* Ações do agendamento */}

              <div className="card-agendamento-acoes">

                <button
                  type="button"
                  className="botao-secundario"
                  aria-expanded={
                    detalhesAbertos === item.id
                  }
                  onClick={() =>
                    alternarDetalhes(item.id)
                  }
                >

                  {detalhesAbertos === item.id ? (

                    <>
                      Ocultar detalhes
                      <ChevronUp size={18} />
                    </>

                  ) : (

                    <>
                      Ver detalhes
                      <ChevronDown size={18} />
                    </>

                  )}

                </button>

                {podeCancelar(item) &&
                 confirmacaoCancelamento !== item.id && (

                  <button
                    type="button"
                    className="botao-cancelar"
                    onClick={() =>
                      solicitarCancelamento(item.id)
                    }
                  >

                    <XCircle size={19} />

                    Cancelar agendamento

                  </button>

                )}

              </div>

            </article>

          ))

        ) : (

          <div className="cliente-estado-vazio">

            <CalendarDays size={50} />

            <h3>Nenhum agendamento encontrado</h3>

            <p>
              {agendamentos.length === 0
                ? 'Você ainda não possui reservas.'
                : 'Nenhuma reserva corresponde aos filtros.'}
            </p>

            {agendamentos.length === 0 ? (

              <Link
                to="/agendamento"
                className="botao-primario"
              >

                <CalendarPlus size={20} />

                Agendar agora

              </Link>

            ) : (

              <button
                type="button"
                className="botao-secundario"
                onClick={() => {
                  setBusca('');
                  setFiltro('Todos');
                }}
              >

                Limpar filtros

              </button>

            )}

          </div>

        )}

      </section>

    </div>
  );
}

export default MeusAgendamentos;
