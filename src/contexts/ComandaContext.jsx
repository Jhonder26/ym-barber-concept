/* ========================================
   YM BARBER CONCEPT
   Contexto global de comandas digitais
======================================== */

import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

import { useAuth } from './AuthContext';
import { registrarEventoAuditoria } from '../utils/auditoriaUtils';

import {
  useAgendamento
} from './AgendamentoContext';

import produtosIniciais, {
  statusComanda,
  statusPedido,
  finalidadesProdutos
} from '../data/produtos';

import {
  statusAgendamento,
  statusPagamento,
  formasPagamento
} from '../data/horarios';

import {
  gerarCodigoComanda,
  gerarCodigoPedido,
  calcularResumoComanda,
  validarQuantidade,
  verificarDisponibilidade
} from '../utils/comandaUtils';

const ComandaContext = createContext(null);

const CHAVE_STORAGE = 'ym_sistema_comandas';

// ========================================
// CARREGAMENTO DOS DADOS
// ========================================

function carregarDados() {

  const dadosIniciais = {
    comandas: [],
    produtos: produtosIniciais,
    movimentacoes: []
  };

  try {

    const dados = localStorage.getItem(
      CHAVE_STORAGE
    );

    if (!dados) {
      return dadosIniciais;
    }

    const resultado = JSON.parse(dados);

    if (
      !Array.isArray(resultado.comandas) ||
      !Array.isArray(resultado.produtos) ||
      !Array.isArray(resultado.movimentacoes)
    ) {
      return dadosIniciais;
    }

    return resultado;

  } catch {

    return dadosIniciais;

  }

}

// ========================================
// RESPOSTAS PADRONIZADAS
// ========================================

function sucesso(mensagem, dados = {}) {

  return {
    sucesso: true,
    mensagem,
    ...dados
  };

}

function falha(mensagem) {

  return {
    sucesso: false,
    mensagem
  };

}

// ========================================
// PROVIDER
// ========================================

