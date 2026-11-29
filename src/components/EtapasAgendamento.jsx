/* ========================================
   YM BARBER CONCEPT
   Indicador de etapas do agendamento
======================================== */

import {
  Scissors,
  UserRound,
  CalendarDays,
  ClipboardCheck,
  Wallet,
  CheckCircle,
  Check
} from 'lucide-react';

// Etapas do processo de agendamento

const etapas = [
  {
    id: 1,
    titulo: 'Serviço',
    icone: Scissors
  },
  {
    id: 2,
    titulo: 'Barbeiro',
    icone: UserRound
  },
  {
    id: 3,
    titulo: 'Data e horário',
    icone: CalendarDays
  },
  {
    id: 4,
    titulo: 'Revisão',
    icone: ClipboardCheck
  },
  {
    id: 5,
    titulo: 'Pagamento',
    icone: Wallet
  },
  {
    id: 6,
    titulo: 'Confirmação',
    icone: CheckCircle
  }
];

// Componente reutilizável

function EtapasAgendamento({ etapaAtual = 1 }) {

  const progresso =
    (etapaAtual / etapas.length) * 100;

  return (
    <section
      className="etapas-agendamento"
      aria-label="Progresso do agendamento"
    >

      <div className="etapas-informacao">

        <span>
          Etapa {etapaAtual} de {etapas.length}
        </span>

        <span>
          {Math.round(progresso)}% concluído
        </span>

      </div>

      <div
        className="barra-progresso-agendamento"
        role="progressbar"
        aria-label="Progresso do agendamento"
        aria-valuenow={Math.round(progresso)}
        aria-valuemin={0}
        aria-valuemax={100}
      >

        <div
          className="barra-progresso-preenchimento"
          style={{ width: `${progresso}%` }}
        />

      </div>

      <ol className="lista-etapas-agendamento">

        {etapas.map((etapa) => {

          const Icone = etapa.icone;

          const concluida =
            etapa.id < etapaAtual;

          const ativa =
            etapa.id === etapaAtual;

          const classe = concluida
            ? 'concluida'
            : ativa
              ? 'ativa'
              : 'pendente';

          return (
            <li
              key={etapa.id}
              className={`etapa-agendamento ${classe}`}
              aria-current={ativa ? 'step' : undefined}
            >

              <div className="etapa-icone">

                {concluida ? (
                  <Check size={23} />
                ) : (
                  <Icone size={23} />
                )}

              </div>

              <span className="etapa-titulo">
                {etapa.titulo}
              </span>

              <span className="etapa-status">

                {concluida
                  ? 'Concluída'
                  : ativa
                    ? 'Em andamento'
                    : 'Pendente'}

              </span>

            </li>
          );

        })}

      </ol>

    </section>
  );
}

export default EtapasAgendamento;
