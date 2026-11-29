/* ========================================
   YM BARBER CONCEPT
   Funções auxiliares de comandas digitais
======================================== */

import { statusPedido } from '../data/produtos';

// ========================================
// TRATAMENTO DE VALORES MONETÁRIOS
// ========================================

function paraCentavos(valor) {

  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero < 0) {
    return 0;
  }

  return Math.round(numero * 100);

}

// ========================================
// GERAÇÃO DE CÓDIGOS
// ========================================

export function gerarCodigoComanda() {

  return `YM-CMD-${crypto.randomUUID().toUpperCase()}`;

}

export function gerarCodigoPedido() {

  return `YM-PED-${crypto.randomUUID().toUpperCase()}`;

}

// ========================================
// FORMATAÇÃO MONETÁRIA
// ========================================

export function formatarMoeda(valor) {

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(paraCentavos(valor) / 100);

}

// ========================================
// FORMATAÇÃO DE DATA E HORA
// ========================================

export function formatarDataHora(valor) {

  if (!valor) {
    return 'Não informado';
  }

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return 'Data inválida';
  }

  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

}

// ========================================
// VALIDAÇÃO DE QUANTIDADE
// ========================================

export function validarQuantidade(quantidade) {

  const numero = Number(quantidade);

  return (
    Number.isSafeInteger(numero) &&
    numero > 0
  );

}

// ========================================
// SUBTOTAL DOS SERVIÇOS
// ========================================

export function calcularSubtotalServicos(
  servicos = []
) {

  const totalCentavos = servicos.reduce(
    (total, servico) =>
      total + paraCentavos(servico.valor),
    0
  );

  return totalCentavos / 100;

}

// ========================================
// SUBTOTAL DOS PRODUTOS ENTREGUES
// ========================================

export function calcularSubtotalProdutos(
  pedidos = []
) {

  const totalCentavos = pedidos
    .filter(pedido =>
      pedido.status === statusPedido.ENTREGUE
    )
    .reduce((total, pedido) => {

      if (!validarQuantidade(pedido.quantidade)) {
        return total;
      }

      return total +
        paraCentavos(pedido.precoUnitario) *
        Number(pedido.quantidade);

    }, 0);

  return totalCentavos / 100;

}

// ========================================
// VALOR DOS PEDIDOS PENDENTES
// ========================================

export function calcularPedidosPendentes(
  pedidos = []
) {

  const totalCentavos = pedidos
    .filter(pedido =>
      [
        statusPedido.SOLICITADO,
        statusPedido.EM_PREPARACAO
      ].includes(pedido.status)
    )
    .reduce((total, pedido) => {

      if (!validarQuantidade(pedido.quantidade)) {
        return total;
      }

      return total +
        paraCentavos(pedido.precoUnitario) *
        Number(pedido.quantidade);

    }, 0);

  return totalCentavos / 100;

}

// ========================================
// TOTAL DA COMANDA
// ========================================

export function calcularTotalComanda(
  comanda = {}
) {

  const subtotalServicos =
    calcularSubtotalServicos(
      comanda.servicos || []
    );

  const subtotalProdutos =
    calcularSubtotalProdutos(
      comanda.pedidos || []
    );

  return (
    paraCentavos(subtotalServicos) +
    paraCentavos(subtotalProdutos)
  ) / 100;

}

// ========================================
// TOTAL DOS PAGAMENTOS REGISTRADOS
// ========================================

export function calcularTotalPago(
  pagamentos = []
) {

  const totalCentavos = pagamentos
    .filter(pagamento =>
      pagamento.status === 'Confirmado'
    )
    .reduce(
      (total, pagamento) =>
        total + paraCentavos(pagamento.valor),
      0
    );

  return totalCentavos / 100;

}

// ========================================
// SALDO PENDENTE DA COMANDA
// ========================================

export function calcularSaldoComanda(
  comanda = {}
) {

  const total = calcularTotalComanda(comanda);

  const totalPago = calcularTotalPago(
    comanda.pagamentos || []
  );

  return Math.max(
    0,
    paraCentavos(total) -
    paraCentavos(totalPago)
  ) / 100;

}

// ========================================
// RESUMO FINANCEIRO DA COMANDA
// ========================================

export function calcularResumoComanda(
  comanda = {}
) {

  const subtotalServicos =
    calcularSubtotalServicos(
      comanda.servicos || []
    );

  const subtotalProdutos =
    calcularSubtotalProdutos(
      comanda.pedidos || []
    );

  const pedidosPendentes =
    calcularPedidosPendentes(
      comanda.pedidos || []
    );

  const total =
    calcularTotalComanda(comanda);

  const totalPago =
    calcularTotalPago(
      comanda.pagamentos || []
    );

  const saldo =
    calcularSaldoComanda(comanda);

  const valorExcedente = Math.max(
    0,
    paraCentavos(totalPago) -
    paraCentavos(total)
  ) / 100;

  return {
    subtotalServicos,
    subtotalProdutos,
    pedidosPendentes,
    total,
    totalPago,
    saldo,
    valorExcedente,
    quitada: total > 0 && saldo === 0
  };

}

// ========================================
// SITUAÇÃO DO ESTOQUE
// ========================================

export function obterSituacaoEstoque(produto) {

  const estoque = Number(produto.estoque);

  const estoqueMinimo =
    Number(produto.estoqueMinimo);

  if (!produto.ativo) {
    return {
      status: 'Inativo',
      classe: 'inativo',
      disponivel: false
    };
  }

  if (!Number.isFinite(estoque) || estoque <= 0) {
    return {
      status: 'Sem estoque',
      classe: 'sem-estoque',
      disponivel: false
    };
  }

  if (estoque <= estoqueMinimo) {
    return {
      status: 'Estoque baixo',
      classe: 'estoque-baixo',
      disponivel: true
    };
  }

  return {
    status: 'Disponível',
    classe: 'disponivel',
    disponivel: true
  };

}

// ========================================
// VALIDAR DISPONIBILIDADE DO PRODUTO
// ========================================

export function verificarDisponibilidade(
  produto,
  quantidade
) {

  if (!produto || !produto.ativo) {
    return {
      sucesso: false,
      mensagem: 'Produto indisponível.'
    };
  }

  if (!validarQuantidade(quantidade)) {
    return {
      sucesso: false,
      mensagem: 'Informe uma quantidade válida.'
    };
  }

  const estoque = Number(produto.estoque);

  if (
    !Number.isFinite(estoque) ||
    estoque < Number(quantidade)
  ) {
    return {
      sucesso: false,
      mensagem: 'Quantidade insuficiente em estoque.'
    };
  }

  return {
    sucesso: true,
    mensagem: 'Produto disponível.'
  };

}
