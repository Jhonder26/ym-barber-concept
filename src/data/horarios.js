/* ========================================
   YM BARBER CONCEPT
   Configurações de agendamento
======================================== */

// Horários de funcionamento da barbearia

export const horariosFuncionamento = {
  0: {
    dia: 'Domingo',
    aberto: false,
    abertura: null,
    fechamento: null
  },

  1: {
    dia: 'Segunda-feira',
    aberto: true,
    abertura: '09:00',
    fechamento: '20:00'
  },

  2: {
    dia: 'Terça-feira',
    aberto: true,
    abertura: '09:00',
    fechamento: '20:00'
  },

  3: {
    dia: 'Quarta-feira',
    aberto: true,
    abertura: '09:00',
    fechamento: '20:00'
  },

  4: {
    dia: 'Quinta-feira',
    aberto: true,
    abertura: '09:00',
    fechamento: '20:00'
  },

  5: {
    dia: 'Sexta-feira',
    aberto: true,
    abertura: '09:00',
    fechamento: '20:00'
  },

  6: {
    dia: 'Sábado',
    aberto: true,
    abertura: '09:00',
    fechamento: '18:00'
  }
};

// Regras de agendamento

export const configuracoesAgendamento = {
  intervaloMinutos: 15,
  antecedenciaMinimaHoras: 1,
  limiteDiasAgendamento: 30,
  percentualAntecipado: 50,
  moeda: 'BRL',
  idioma: 'pt-BR'
};

// Métodos de pagamento simulados

export const formasPagamento = [
  {
    id: 'pix',
    nome: 'PIX',
    descricao: 'Pagamento instantâneo simulado'
  },
  {
    id: 'credito',
    nome: 'Cartão de crédito',
    descricao: 'Pagamento com crédito simulado'
  },
  {
    id: 'debito',
    nome: 'Cartão de débito',
    descricao: 'Pagamento com débito simulado'
  }
];

// Status dos agendamentos

export const statusAgendamento = {
  CONFIRMADO: 'Confirmado',
  EM_ATENDIMENTO: 'Em atendimento',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
  NAO_COMPARECEU: 'Não compareceu'
};

// Status dos pagamentos

export const statusPagamento = {
  PENDENTE: 'Pendente',
  PARCIAL: 'Parcialmente pago',
  PAGO: 'Pago',
  ESTORNADO: 'Estornado'
};
