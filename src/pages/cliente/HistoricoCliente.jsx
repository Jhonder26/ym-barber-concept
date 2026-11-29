/* ========================================
   YM BARBER CONCEPT
   Histórico de serviços do cliente
======================================== */

import { useState } from 'react';

import { Link } from 'react-router-dom';

import {
  History,
  Scissors,
  Wallet,
  Users,
  UserRound,
  CalendarDays,
  CalendarPlus,
  Clock,
  Search,
  ChevronDown,
  ChevronUp,
  CheckCircle
} from 'lucide-react';

import {
  useAgendamento
} from '../../contexts/AgendamentoContext';

import {
  statusAgendamento,
  statusPagamento
} from '../../data/horarios';

import {
  formatarMoeda,
  formatarDataBrasileira
} from '../../utils/agendamentoUtils';

function HistoricoCliente() {

  const {
    obterAgendamentosCliente
  } = useAgendamento();

  // Estados da página

  const [busca, setBusca] = useState('');

  const [ordenacao, setOrdenacao] =
    useState('recentes');

  const [detalhesAbertos, setDetalhesAbertos] =
    useState(null);

  // Obter serviços concluídos

  const historico = obterAgendamentosCliente()
    .filter(item =>
      item.status === statusAgendamento.CONCLUIDO
    );

  // Calcular valores pagos

  function calcularValorPago(item) {

    if (item.statusPagamento === statusPagamento.PAGO) {
      return Number(item.valorTotal || 0);
    }

    if (item.statusPagamento === statusPagamento.PARCIAL) {
      return Number(item.valorAntecipado || 0);
    }

    return 0;

  }

  const totalPago = historico.reduce(
    (total, item) =>
      total + calcularValorPago(item),
    0
  );

  // Contabilizar profissionais distintos

  const totalProfissionais = new Set(
    historico.map(item => item.barbeiroId)
  ).size;

  // Indicadores do histórico

  const indicadores = [
    {
      id: 1,
      titulo: 'Serviços realizados',
      valor: historico.length,
      icone: Scissors
    },
    {
      id: 2,
      titulo: 'Total pago',
      valor: formatarMoeda(totalPago),
      icone: Wallet
    },
    {
      id: 3,
      titulo: 'Profissionais',
      valor: totalProfissionais,
      icone: Users
    }
  ];

  // Filtrar e ordenar histórico

  const historicoFiltrado = historico
    .filter(item => {

      const textoBusca =
        busca.trim().toLowerCase();

      return [
        item.servicoNome,
        item.barbeiroNome,
        item.codigo,
        formatarDataBrasileira(item.data)
      ].some(valor =>
        String(valor || '')
          .toLowerCase()
          .includes(textoBusca)
      );

    })
    .sort((a, b) => {

      const dataA = new Date(
        `${a.data}T${a.horario}:00`
      );

      const dataB = new Date(
        `${b.data}T${b.horario}:00`
      );

      if (ordenacao === 'antigos') {
        return dataA - dataB;
      }

      if (ordenacao === 'maior-valor') {
        return b.valorTotal - a.valorTotal;
      }

      if (ordenacao === 'menor-valor') {
        return a.valorTotal - b.valorTotal;
      }

      return dataB - dataA;

    });

  // Exibir detalhes do atendimento

  function alternarDetalhes(id) {

    setDetalhesAbertos(anterior =>
      anterior === id ? null : id
    );

  }

  return (
    <div className="pagina-historico-cliente">

      {/* Cabeçalho da página */}

      <section className="cliente-boas-vindas">

        <div>

          <span className="etiqueta-secao">
            SUA TRAJETÓRIA CONOSCO
          </span>

          <h1>Histórico de serviços</h1>

          <p>
            Relembre suas experiências e consulte
            os serviços realizados na YM Barber Concept.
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

      {/* Indicadores do histórico */}

      <section
        className="grade-indicadores-cliente indicadores-historico"
        aria-label="Indicadores do histórico"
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

      {/* Busca e ordenação */}

      <section className="filtros-cliente">

        <div className="busca-cliente">

          <Search size={22} />

          <input
            type="search"
            placeholder="Buscar serviço, profissional ou data..."
            aria-label="Buscar no histórico"
            value={busca}
            onChange={event =>
              setBusca(event.target.value)
            }
          />

        </div>

        <div className="ordenacao-historico campo-formulario">

          <label htmlFor="ordenacao-historico">
            Ordenar por
          </label>

          <select
            id="ordenacao-historico"
            value={ordenacao}
            onChange={event =>
              setOrdenacao(event.target.value)
            }
          >

            <option value="recentes">
              Mais recentes
            </option>

            <option value="antigos">
              Mais antigos
            </option>

            <option value="maior-valor">
              Maior valor
            </option>

            <option value="menor-valor">
              Menor valor
            </option>

          </select>

        </div>

        <p
          className="total-registros-cliente"
          aria-live="polite"
        >

          {historicoFiltrado.length}
          {' '}serviço(s) encontrado(s)

        </p>

      </section>

      {/* Lista de serviços realizados */}

      <section className="lista-historico-cliente">

        {historicoFiltrado.length > 0 ? (

          historicoFiltrado.map(item => (

            <article
              key={item.id}
              className="card-agendamento-cliente card-historico-cliente"
            >

              {/* Identificação do serviço */}

              <div className="card-agendamento-topo">

                <div className="card-agendamento-titulo">

                  <Scissors size={27} />

                  <div>

                    <h2>{item.servicoNome}</h2>

                    <span>Serviço realizado</span>

                  </div>

                </div>

                <span className="status-cliente concluido">

                  <CheckCircle size={16} />

                  Concluído

                </span>

              </div>

              {/* Informações do atendimento */}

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

                  {item.statusPagamento}

                </p>

              </div>

              {/* Valores do atendimento */}

              <div className="card-agendamento-valores">

                <div>

                  <span>Valor do serviço</span>

                  <strong>
                    {formatarMoeda(item.valorTotal)}
                  </strong>

                </div>

                <div>

                  <span>Valor pago</span>

                  <strong>
                    {formatarMoeda(
                      calcularValorPago(item)
                    )}
                  </strong>

                </div>

                <div>

                  <span>Valor restante</span>

                  <strong>
                    {formatarMoeda(item.valorRestante)}
                  </strong>

                </div>

              </div>

              {/* Detalhes do atendimento */}

              {detalhesAbertos === item.id && (

                <div className="agendamento-detalhes">

                  <h3>Detalhes do atendimento</h3>

                  <p>

                    <strong>Código:</strong>{' '}

                    {item.codigo}

                  </p>

                  <p>

                    <strong>Duração prevista:</strong>{' '}

                    {item.duracao} minutos

                  </p>

                  <p>

                    <strong>Pagamento antecipado:</strong>{' '}

                    {formatarMoeda(item.valorAntecipado)}

                  </p>

                  <p>

                    <strong>Observações da reserva:</strong>{' '}

                    {item.observacoes ||
                      'Nenhuma observação informada.'}

                  </p>

                  <p className="aviso-formulario">

                    Registro demonstrativo.
                    Pagamentos exclusivamente simulados.

                  </p>

                </div>

              )}

              {/* Ações disponíveis */}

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

                <Link
                  to={`/agendamento?servico=${item.servicoId}&barbeiro=${item.barbeiroId}`}
                  className="botao-primario"
                >

                  <CalendarPlus size={19} />

                  Agendar novamente

                </Link>

              </div>

            </article>

          ))

        ) : (

          <div className="cliente-estado-vazio">

            <History size={50} />

            <h3>

              {historico.length === 0
                ? 'Seu histórico ainda está vazio'
                : 'Nenhum serviço encontrado'}

            </h3>

            <p>

              {historico.length === 0
                ? 'Seus serviços aparecerão aqui após a conclusão dos atendimentos.'
                : 'Nenhum serviço corresponde à sua busca.'}

            </p>

            {historico.length === 0 ? (

              <Link
                to="/cliente/agendamentos"
                className="botao-primario"
              >

                <CalendarDays size={20} />

                Meus agendamentos

              </Link>

            ) : (

              <button
                type="button"
                className="botao-secundario"
                onClick={() => {
                  setBusca('');
                  setOrdenacao('recentes');
                }}
              >

                Limpar filtros

              </button>

            )}

          </div>

        )}

      </section>

      {/* Aviso acadêmico */}

      <div className="cliente-aviso-academico">

        <p>
          Os registros apresentados são demonstrativos
          e correspondem aos serviços concluídos
          na aplicação acadêmica.
        </p>

      </div>

    </div>
  );
}

export default HistoricoCliente;
