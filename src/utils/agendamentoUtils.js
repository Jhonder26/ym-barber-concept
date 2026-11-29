/* ========================================
   YM BARBER CONCEPT
   Utilitários de agendamento
======================================== */

import {
  horariosFuncionamento,
  configuracoesAgendamento,
  statusAgendamento
} from '../data/horarios';

// Converter horário em minutos

export function horarioParaMinutos(horario) {
  const [horas, minutos] = horario.split(':').map(Number);

  return horas * 60 + minutos;
}

// Converter minutos em horário

export function minutosParaHorario(totalMinutos) {
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;

  return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;
}

// Calcular horário de término

export function calcularHorarioFinal(horario, duracao) {
  const inicio = horarioParaMinutos(horario);

  return minutosParaHorario(inicio + Number(duracao));
}

// Formatar data local

export function formatarDataLocal(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

// Obter a data de hoje

export function obterDataHoje() {
  return formatarDataLocal();
}

// Obter a data máxima de agendamento

export function obterDataLimite() {
  const data = new Date();

  data.setDate(
    data.getDate() +
    configuracoesAgendamento.limiteDiasAgendamento
  );

  return formatarDataLocal(data);
}

// Formatar data para exibição

export function formatarDataBrasileira(data) {
  if (!data) return '';

  const [ano, mes, dia] = data.split('-');

  return `${dia}/${mes}/${ano}`;
}

// Verificar funcionamento da barbearia

export function obterFuncionamento(data) {
  const dataSelecionada = new Date(`${data}T12:00:00`);
  const diaSemana = dataSelecionada.getDay();

  return horariosFuncionamento[diaSemana];
}

// Validar a data selecionada

export function dataValida(data) {
  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  const dataSelecionada = new Date(`${data}T12:00:00`);

  if (
    Number.isNaN(dataSelecionada.getTime()) ||
    formatarDataLocal(dataSelecionada) !== data
  ) {
    return false;
  }

  if (data < obterDataHoje()) {
    return false;
  }

  if (data > obterDataLimite()) {
    return false;
  }

  const funcionamento = obterFuncionamento(data);

  return Boolean(funcionamento?.aberto);
}

// Verificar antecedência mínima

export function horarioComAntecedencia(data, horario) {
  const dataHorario = new Date(`${data}T${horario}:00`);

  const antecedencia =
    configuracoesAgendamento.antecedenciaMinimaHoras *
    60 *
    60 *
    1000;

  return dataHorario.getTime() >= Date.now() + antecedencia;
}

// Verificar conflitos de horários

export function existeConflito({
  data,
  horario,
  duracao,
  barbeiroId,
  agendamentos = []
}) {
  const inicioNovo = horarioParaMinutos(horario);
  const fimNovo = inicioNovo + Number(duracao);

  return agendamentos.some((agendamento) => {
    const mesmoBarbeiro =
      Number(agendamento.barbeiroId) === Number(barbeiroId);

    const mesmaData = agendamento.data === data;

    const statusBloqueados = [
      statusAgendamento.CONFIRMADO,
      statusAgendamento.EM_ATENDIMENTO,
      statusAgendamento.CONCLUIDO
    ];

    const ocupaHorario = statusBloqueados.includes(
      agendamento.status
    );

    if (!mesmoBarbeiro || !mesmaData || !ocupaHorario) {
      return false;
    }

    const inicioExistente = horarioParaMinutos(
      agendamento.horario
    );

    const fimExistente =
      inicioExistente + Number(agendamento.duracao);

    return (
      inicioNovo < fimExistente &&
      fimNovo > inicioExistente
    );
  });
}

// Gerar horários disponíveis

export function gerarHorariosDisponiveis({
  data,
  duracao,
  barbeiroId,
  agendamentos = []
}) {
  const duracaoServico = Number(duracao);

  if (
    !dataValida(data) ||
    !barbeiroId ||
    !Number.isFinite(duracaoServico) ||
    duracaoServico <= 0
  ) {
    return [];
  }

  const funcionamento = obterFuncionamento(data);

  const abertura = horarioParaMinutos(
    funcionamento.abertura
  );

  const fechamento = horarioParaMinutos(
    funcionamento.fechamento
  );

  const intervalo =
    configuracoesAgendamento.intervaloMinutos;

  const horarios = [];

  for (
    let inicio = abertura;
    inicio + duracaoServico <= fechamento;
    inicio += intervalo
  ) {
    const horario = minutosParaHorario(inicio);

    const antecedenciaValida =
      horarioComAntecedencia(data, horario);

    const conflito = existeConflito({
      data,
      horario,
      duracao: duracaoServico,
      barbeiroId,
      agendamentos
    });

    horarios.push({
      horario,
      horarioFinal: calcularHorarioFinal(
        horario,
        duracaoServico
      ),
      disponivel: antecedenciaValida && !conflito
    });
  }

  return horarios;
}

// Calcular valores do pagamento

export function calcularPagamento(preco) {
  const valorTotal = Number(preco);

  if (!Number.isFinite(valorTotal) || valorTotal < 0) {
    throw new Error('Valor do serviço inválido.');
  }

  const percentual =
    configuracoesAgendamento.percentualAntecipado;

  const valorAntecipado = Number(
    ((valorTotal * percentual) / 100).toFixed(2)
  );

  const valorRestante = Number(
    (valorTotal - valorAntecipado).toFixed(2)
  );

  return {
    valorTotal,
    valorAntecipado,
    valorRestante,
    percentual
  };
}

// Formatar valores monetários

export function formatarMoeda(valor) {
  return Number(valor).toLocaleString(
    configuracoesAgendamento.idioma,
    {
      style: 'currency',
      currency: configuracoesAgendamento.moeda
    }
  );
}

// Gerar código de agendamento

export function gerarCodigoAgendamento() {
  const identificador = crypto.randomUUID();

  return `YM-AG-${identificador.toUpperCase()}`;
}
