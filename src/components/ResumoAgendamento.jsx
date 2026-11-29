/* ========================================
   YM BARBER CONCEPT
   Resumo do agendamento
======================================== */

import {
  ClipboardCheck,
  Scissors,
  UserRound,
  CalendarDays,
  Clock,
  Timer,
  Wallet,
  ShieldCheck
} from 'lucide-react';

import {
  calcularPagamento,
  calcularHorarioFinal,
  formatarDataBrasileira,
  formatarMoeda
} from '../utils/agendamentoUtils';

// Componente reutilizável

function ResumoAgendamento({
  servico,
  barbeiro,
  data,
  horario,
  observacoes = ''
}) {

  // Calcular valores do serviço

  const valores = servico
    ? calcularPagamento(servico.preco)
    : null;

  // Calcular horário de término

  const horarioFinal = servico && horario
    ? calcularHorarioFinal(
        horario,
        servico.duracao
      )
    : '';

  // Informações do agendamento

  const informacoes = [
    {
      id: 'servico',
      titulo: 'Serviço',
      valor: servico?.nome || 'Não selecionado',
      icone: Scissors
    },
    {
      id: 'barbeiro',
      titulo: 'Profissional',
      valor: barbeiro?.nome || 'Não selecionado',
      icone: UserRound
    },
    {
      id: 'data',
      titulo: 'Data',
      valor: data
        ? formatarDataBrasileira(data)
        : 'Não selecionada',
      icone: CalendarDays
    },
    {
      id: 'horario',
      titulo: 'Horário',
      valor: horario
        ? `${horario} - ${horarioFinal}`
        : 'Não selecionado',
      icone: Clock
    },
    {
      id: 'duracao',
      titulo: 'Duração',
      valor: servico
        ? `${servico.duracao} minutos`
        : 'Não definida',
      icone: Timer
    }
  ];

  return (
    <aside className="resumo-agendamento">

      {/* Título do resumo */}

      <div className="resumo-cabecalho">

        <ClipboardCheck size={26} />

        <h2>Resumo do agendamento</h2>

      </div>

      {/* Informações da reserva */}

      <div className="resumo-informacoes">

        {informacoes.map((item) => {

          const Icone = item.icone;

          return (
            <div
              className="resumo-item"
              key={item.id}
            >

              <div className="resumo-item-icone">
                <Icone size={22} />
              </div>

              <div className="resumo-item-texto">

                <span>{item.titulo}</span>

                <strong>{item.valor}</strong>

              </div>

            </div>
          );

        })}

      </div>

      {/* Observações do cliente */}

      {observacoes.trim() && (

        <div className="resumo-observacoes">

          <h3>Observações</h3>

          <p>{observacoes}</p>

        </div>

      )}

      {/* Valores do pagamento */}

      {valores ? (

        <div className="resumo-financeiro">

          <h3>
            <Wallet size={22} />
            Informações de pagamento
          </h3>

          <div className="resumo-valor">

            <span>Valor total</span>

            <strong>
              {formatarMoeda(valores.valorTotal)}
            </strong>

          </div>

          <div className="resumo-valor">

            <span>
              Pagamento antecipado
              ({valores.percentual}%)
            </span>

            <strong className="valor-dourado">
              {formatarMoeda(valores.valorAntecipado)}
            </strong>

          </div>

          <div className="resumo-valor">

            <span>Valor restante</span>

            <strong>
              {formatarMoeda(valores.valorRestante)}
            </strong>

          </div>

          {/* Barra de pagamento */}

          <div
            className="barra-pagamento"
            role="progressbar"
            aria-label="Percentual do pagamento antecipado"
            aria-valuenow={valores.percentual}
            aria-valuemin={0}
            aria-valuemax={100}
          >

            <div
              className="barra-pagamento-preenchimento"
              style={{
                width: `${valores.percentual}%`
              }}
            />

          </div>

          {/* Valor antecipado */}

          <div className="resumo-pagamento-agora">

            <span>Valor a pagar agora</span>

            <strong>
              {formatarMoeda(valores.valorAntecipado)}
            </strong>

            <p>
              O valor restante será pago
              no estabelecimento.
            </p>

          </div>

        </div>

      ) : (

        <div className="resumo-sem-servico">

          <Wallet size={30} />

          <p>
            Selecione um serviço para consultar
            os valores do agendamento.
          </p>

        </div>

      )}

      {/* Aviso sobre pagamento simulado */}

      <div className="resumo-aviso">

        <ShieldCheck size={22} />

        <p>
          Pagamento simulado para fins acadêmicos.
          Nenhuma cobrança real será realizada.
        </p>

      </div>

    </aside>
  );
}

export default ResumoAgendamento;
