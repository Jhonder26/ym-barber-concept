/* ========================================
   YM BARBER CONCEPT
   Resumo financeiro da comanda digital
======================================== */

import {
  Receipt,
  Scissors,
  ShoppingBag,
  Wallet,
  Clock,
  CheckCircle,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';

import {
  calcularResumoComanda,
  formatarMoeda,
  formatarDataHora
} from '../utils/comandaUtils';

import {
  formasPagamento
} from '../data/horarios';

function ResumoComanda({
  comanda,
  mostrarPagamentos = true
}) {

  // Verificar existência da comanda

  if (!comanda) {

    return (
      <aside className="resumo-comanda">

        <div className="cliente-estado-vazio">

          <Receipt size={45} />

          <h3>Nenhuma comanda disponível</h3>

          <p>
            Os valores serão apresentados
            após a abertura da comanda.
          </p>

        </div>

      </aside>
    );

  }

  // Calcular valores da comanda

  const resumo = calcularResumoComanda(comanda);

  // Calcular percentual de pagamento

  const percentualPago = resumo.total > 0
    ? Math.min(
        100,
        (resumo.totalPago / resumo.total) * 100
      )
    : 0;

  // Obter pagamentos confirmados

  const pagamentosConfirmados =
    (comanda.pagamentos || []).filter(
      pagamento =>
        pagamento.status === 'Confirmado'
    );

  // Identificar forma de pagamento

  function obterFormaPagamento(id) {

    return formasPagamento.find(
      item => item.id === id
    )?.nome || id || 'Não informada';

  }

  return (
    <aside
      className="resumo-comanda"
      aria-label="Resumo financeiro da comanda"
    >

      {/* Cabeçalho do resumo */}

      <div className="resumo-comanda-cabecalho">

        <div className="resumo-comanda-icone">

          <Receipt size={27} />

        </div>

        <div>

          <h2>Resumo financeiro</h2>

          <p>Detalhamento da comanda</p>

        </div>

      </div>

      {/* Subtotais */}

      <div className="resumo-comanda-valores">

        <div className="resumo-comanda-linha">

          <span>

            <Scissors size={18} />

            Subtotal dos serviços

          </span>

          <strong>

            {formatarMoeda(
              resumo.subtotalServicos
            )}

          </strong>

        </div>

        <div className="resumo-comanda-linha">

          <span>

            <ShoppingBag size={18} />

            Produtos entregues

          </span>

          <strong>

            {formatarMoeda(
              resumo.subtotalProdutos
            )}

          </strong>

        </div>

        {/* Pedidos ainda não entregues */}

        {resumo.pedidosPendentes > 0 && (

          <div className="resumo-pedidos-pendentes">

            <div className="resumo-comanda-linha">

              <span>

                <Clock size={18} />

                Pedidos pendentes

              </span>

              <strong>

                {formatarMoeda(
                  resumo.pedidosPendentes
                )}

              </strong>

            </div>

            <p>
              Os pedidos pendentes ainda
              não fazem parte do total.
            </p>

          </div>

        )}

      </div>

      {/* Total e pagamentos */}

      <div className="resumo-comanda-totais">

        <div className="resumo-comanda-linha total">

          <span>Total da comanda</span>

          <strong>

            {formatarMoeda(resumo.total)}

          </strong>

        </div>

        <div className="resumo-comanda-linha pago">

          <span>

            <Wallet size={18} />

            Pagamentos confirmados

          </span>

          <strong>

            - {formatarMoeda(resumo.totalPago)}

          </strong>

        </div>

      </div>

      {/* Progresso do pagamento */}

      <div className="resumo-comanda-progresso">

        <div className="resumo-progresso-info">

          <span>Progresso do pagamento</span>

          <strong>

            {percentualPago.toLocaleString(
              'pt-BR',
              {
                maximumFractionDigits: 1
              }
            )}%

          </strong>

        </div>

        <div
          className="resumo-progresso-barra"
          role="progressbar"
          aria-label="Progresso do pagamento"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={
            Math.round(percentualPago)
          }
        >

          <div
            className="resumo-progresso-preenchimento"
            style={{
              width: `${percentualPago}%`
            }}
          />

        </div>

      </div>

      {/* Saldo pendente */}

      <div className={
        `resumo-comanda-saldo ${
          resumo.quitada ? 'quitada' : ''
        }`
      }>

        <span>

          {resumo.quitada
            ? 'Comanda quitada'
            : 'Saldo a pagar'}

        </span>

        <strong>

          {formatarMoeda(resumo.saldo)}

        </strong>

        {resumo.quitada && (

          <p>

            <CheckCircle size={19} />

            Não há saldo pendente.

          </p>

        )}

      </div>

      {/* Aviso de pagamento excedente */}

      {resumo.valorExcedente > 0 && (

        <div
          className="resumo-comanda-alerta"
          role="alert"
        >

          <AlertCircle size={22} />

          <div>

            <strong>
              Pagamento excedente
            </strong>

            <p>

              Valor excedente:{' '}

              {formatarMoeda(
                resumo.valorExcedente
              )}

            </p>

            <p>
              Solicite a conferência
              dos valores pela recepção.
            </p>

          </div>

        </div>

      )}

      {/* Histórico de pagamentos */}

      {mostrarPagamentos && (

        <div className="resumo-comanda-pagamentos">

          <h3>

            <Wallet size={21} />

            Histórico de pagamentos

          </h3>

          {pagamentosConfirmados.length > 0 ? (

            <div className="lista-pagamentos-comanda">

              {pagamentosConfirmados.map(
                pagamento => (

                  <article
                    key={pagamento.id}
                    className="item-pagamento-comanda"
                  >

                    <div className="pagamento-comanda-info">

                      <CheckCircle size={19} />

                      <div>

                        <strong>

                          {pagamento.tipo}

                        </strong>

                        <span>

                          {obterFormaPagamento(
                            pagamento.formaPagamento
                          )}

                        </span>

                        <small>

                          {formatarDataHora(
                            pagamento.data
                          )}

                        </small>

                      </div>

                    </div>

                    <strong className="pagamento-comanda-valor">

                      {formatarMoeda(
                        pagamento.valor
                      )}

                    </strong>

                  </article>

                )
              )}

            </div>

          ) : (

            <p className="sem-pagamentos-comanda">

              Nenhum pagamento confirmado.

            </p>

          )}

        </div>

      )}

      {/* Aviso acadêmico */}

      <div className="resumo-comanda-aviso">

        <ShieldCheck size={23} />

        <p>
          Ambiente demonstrativo.
          Todos os pagamentos são simulados
          e não representam transações reais.
        </p>

      </div>

    </aside>
  );

}

export default ResumoComanda;
