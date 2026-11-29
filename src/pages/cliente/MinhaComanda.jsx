/* ========================================
   YM BARBER CONCEPT
   Comanda digital do cliente
======================================== */

import { useState } from 'react';

import { Link } from 'react-router-dom';

import {
  Receipt,
  Scissors,
  UserRound,
  CalendarDays,
  ShoppingBag,
  Coffee,
  Clock,
  Wallet,
  History,
  CheckCircle,
  AlertCircle,
  XCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import {
  useComanda
} from '../../contexts/ComandaContext';

import {
  statusComanda,
  statusPedido
} from '../../data/produtos';

import {
  formatarMoeda,
  formatarDataHora,
  calcularResumoComanda
} from '../../utils/comandaUtils';

import ResumoComanda from '../../components/ResumoComanda';

// Classes dos estados das comandas

const classesComanda = {

  [statusComanda.ABERTA]: 'aberta',

  [statusComanda.AGUARDANDO_PAGAMENTO]:
    'aguardando-pagamento',

  [statusComanda.FECHADA]: 'fechada',

  [statusComanda.CANCELADA]: 'cancelada'

};

// Classes dos estados dos pedidos

const classesPedido = {

  [statusPedido.SOLICITADO]: 'solicitado',

  [statusPedido.EM_PREPARACAO]: 'em-preparacao',

  [statusPedido.ENTREGUE]: 'entregue',

  [statusPedido.CANCELADO]: 'cancelado'

};

function MinhaComanda() {

  const {
    obterComandaAberta,
    obterComandasCliente,
    cancelarPedido,
    solicitarFechamento,
    erroArmazenamento
  } = useComanda();

  // Estados da página

  const [comandaSelecionadaId,
    setComandaSelecionadaId] = useState(null);

  const [pedidoCancelamento,
    setPedidoCancelamento] = useState(null);

  const [confirmarFechamento,
    setConfirmarFechamento] = useState(false);

  const [mostrarHistorico,
    setMostrarHistorico] = useState(false);

  const [mensagem, setMensagem] = useState('');

  const [erro, setErro] = useState('');

  // Consultar comandas do cliente

  const comandas = obterComandasCliente();

  const comandaAberta = obterComandaAberta();

  const comandaSelecionada = comandas.find(
    item => item.id === comandaSelecionadaId
  );

  const comanda =
    comandaSelecionada || comandaAberta;

  // Histórico de comandas encerradas

  const historico = comandas
    .filter(item =>
      [
        statusComanda.FECHADA,
        statusComanda.CANCELADA
      ].includes(item.status)
    )
    .sort((a, b) =>
      new Date(b.abertaEm) -
      new Date(a.abertaEm)
    );

  // Verificar pedidos pendentes

  const pedidosPendentes =
    (comanda?.pedidos || []).filter(
      pedido =>
        [
          statusPedido.SOLICITADO,
          statusPedido.EM_PREPARACAO
        ].includes(pedido.status)
    );

  const comandaDisponivel =
    comanda?.status === statusComanda.ABERTA;

  // Limpar mensagens e confirmações

  function limparMensagens() {

    setMensagem('');
    setErro('');
    setPedidoCancelamento(null);
    setConfirmarFechamento(false);

  }

  // Selecionar comanda do histórico

  function visualizarComanda(id) {

    limparMensagens();

    setComandaSelecionadaId(id);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  // Voltar à comanda atual

  function voltarComandaAtual() {

    limparMensagens();

    setComandaSelecionadaId(null);

  }

  // Cancelar pedido solicitado

  function confirmarCancelamento(pedidoId) {

    setMensagem('');
    setErro('');

    if (!comanda) return;

    const resultado = cancelarPedido(
      comanda.id,
      pedidoId
    );

    if (!resultado.sucesso) {

      setErro(resultado.mensagem);

      return;

    }

    setPedidoCancelamento(null);

    setMensagem(
      'Pedido cancelado com sucesso!'
    );

  }

  // Solicitar fechamento da comanda

  function confirmarSolicitacaoFechamento() {

    setMensagem('');
    setErro('');

    if (!comanda) return;

    const resultado =
      solicitarFechamento(comanda.id);

    if (!resultado.sucesso) {

      setErro(resultado.mensagem);

      return;

    }

    setConfirmarFechamento(false);

    setMensagem(resultado.mensagem);

  }

  return (
    <div className="pagina-minha-comanda">

      {/* Cabeçalho da página */}

      <section className="cliente-boas-vindas">

        <div>

          <span className="etiqueta-secao">
            CONTROLE SUA EXPERIÊNCIA
          </span>

          <h1>Minha comanda</h1>

          <p>
            Acompanhe seus serviços,
            consumos e pagamentos.
          </p>

        </div>

        <Link
          to="/cliente/autoatendimento"
          className="botao-primario"
        >

          <Coffee size={20} />

          Autoatendimento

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

      {/* Navegação entre comandas */}

      {comandaSelecionadaId && (

        <button
          type="button"
          className="botao-secundario"
          onClick={voltarComandaAtual}
        >

          <Receipt size={19} />

          Voltar à comanda atual

        </button>

      )}

      {/* Conteúdo principal */}

      {comanda ? (

        <div className="grade-minha-comanda">

          <div className="comanda-conteudo">

            {/* Identificação da comanda */}

            <section className="comanda-identificacao">

              <div className="comanda-identificacao-topo">

                <div className="comanda-titulo">

                  <Receipt size={32} />

                  <div>

                    <h2>Comanda digital</h2>

                    <span className="comanda-codigo">

                      {comanda.codigo}

                    </span>

                  </div>

                </div>

                <span className={
                  `status-comanda ${
                    classesComanda[comanda.status] || ''
                  }`
                }>

                  {comanda.status}

                </span>

              </div>

              <div className="comanda-dados">

                <div>

                  <UserRound size={20} />

                  <span>Cliente</span>

                  <strong>

                    {comanda.clienteNome}

                  </strong>

                </div>

                <div>

                  <Scissors size={20} />

                  <span>Profissional</span>

                  <strong>

                    {comanda.barbeiroNome}

                  </strong>

                </div>

                <div>

                  <CalendarDays size={20} />

                  <span>Abertura</span>

                  <strong>

                    {formatarDataHora(
                      comanda.abertaEm
                    )}

                  </strong>

                </div>

                {comanda.fechadaEm && (

                  <div>

                    <Clock size={20} />

                    <span>Encerramento</span>

                    <strong>

                      {formatarDataHora(
                        comanda.fechadaEm
                      )}

                    </strong>

                  </div>

                )}

              </div>

            </section>

            {/* Serviços contratados */}

            <section className="comanda-servicos">

              <div className="cliente-secao-cabecalho">

                <h2>

                  <Scissors size={23} />

                  Serviços contratados

                </h2>

              </div>

              <div className="lista-servicos-comanda">

                {comanda.servicos.map(servico => (

                  <article
                    key={servico.id}
                    className="item-servico-comanda"
                  >

                    <div>

                      <Scissors size={23} />

                      <strong>

                        {servico.nome}

                      </strong>

                    </div>

                    <strong>

                      {formatarMoeda(servico.valor)}

                    </strong>

                  </article>

                ))}

              </div>

            </section>

            {/* Pedidos e consumos */}

            <section className="comanda-pedidos">

              <div className="cliente-secao-cabecalho">

                <h2>

                  <ShoppingBag size={23} />

                  Meus pedidos

                </h2>

                {comandaDisponivel && (

                  <Link to="/cliente/autoatendimento">

                    Adicionar consumo

                  </Link>

                )}

              </div>

              {comanda.pedidos.length > 0 ? (

                <div className="lista-pedidos-comanda">

                  {comanda.pedidos.map(pedido => (

                    <article
                      key={pedido.id}
                      className="card-pedido-comanda"
                    >

                      <div className="pedido-comanda-topo">

                        <div className="pedido-comanda-produto">

                          <ShoppingBag size={25} />

                          <div>

                            <h3>

                              {pedido.produtoNome}

                            </h3>

                            <span>

                              {pedido.categoria}

                            </span>

                          </div>

                        </div>

                        <span className={
                          `status-pedido ${
                            classesPedido[pedido.status] || ''
                          }`
                        }>

                          {pedido.status}

                        </span>

                      </div>

                      <div className="pedido-comanda-dados">

                        <p>

                          Quantidade:{' '}

                          <strong>

                            {pedido.quantidade}

                          </strong>

                        </p>

                        <p>

                          Valor unitário:{' '}

                          <strong>

                            {formatarMoeda(
                              pedido.precoUnitario
                            )}

                          </strong>

                        </p>

                        <p>

                          Solicitado em:{' '}

                          {formatarDataHora(
                            pedido.solicitadoEm
                          )}

                        </p>

                      </div>

                      <div className="pedido-comanda-total">

                        <span>

                          {pedido.status ===
                            statusPedido.CANCELADO
                              ? 'Valor cobrado'
                              : pedido.status ===
                                statusPedido.ENTREGUE
                                  ? 'Total cobrado'
                                  : 'Valor previsto'}

                        </span>

                        <strong>

                          {formatarMoeda(
                            pedido.status ===
                              statusPedido.CANCELADO
                                ? 0
                                : pedido.precoUnitario *
                                  pedido.quantidade
                          )}

                        </strong>

                      </div>

                      {pedido.status ===
                        statusPedido.ENTREGUE && (

                        <p className="pedido-entregue-info">

                          <CheckCircle size={17} />

                          Entregue em{' '}

                          {formatarDataHora(
                            pedido.entregueEm
                          )}

                        </p>

                      )}

                      {/* Cancelamento do pedido */}

                      {comandaDisponivel &&
                        pedido.status ===
                          statusPedido.SOLICITADO &&
                        pedidoCancelamento !==
                          pedido.id && (

                          <button
                            type="button"
                            className="botao-cancelar"
                            onClick={() => {

                              limparMensagens();

                              setPedidoCancelamento(
                                pedido.id
                              );

                            }}
                          >

                            <XCircle size={18} />

                            Cancelar pedido

                          </button>

                      )}

                      {comandaDisponivel &&
                        pedidoCancelamento ===
                          pedido.id &&
                        pedido.status ===
                          statusPedido.SOLICITADO && (

                          <div className="confirmar-cancelamento">

                            <AlertCircle size={24} />

                            <h3>Cancelar este pedido?</h3>

                            <p>
                              Nenhum valor será cobrado
                              pelo pedido cancelado.
                            </p>

                            <div className="cancelamento-acoes">

                              <button
                                type="button"
                                className="botao-secundario"
                                onClick={() =>
                                  setPedidoCancelamento(null)
                                }
                              >

                                Manter pedido

                              </button>

                              <button
                                type="button"
                                className="botao-cancelar"
                                onClick={() =>
                                  confirmarCancelamento(
                                    pedido.id
                                  )
                                }
                              >

                                Confirmar cancelamento

                              </button>

                            </div>

                          </div>

                      )}

                    </article>

                  ))}

                </div>

              ) : (

                <div className="cliente-estado-vazio">

                  <Coffee size={45} />

                  <h3>Nenhum consumo registrado</h3>

                  <p>
                    Seus pedidos aparecerão aqui.
                  </p>

                  {comandaDisponivel && (

                    <Link
                      to="/cliente/autoatendimento"
                      className="botao-primario"
                    >

                      <ShoppingBag size={19} />

                      Explorar produtos

                    </Link>

                  )}

                </div>

              )}

            </section>

            {/* Ações da comanda */}

            {comandaDisponivel && (

              <section className="comanda-acoes">

                <Link
                  to="/cliente/autoatendimento"
                  className="botao-primario"
                >

                  <Coffee size={20} />

                  Adicionar consumo

                </Link>

                {!confirmarFechamento && (

                  <button
                    type="button"
                    className="botao-secundario"
                    disabled={pedidosPendentes.length > 0}
                    onClick={() => {

                      limparMensagens();

                      setConfirmarFechamento(true);

                    }}
                  >

                    <Wallet size={20} />

                    Solicitar fechamento

                  </button>

                )}

                {pedidosPendentes.length > 0 && (

                  <p className="comanda-aviso-pendencias">

                    <Clock size={18} />

                    Aguarde a entrega ou o cancelamento
                    dos pedidos pendentes antes de
                    solicitar o fechamento.

                  </p>

                )}

                {confirmarFechamento && (

                  <div className="confirmar-fechamento-comanda">

                    <AlertCircle size={26} />

                    <h3>Solicitar fechamento?</h3>

                    <p>
                      Após a solicitação, novos pedidos
                      ficarão indisponíveis até que a
                      recepção finalize ou reabra
                      sua comanda.
                    </p>

                    <div className="cancelamento-acoes">

                      <button
                        type="button"
                        className="botao-secundario"
                        onClick={() =>
                          setConfirmarFechamento(false)
                        }
                      >

                        Voltar

                      </button>

                      <button
                        type="button"
                        className="botao-primario"
                        onClick={
                          confirmarSolicitacaoFechamento
                        }
                      >

                        Confirmar solicitação

                      </button>

                    </div>

                  </div>

                )}

              </section>

            )}

            {/* Comanda aguardando pagamento */}

            {comanda.status ===
              statusComanda.AGUARDANDO_PAGAMENTO && (

                <div className="comanda-aviso-pagamento">

                  <Wallet size={30} />

                  <div>

                    <h3>Aguardando pagamento</h3>

                    <p>
                      Sua solicitação foi registrada.
                      Aguarde a conferência e a
                      finalização pela recepção.
                    </p>

                  </div>

                </div>

            )}

            {/* Comanda encerrada */}

            {comanda.status ===
              statusComanda.FECHADA && (

                <div className="mensagem-sucesso">

                  <CheckCircle size={25} />

                  Comanda encerrada com sucesso.

                </div>

            )}

          </div>

          {/* Resumo financeiro */}

          <ResumoComanda comanda={comanda} />

        </div>

      ) : (

        <section className="cliente-estado-vazio">

          <Receipt size={60} />

          <h2>Nenhuma comanda aberta</h2>

          <p>
            Sua comanda será disponibilizada
            após a abertura pela recepção
            da YM Barber Concept.
          </p>

          <Link
            to="/cliente/agendamentos"
            className="botao-primario"
          >

            <CalendarDays size={20} />

            Meus agendamentos

          </Link>

        </section>

      )}

      {/* Histórico de comandas */}

      <section className="historico-comandas">

        <div className="cliente-secao-cabecalho">

          <h2>

            <History size={23} />

            Histórico de comandas

          </h2>

          <button
            type="button"
            className="botao-secundario"
            aria-expanded={mostrarHistorico}
            onClick={() =>
              setMostrarHistorico(anterior => !anterior)
            }
          >

            {mostrarHistorico ? (

              <>
                Ocultar
                <ChevronUp size={18} />
              </>

            ) : (

              <>
                Visualizar
                <ChevronDown size={18} />
              </>

            )}

          </button>

        </div>

        {mostrarHistorico && (

          historico.length > 0 ? (

            <div className="lista-historico-comandas">

              {historico.map(item => {

                const resumo =
                  calcularResumoComanda(item);

                return (
                  <article
                    key={item.id}
                    className="card-historico-comanda"
                  >

                    <Receipt size={28} />

                    <div>

                      <strong>{item.codigo}</strong>

                      <p>

                        {formatarDataHora(
                          item.abertaEm
                        )}

                      </p>

                      <span className={
                        `status-comanda ${
                          classesComanda[item.status] || ''
                        }`
                      }>

                        {item.status}

                      </span>

                    </div>

                    <strong>

                      {formatarMoeda(resumo.total)}

                    </strong>

                    <button
                      type="button"
                      className="botao-secundario"
                      onClick={() =>
                        visualizarComanda(item.id)
                      }
                    >

                      Ver detalhes

                    </button>

                  </article>
                );

              })}

            </div>

          ) : (

            <div className="cliente-estado-vazio">

              <History size={42} />

              <h3>Nenhuma comanda encerrada</h3>

              <p>
                Suas comandas anteriores
                aparecerão nesta seção.
              </p>

            </div>

          )

        )}

      </section>

      {/* Aviso acadêmico */}

      <div className="cliente-aviso-academico">

        <p>
          Ambiente acadêmico demonstrativo.
          Todos os consumos e pagamentos
          são simulados.
        </p>

      </div>

    </div>
  );

}

export default MinhaComanda;