export function ComandaProvider({ children }) {

  const { usuario } = useAuth();

  const {
    agendamentos,
    registrarPagamentoRestante
  } = useAgendamento();

  const [dados, setDados] = useState(
    carregarDados
  );

  const [erroArmazenamento,
    setErroArmazenamento] = useState('');

  const {
    comandas,
    produtos,
    movimentacoes
  } = dados;

  // Persistência antes de confirmar a operação.
  useEffect(() => {
    function sincronizar(evento) {
      if (evento.key === CHAVE_STORAGE || evento.key === null) {
        setDados(carregarDados());
      }
    }
    window.addEventListener('storage', sincronizar);
    return () => window.removeEventListener('storage', sincronizar);
  }, []);

  function salvarDados(atualizar) {
    try {
      const novosDados = atualizar(carregarDados());
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(novosDados));
      setDados(novosDados);
      setErroArmazenamento('');
      return true;
    } catch {
      setErroArmazenamento('Não foi possível salvar os dados das comandas.');
      return false;
    }
  }

  function auditar(categoria, acao, descricao, referencia) {
    registrarEventoAuditoria({ usuario, categoria, acao, descricao, referencia });
  }

  // ======================================
  // PERMISSÕES
  // ======================================

  function possuiAcessoOperacional() {

    return [
      'admin',
      'funcionario'
    ].includes(usuario?.perfil);

  }

  function podeVisualizarComanda(comanda) {

    if (!usuario || !comanda) {
      return false;
    }

    if (possuiAcessoOperacional()) {
      return true;
    }

    if (usuario.perfil === 'cliente') {
      return comanda.clienteId === usuario.id;
    }

    if (usuario.perfil === 'barbeiro') {
      return comanda.barbeiroId ===
        usuario.barbeiroId;
    }

    return false;

  }

  // ======================================
  // CONSULTAR PRODUTOS PARA VENDA
  // ======================================

  function obterProdutosVenda() {

    return produtos
      .filter(produto =>
        produto.ativo &&
        produto.finalidade ===
          finalidadesProdutos.VENDA
      )
      .map(produto => {

        const quantidadeReservada = comandas
          .flatMap(comanda => comanda.pedidos)
          .filter(pedido =>
            pedido.produtoId === produto.id &&
            [
              statusPedido.SOLICITADO,
              statusPedido.EM_PREPARACAO
            ].includes(pedido.status)
          )
          .reduce(
            (total, pedido) =>
              total + pedido.quantidade,
            0
          );

        return {
          ...produto,
          estoque: Math.max(
            0,
            produto.estoque - quantidadeReservada
          )
        };

      });

  }

  // ======================================
  // CONSULTAR COMANDAS
  // ======================================

  function obterComandasCliente() {

    if (usuario?.perfil !== 'cliente') {
      return [];
    }

    return comandas.filter(comanda =>
      comanda.clienteId === usuario.id
    );

  }

  function obterComandaAberta() {

    return obterComandasCliente().find(
      comanda =>
        [
          statusComanda.ABERTA,
          statusComanda.AGUARDANDO_PAGAMENTO
        ].includes(comanda.status)
    ) || null;

  }

  function obterComandaPorId(id) {

    const comanda = comandas.find(
      item => item.id === id
    );

    return podeVisualizarComanda(comanda)
      ? comanda
      : null;

  }

  // ======================================
  // ABERTURA DE COMANDA
  // ======================================


    function registrarMovimentacao({
        produtoId,
        quantidade,
        tipo,
        motivo
    }) {

        if (!possuiAcessoOperacional()) {
            return falha("Acesso não autorizado.");
        }

        const produto = dados.produtos.find(
            (item) => item.id === Number(produtoId)
        );

        const total = Number(quantidade);

        if (!produto || !produto.ativo) {
            return falha("Produto indisponível.");
        }

        if (!Number.isSafeInteger(total) || total <= 0) {
            return falha("Informe uma quantidade válida.");
        }

        if (!["Entrada", "Saída"].includes(tipo)) {
            return falha("Tipo de movimentação inválido.");
        }

        const motivoRegistro = String(motivo || "").trim();

        if (motivoRegistro.length < 3) {
            return falha("Informe o motivo da movimentação.");
        }

        if (
            motivoRegistro === "Consumo interno" &&
            produto.finalidade !== finalidadesProdutos.INTERNO
        ) {
            return falha("Produto não destinado ao consumo interno.");
        }

        const quantidadeReservada = dados.comandas.reduce(
            (acumulado, comanda) =>
                acumulado + comanda.pedidos
                    .filter(
                        (pedido) =>
                            pedido.produtoId === produto.id &&
                            (
                                pedido.status === statusPedido.SOLICITADO ||
                                pedido.status === statusPedido.EM_PREPARACAO
                            )
                    )
                    .reduce(
                        (soma, pedido) => soma + pedido.quantidade,
                        0
                    ),
            0
        );

        const disponivel = produto.estoque - quantidadeReservada;

        if (tipo === "Saída" && total > disponivel) {
            return falha("Quantidade insuficiente em estoque.");
        }

        const movimentacao = {
            id: crypto.randomUUID(),
            produtoId: produto.id,
            produtoNome: produto.nome,
            tipo,
            motivo: motivoRegistro,
            quantidade: total,
            custoUnitario: produto.custo,
            responsavelId: usuario.id,
            responsavelNome: usuario.nome,
            data: new Date().toISOString()
        };

        if (!salvarDados((anteriores) => ({

            ...anteriores,

            produtos: anteriores.produtos.map(
                (item) =>
                    item.id === produto.id
                        ? {
                            ...item,
                            estoque: tipo === "Entrada"
                                ? item.estoque + total
                                : item.estoque - total
                        }
                        : item
            ),

            movimentacoes: [
                ...anteriores.movimentacoes,
                movimentacao
            ]

        }))) {
      return falha("Não foi possível salvar a operação.");
    }
    auditar(motivoRegistro === "Consumo interno" ? "Consumo interno" : "Estoque", "Movimentação registrada", `${tipo}: ${total} unidade(s) de ${produto.nome}. Motivo: ${motivoRegistro}.`, movimentacao.id);

        return sucesso(
            "Movimentação registrada com sucesso!",
            { movimentacao }
        );

    }

    function registrarConsumoInterno(produtoId, quantidade) {

        return registrarMovimentacao({
            produtoId,
            quantidade,
            tipo: "Saída",
            motivo: "Consumo interno"
        });

    }

  function abrirComanda(agendamentoId) {

    if (!possuiAcessoOperacional()) {
      return falha('Acesso não autorizado.');
    }

    const agendamento = agendamentos.find(
      item => item.id === agendamentoId
    );

    if (!agendamento) {
      return falha('Agendamento não encontrado.');
    }

    if (
      ![
        statusAgendamento.CONFIRMADO,
        statusAgendamento.EM_ATENDIMENTO
      ].includes(agendamento.status)
    ) {
      return falha(
        'Este agendamento não permite abertura de comanda.'
      );
    }

    const comandaExistente = comandas.find(
      item =>
        item.agendamentoId === agendamentoId
    );

    if (comandaExistente) {
      return falha(
        'Já existe uma comanda para este agendamento.'
      );
    }

    const clienteComComanda = comandas.some(
      item =>
        item.clienteId === agendamento.clienteId &&
        [
          statusComanda.ABERTA,
          statusComanda.AGUARDANDO_PAGAMENTO
        ].includes(item.status)
    );

    if (clienteComComanda) {
      return falha(
        'O cliente já possui uma comanda em andamento.'
      );
    }

    const pagamentos = [];

    if (
      [
        statusPagamento.PARCIAL,
        statusPagamento.PAGO
      ].includes(agendamento.statusPagamento)
    ) {

      pagamentos.push({
        id: crypto.randomUUID(),
        origem: 'agendamento',
        referencia: agendamento.id,
        tipo: 'Antecipado',
        valor: agendamento.valorAntecipado,
        formaPagamento: agendamento.formaPagamento,
        status: 'Confirmado',
        simulado: true,
        data: agendamento.criadoEm
      });

    }

    if (
      agendamento.statusPagamento ===
        statusPagamento.PAGO &&
      agendamento.valorTotal >
        agendamento.valorAntecipado
    ) {

      pagamentos.push({
        id: crypto.randomUUID(),
        origem: 'agendamento',
        referencia: agendamento.id,
        tipo: 'Complementar',
        valor:
          agendamento.valorTotal -
          agendamento.valorAntecipado,
        formaPagamento: 'Não informada',
        status: 'Confirmado',
        simulado: true,
        data:
          agendamento.pagamentoFinalEm ||
          new Date().toISOString()
      });

    }

    const agora = new Date().toISOString();

    const novaComanda = {

      id: crypto.randomUUID(),

      codigo: gerarCodigoComanda(),

      agendamentoId: agendamento.id,

      clienteId: agendamento.clienteId,

      clienteNome: agendamento.clienteNome,

      barbeiroId: agendamento.barbeiroId,

      barbeiroNome: agendamento.barbeiroNome,

      status: statusComanda.ABERTA,

      servicos: [
        {
          id: crypto.randomUUID(),
          servicoId: agendamento.servicoId,
          nome: agendamento.servicoNome,
          valor: agendamento.valorTotal
        }
      ],

      pedidos: [],

      pagamentos,

      abertaPor: usuario.id,

      abertaEm: agora,

      atualizadaEm: agora,

      fechadaEm: null

    };

    if (!salvarDados(anterior => ({
      ...anterior,
      comandas: [
        ...anterior.comandas,
        novaComanda
      ]
    }))) {
      return falha("Não foi possível salvar a operação.");
    }
    auditar("Comandas", "Comanda aberta", `Comanda ${novaComanda.codigo} aberta para ${novaComanda.clienteNome}.`, novaComanda.id);

    return sucesso(
      'Comanda aberta com sucesso!',
      { comanda: novaComanda }
    );

  }

  // ======================================
  // SOLICITAR PRODUTO
  // ======================================

  function solicitarProduto({
    comandaId,
    produtoId,
    quantidade = 1,
    maiorDeIdade = false
  }) {

    const comanda = obterComandaPorId(
      comandaId
    );

    if (
      !comanda ||
      !(
        usuario?.perfil === 'cliente' ||
        possuiAcessoOperacional()
      )
    ) {
      return falha('Acesso não autorizado.');
    }

    if (comanda.status !== statusComanda.ABERTA) {
      return falha(
        'A comanda não está disponível para novos pedidos.'
      );
    }

    const produto = obterProdutosVenda().find(
      item => item.id === Number(produtoId)
    );

    const disponibilidade =
      verificarDisponibilidade(
        produto,
        quantidade
      );

    if (!disponibilidade.sucesso) {
      return disponibilidade;
    }

    if (
      produto.restrito18 &&
      maiorDeIdade !== true
    ) {
      return falha(
        'Confirme a maioridade para solicitar este produto.'
      );
    }

    const agora = new Date().toISOString();

    const novoPedido = {

      id: crypto.randomUUID(),

      codigo: gerarCodigoPedido(),

      produtoId: produto.id,

      produtoNome: produto.nome,

      categoria: produto.categoria,

      quantidade: Number(quantidade),

      precoUnitario: produto.preco,

      restrito18: produto.restrito18,

      maioridadeDeclarada:
        produto.restrito18
          ? maiorDeIdade === true
          : false,

      status: statusPedido.SOLICITADO,

      solicitadoPor: usuario.id,

      solicitadoEm: agora,

      atualizadoEm: agora,

      entregueEm: null

    };

    if (!salvarDados(anterior => ({
      ...anterior,
      comandas: anterior.comandas.map(item =>
        item.id === comandaId
          ? {
              ...item,
              pedidos: [
                ...item.pedidos,
                novoPedido
              ],
              atualizadaEm: agora
            }
          : item
      )
    }))) {
      return falha("Não foi possível salvar a operação.");
    }
    auditar("Pedidos", "Pedido solicitado", `${novoPedido.quantidade} unidade(s) de ${novoPedido.produtoNome}.`, novoPedido.id);

    return sucesso(
      'Pedido solicitado com sucesso!',
      { pedido: novoPedido }
    );

  }

  // ======================================
  // ATUALIZAR STATUS DO PEDIDO
  // ======================================

  function atualizarStatusPedido(
    comandaId,
    pedidoId,
    novoStatus,
    maioridadeVerificada = false
  ) {

    const comanda = obterComandaPorId(
      comandaId
    );

    if (!comanda) {
      return falha('Comanda não encontrada.');
    }

    if (comanda.status !== statusComanda.ABERTA) {
      return falha('A comanda não está aberta.');
    }

    const pedido = comanda.pedidos.find(
      item => item.id === pedidoId
    );

    if (!pedido) {
      return falha('Pedido não encontrado.');
    }

    const cancelamentoCliente =
      usuario?.perfil === 'cliente' &&
      pedido.status === statusPedido.SOLICITADO &&
      novoStatus === statusPedido.CANCELADO;

    if (
      !possuiAcessoOperacional() &&
      !cancelamentoCliente
    ) {
      return falha('Acesso não autorizado.');
    }

    const transicoes = {

      [statusPedido.SOLICITADO]: [
        statusPedido.EM_PREPARACAO,
        statusPedido.CANCELADO
      ],

      [statusPedido.EM_PREPARACAO]: [
        statusPedido.ENTREGUE,
        statusPedido.CANCELADO
      ],

      [statusPedido.ENTREGUE]: [],

      [statusPedido.CANCELADO]: []

    };

    if (
      !transicoes[pedido.status]?.includes(
        novoStatus
      )
    ) {
      return falha(
        'Alteração de status não permitida.'
      );
    }

    const entrega =
      novoStatus === statusPedido.ENTREGUE;

    const produto = produtos.find(
      item => item.id === pedido.produtoId
    );

    if (entrega) {

      if (
        pedido.restrito18 &&
        maioridadeVerificada !== true
      ) {
        return falha(
          'A equipe deve verificar a maioridade antes da entrega.'
        );
      }

      if (
        !produto ||
        produto.estoque < pedido.quantidade
      ) {
        return falha(
          'Estoque insuficiente para realizar a entrega.'
        );
      }

    }

    const agora = new Date().toISOString();

    const movimentacao = entrega
      ? {
          id: crypto.randomUUID(),
          produtoId: produto.id,
          produtoNome: produto.nome,
          tipo: 'Saída',
          motivo: 'Consumo do cliente',
          quantidade: pedido.quantidade,
          custoUnitario: produto.custo,
          comandaId,
          pedidoId,
          responsavelId: usuario.id,
          data: agora
        }
      : null;

    if (!salvarDados(anterior => ({

      ...anterior,

      comandas: anterior.comandas.map(item =>
        item.id === comandaId
          ? {
              ...item,
              atualizadaEm: agora,
              pedidos: item.pedidos.map(p =>
                p.id === pedidoId
                  ? {
                      ...p,
                      status: novoStatus,
                      atualizadoEm: agora,
                      entregueEm: entrega
                        ? agora
                        : p.entregueEm,
                      maioridadeVerificada:
                        entrega && p.restrito18
                          ? maioridadeVerificada
                          : false
                    }
                  : p
              )
            }
          : item
      ),

      produtos: entrega
        ? anterior.produtos.map(item =>
            item.id === pedido.produtoId
              ? {
                  ...item,
                  estoque:
                    item.estoque -
                    pedido.quantidade
                }
              : item
          )
        : anterior.produtos,

      movimentacoes: movimentacao
        ? [
            ...anterior.movimentacoes,
            movimentacao
          ]
        : anterior.movimentacoes

    }))) {
      return falha("Não foi possível salvar a operação.");
    }
    auditar("Pedidos", "Status do pedido atualizado", `${pedido.produtoNome}: ${pedido.status} → ${novoStatus}.`, pedido.id);
    if (movimentacao) auditar("Estoque", "Saída por entrega", `${pedido.quantidade} unidade(s) de ${pedido.produtoNome}.`, movimentacao.id);

    return sucesso(
      'Status do pedido atualizado com sucesso!'
    );

  }

  // ======================================
  // CANCELAR PEDIDO
  // ======================================

  function cancelarPedido(comandaId, pedidoId) {

    return atualizarStatusPedido(
      comandaId,
      pedidoId,
      statusPedido.CANCELADO
    );

  }

  // ======================================
  // SOLICITAR FECHAMENTO DA COMANDA
  // ======================================

  function solicitarFechamento(comandaId) {

    const comanda = obterComandaPorId(
      comandaId
    );

    if (
      !comanda ||
      !(
        usuario?.perfil === 'cliente' ||
        possuiAcessoOperacional()
      )
    ) {
      return falha('Acesso não autorizado.');
    }

    if (comanda.status !== statusComanda.ABERTA) {
      return falha('A comanda não está aberta.');
    }

    const possuiPedidosPendentes =
      comanda.pedidos.some(pedido =>
        [
          statusPedido.SOLICITADO,
          statusPedido.EM_PREPARACAO
        ].includes(pedido.status)
      );

    if (possuiPedidosPendentes) {
      return falha(
        'Existem pedidos aguardando atendimento.'
      );
    }

    if (!salvarDados(anterior => ({
      ...anterior,
      comandas: anterior.comandas.map(item =>
        item.id === comandaId
          ? {
              ...item,
              status:
                statusComanda.AGUARDANDO_PAGAMENTO,
              atualizadaEm:
                new Date().toISOString()
            }
          : item
      )
    }))) {
      return falha("Não foi possível salvar a operação.");
    }
    auditar("Comandas", "Fechamento solicitado", `Fechamento solicitado para ${comanda.codigo}.`, comanda.id);

    return sucesso(
      'Fechamento solicitado. Aguarde a recepção.'
    );

  }

  // ======================================
  // REABRIR COMANDA
  // ======================================

  function reabrirComanda(comandaId) {

    if (!possuiAcessoOperacional()) {
      return falha('Acesso não autorizado.');
    }

    const comanda = obterComandaPorId(
      comandaId
    );

    if (
      !comanda ||
      comanda.status !==
        statusComanda.AGUARDANDO_PAGAMENTO
    ) {
      return falha(
        'Esta comanda não pode ser reaberta.'
      );
    }

    if (!salvarDados(anterior => ({
      ...anterior,
      comandas: anterior.comandas.map(item =>
        item.id === comandaId
          ? {
              ...item,
              status: statusComanda.ABERTA,
              atualizadaEm:
                new Date().toISOString()
            }
          : item
      )
    }))) {
      return falha("Não foi possível salvar a operação.");
    }
    auditar("Comandas", "Comanda reaberta", `Comanda ${comanda.codigo} reaberta.`, comanda.id);

    return sucesso(
      'Comanda reaberta com sucesso!'
    );

  }

  // ======================================
  // REGISTRAR PAGAMENTO E FECHAR COMANDA
  // ======================================

  function fecharComanda(
    comandaId,
    formaPagamento,
    pagamentoConfirmado = false
  ) {

    if (!possuiAcessoOperacional()) {
      return falha('Acesso não autorizado.');
    }

    const comanda = obterComandaPorId(
      comandaId
    );

    if (
      !comanda ||
      comanda.status !==
        statusComanda.AGUARDANDO_PAGAMENTO
    ) {
      return falha(
        'A comanda não está aguardando pagamento.'
      );
    }

    const agendamento = agendamentos.find(
      item => item.id === comanda.agendamentoId
    );

    if (
      !agendamento ||
      agendamento.status !==
        statusAgendamento.CONCLUIDO
    ) {
      return falha(
        'O atendimento precisa ser concluído.'
      );
    }

    const possuiPendencias = comanda.pedidos.some(
      pedido =>
        [
          statusPedido.SOLICITADO,
          statusPedido.EM_PREPARACAO
        ].includes(pedido.status)
    );

    if (possuiPendencias) {
      return falha('Existem pedidos pendentes.');
    }

    const agora = new Date().toISOString();

    const pagamentos = [...comanda.pagamentos];

    // Evitar cobrança duplicada do serviço

    const valorServicoRegistrado = pagamentos
      .filter(item =>
        item.origem === 'agendamento' &&
        item.status === 'Confirmado'
      )
      .reduce(
        (total, item) => total + item.valor,
        0
      );

    if (
      agendamento.statusPagamento ===
        statusPagamento.PAGO
    ) {

      const diferenca = Math.max(
        0,
        Math.round(
          (
            agendamento.valorTotal -
            valorServicoRegistrado
          ) * 100
        ) / 100
      );

      if (diferenca > 0) {

        pagamentos.push({
          id: crypto.randomUUID(),
          origem: 'agendamento',
          referencia: agendamento.id,
          tipo: 'Complementar',
          valor: diferenca,
          formaPagamento: 'Não informada',
          status: 'Confirmado',
          simulado: true,
          data:
            agendamento.pagamentoFinalEm ||
            agora
        });

      }

    } else if (
      agendamento.statusPagamento !==
        statusPagamento.PARCIAL
    ) {

      return falha(
        'Verifique a situação financeira do agendamento.'
      );

    }

    const resumo = calcularResumoComanda({
      ...comanda,
      pagamentos
    });

    if (resumo.valorExcedente > 0) {
      return falha(
        'Existe um pagamento excedente. Verifique os valores.'
      );
    }

    if (resumo.saldo > 0) {

      const formaValida = formasPagamento.some(
        item => item.id === formaPagamento
      );

      if (
        !formaValida ||
        pagamentoConfirmado !== true
      ) {
        return falha(
          'Confirme o pagamento simulado do saldo.'
        );
      }

    }

    // Atualizar pagamento do agendamento

    if (
      agendamento.statusPagamento ===
        statusPagamento.PARCIAL
    ) {

      const valorRestante =
        Number(agendamento.valorRestante);

      if (
        !Number.isFinite(valorRestante) ||
        valorRestante < 0 ||
        valorRestante > resumo.saldo
      ) {
        return falha(
          'Existe uma divergência nos valores do serviço.'
        );
      }

      const resultado =
        registrarPagamentoRestante(
          agendamento.id
        );

      if (!resultado.sucesso) {
        return resultado;
      }

    }

    // Registrar pagamento final da comanda

    if (resumo.saldo > 0) {

      pagamentos.push({
        id: crypto.randomUUID(),
        origem: 'comanda',
        referencia: comanda.id,
        tipo: 'Pagamento final',
        valor: resumo.saldo,
        formaPagamento,
        status: 'Confirmado',
        simulado: true,
        data: agora
      });

    }

    const comandaFechada = {

      ...comanda,

      pagamentos,

      status: statusComanda.FECHADA,

      fechadaPor: usuario.id,

      fechadaEm: agora,

      atualizadaEm: agora

    };

    if (!salvarDados(anterior => ({
      ...anterior,
      comandas: anterior.comandas.map(item =>
        item.id === comandaId
          ? comandaFechada
          : item
      )
    }))) {
      return falha("Não foi possível salvar a operação.");
    }
    auditar("Comandas", "Comanda fechada", `Comanda ${comanda.codigo} fechada. Saldo liquidado: R$ ${resumo.saldo.toFixed(2)} (simulado).`, comanda.id);
    if (resumo.saldo > 0) auditar("Financeiro", "Pagamento final da comanda", `Pagamento simulado de R$ ${resumo.saldo.toFixed(2)}.`, comanda.id);

    return sucesso(
      'Comanda fechada com sucesso!',
      { comanda: comandaFechada }
    );

  }

  // ======================================
  // DADOS DISPONÍVEIS POR PERFIL
  // ======================================

  const comandasVisiveis = comandas.filter(
    podeVisualizarComanda
  );

  const produtosVisiveis =
    possuiAcessoOperacional()
      ? produtos
      : usuario?.perfil === 'barbeiro'
        ? produtos.filter(item =>
            item.finalidade ===
              finalidadesProdutos.PROFISSIONAL
          )
        : usuario?.perfil === 'cliente'
          ? obterProdutosVenda()
          : [];

  // ======================================
  // DISPONIBILIZAR CONTEXTO
  // ======================================

  return (
    <ComandaContext.Provider
      value={{

        comandas: comandasVisiveis,

        produtos: produtosVisiveis,

        movimentacoes:
          possuiAcessoOperacional()
            ? movimentacoes
            : [],

        erroArmazenamento,

        obterProdutosVenda,
        registrarMovimentacao,
registrarConsumoInterno,

        obterComandasCliente,

        obterComandaAberta,

        obterComandaPorId,

        abrirComanda,

        solicitarProduto,

        atualizarStatusPedido,

        cancelarPedido,

        solicitarFechamento,

        reabrirComanda,

        fecharComanda

      }}
    >

      {children}

    </ComandaContext.Provider>
  );

}

// ========================================
// HOOK PERSONALIZADO
// ========================================

export function useComanda() {

  const contexto = useContext(
    ComandaContext
  );

  if (!contexto) {

    throw new Error(
      'useComanda deve ser utilizado dentro de ComandaProvider.'
    );

  }

  return contexto;

}

export default ComandaContext;
