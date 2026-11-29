
import { useState } from "react";

import {
    Receipt,
    Wallet,
    Clock,
    CheckCircle,
    Search,
    ShoppingBag,
    ChevronDown,
    ChevronUp,
    CreditCard,
    RefreshCw
} from "lucide-react";

import {
    useComanda
} from "../../contexts/ComandaContext";

import {
    useAgendamento
} from "../../contexts/AgendamentoContext";

import {
    formasPagamento
} from "../../data/horarios";

import {
    calcularResumoComanda
} from "../../utils/comandaUtils";

import {
    formatarMoeda,
    formatarData
} from "../../utils/financeiroUtils";

import ResumoComanda from "../../components/ResumoComanda";

function ComandasAdmin() {

    const {
        comandas,
        solicitarFechamento,
        reabrirComanda,
        fecharComanda
    } = useComanda();

    const { agendamentos } = useAgendamento();

    const [busca, setBusca] = useState("");

    const [filtro, setFiltro] = useState("Todos");

    const [selecionada, setSelecionada] =
        useState(null);

    const [mensagem, setMensagem] =
        useState(null);

    const [pagamento, setPagamento] =
        useState(null);

    const [formaPagamento, setFormaPagamento] =
        useState("pix");

    const [pagamentoConfirmado, setPagamentoConfirmado] =
        useState(false);

    const abertas = comandas.filter(
        (item) => item.status === "Aberta"
    );

    const aguardando = comandas.filter(
        (item) =>
            item.status === "Aguardando pagamento"
    );

    const fechadas = comandas.filter(
        (item) => item.status === "Fechada"
    );

    const totalFechadas = fechadas.reduce(
        (total, item) =>
            total + calcularResumoComanda(item).total,
        0
    );

    const saldoPendente = [
        ...abertas,
        ...aguardando
    ].reduce(
        (total, item) =>
            total + calcularResumoComanda(item).saldo,
        0
    );

    const indicadores = [

        {
            titulo: "Comandas abertas",
            valor: abertas.length,
            icone: Receipt
        },

        {
            titulo: "Aguardando pagamento",
            valor: aguardando.length,
            icone: Clock
        },

        {
            titulo: "Comandas fechadas",
            valor: fechadas.length,
            icone: CheckCircle
        },

        {
            titulo: "Valor das comandas fechadas",
            valor: formatarMoeda(totalFechadas),
            icone: Wallet
        },

        {
            titulo: "Saldo pendente",
            valor: formatarMoeda(saldoPendente),
            icone: CreditCard
        }

    ];

    const registros = comandas.filter((item) => {

        const texto = [
            item.codigo,
            item.clienteNome,
            item.barbeiroNome
        ].join(" ").toLowerCase();

        return (

            texto.includes(busca.toLowerCase()) &&

            (
                filtro === "Todos" ||
                item.status === filtro
            )

        );

    }).sort(
        (a, b) =>
            new Date(b.abertaEm) -
            new Date(a.abertaEm)
    );

    const comandaPagamento = comandas.find(
        (item) => item.id === pagamento
    );

    function obterAgendamento(comanda) {

        return agendamentos.find(
            (item) =>
                item.id === comanda.agendamentoId
        );

    }

    function possuiPedidosPendentes(comanda) {

        return (comanda.pedidos || []).some(
            (item) => [

                "Solicitado",

                "Em preparação"

            ].includes(item.status)
        );

    }

    function podeSolicitarFechamento(comanda) {

        const agendamento = obterAgendamento(comanda);

        return (

            comanda.status === "Aberta" &&

            agendamento?.status === "Concluído" &&

            !possuiPedidosPendentes(comanda)

        );

    }

    function solicitarEncerramento(comanda) {

        if (!podeSolicitarFechamento(comanda)) {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Conclua o atendimento e os pedidos pendentes."

            });

            return;

        }

        if (!window.confirm(
            "Solicitar o fechamento desta comanda?"
        )) return;

        setMensagem(
            solicitarFechamento(comanda.id)
        );

    }

    function reabrir(comanda) {

        if (!window.confirm(
            "Deseja reabrir esta comanda?"
        )) return;

        setMensagem(
            reabrirComanda(comanda.id)
        );

    }

    function iniciarPagamento(comanda) {

        setPagamento(comanda.id);

        setFormaPagamento("pix");

        setPagamentoConfirmado(false);

    }

    function confirmarPagamento(evento) {

        evento.preventDefault();

        if (!comandaPagamento) return;

        if (
            comandaPagamento.status !==
            "Aguardando pagamento"
        ) return;

        const resumo = calcularResumoComanda(
            comandaPagamento
        );

        if (
            resumo.saldo > 0 &&
            !pagamentoConfirmado
        ) {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Confirme o pagamento simulado."

            });

            return;

        }

        if (!window.confirm(
            "Confirmar o encerramento definitivo da comanda?"
        )) return;

        const resultado = fecharComanda(

            comandaPagamento.id,

            formaPagamento,

            pagamentoConfirmado

        );

        setMensagem(resultado);

        if (resultado.sucesso) {

            setPagamento(null);

            setPagamentoConfirmado(false);

        }

    }

    function classeStatus(status) {

        if (status === "Fechada") {
            return "concluido";
        }

        if (status === "Aberta") {
            return "confirmado";
        }

        if (status === "Aguardando pagamento") {
            return "em-atendimento";
        }

        return "cancelado";

    }

    return (

        <div className="pagina-admin comandas-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        CONTROLE DE CONSUMO E PAGAMENTOS
                    </span>

                    <h1>Gestão de comandas</h1>

                    <p>
                        Supervisione os serviços, produtos,
                        pagamentos e comandas da empresa.
                    </p>

                </div>

            </section>

            {mensagem && (

                <div
                    role="status"
                    className={
                        mensagem.sucesso
                            ? "mensagem-sucesso"
                            : "mensagem-erro"
                    }
                >

                    {mensagem.mensagem}

                </div>

            )}

            <section className="admin-grade-indicadores">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            key={item.titulo}
                            className="admin-card-indicador"
                        >

                            <div className="admin-indicador-icone">

                                <Icone size={23} />

                            </div>

                            <span>{item.titulo}</span>

                            <strong>{item.valor}</strong>

                        </article>

                    );

                })}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Comandas registradas</h2>

                        <p>
                            {registros.length} comanda(s)
                            encontrada(s).
                        </p>

                    </div>

                    <Receipt size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar comandas"
                            placeholder="Cliente, barbeiro ou código..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filtrar comandas"
                        value={filtro}
                        onChange={(e) =>
                            setFiltro(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Aberta</option>

                        <option>Aguardando pagamento</option>

                        <option>Fechada</option>

                        <option>Cancelada</option>

                    </select>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Receipt size={40} />

                        <p>Nenhuma comanda encontrada.</p>

                    </div>

                )}

                <div className="admin-lista-registros">

                    {registros.map((comanda) => {

                        const resumo =
                            calcularResumoComanda(comanda);

                        const agendamento =
                            obterAgendamento(comanda);

                        return (

                            <article
                                key={comanda.id}
                                className="admin-registro"
                            >

                                <div className="admin-registro-topo">

                                    <div>

                                        <strong>
                                            {comanda.clienteNome}
                                        </strong>

                                        <small>
                                            {comanda.codigo}
                                        </small>

                                        <p>
                                            {formatarData(
                                                comanda.abertaEm
                                            )}
                                        </p>

                                    </div>

                                    <div>

                                        <small>Barbeiro</small>

                                        <p>{comanda.barbeiroNome}</p>

                                    </div>

                                    <div>

                                        <small>Valor total</small>

                                        <strong>
                                            {formatarMoeda(
                                                resumo.total
                                            )}
                                        </strong>

                                    </div>

                                    <div>

                                        <small>Saldo restante</small>

                                        <strong
                                            className={
                                                resumo.saldo === 0
                                                    ? "valor-positivo"
                                                    : ""
                                            }
                                        >

                                            {formatarMoeda(
                                                resumo.saldo
                                            )}

                                        </strong>

                                    </div>

                                    <span
                                        className={
                                            `status-cliente ${
                                                classeStatus(
                                                    comanda.status
                                                )
                                            }`
                                        }
                                    >

                                        {comanda.status}

                                    </span>

                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        aria-expanded={
                                            selecionada === comanda.id
                                        }
                                        onClick={() =>
                                            setSelecionada(
                                                selecionada === comanda.id
                                                    ? null
                                                    : comanda.id
                                            )
                                        }
                                    >

                                        Detalhes

                                        {selecionada === comanda.id
                                            ? <ChevronUp size={17} />
                                            : <ChevronDown size={17} />
                                        }

                                    </button>

                                </div>

                                {selecionada === comanda.id && (

                                    <div className="admin-registro-detalhes">

                                        <div className="admin-grade-formulario">

                                            <div>

                                                <small>Status do atendimento</small>

                                                <p>
                                                    {agendamento?.status ||
                                                        "Não localizado"}
                                                </p>

                                            </div>

                                            <div>

                                                <small>Data de abertura</small>

                                                <p>
                                                    {formatarData(
                                                        comanda.abertaEm
                                                    )}
                                                </p>

                                            </div>

                                            <div>

                                                <small>Data de fechamento</small>

                                                <p>
                                                    {formatarData(
                                                        comanda.fechadaEm
                                                    )}
                                                </p>

                                            </div>

                                        </div>

                                        <ResumoComanda
                                            comanda={comanda}
                                            mostrarPagamentos={true}
                                        />

                                        <h3>

                                            <ShoppingBag size={20} />

                                            Produtos solicitados

                                        </h3>

                                        {(comanda.pedidos || []).length === 0 ? (

                                            <p>
                                                Nenhum produto solicitado.
                                            </p>

                                        ) : (

                                            <div className="admin-tabela-container">

                                                <table className="admin-tabela">

                                                    <thead>

                                                        <tr>

                                                            <th>Produto</th>

                                                            <th>Quantidade</th>

                                                            <th>Valor</th>

                                                            <th>Status</th>

                                                        </tr>

                                                    </thead>

                                                    <tbody>

                                                        {comanda.pedidos.map(
                                                            (pedido) => (

                                                                <tr key={pedido.id}>

                                                                    <td>
                                                                        {pedido.produtoNome}
                                                                    </td>

                                                                    <td>
                                                                        {pedido.quantidade}
                                                                    </td>

                                                                    <td>
                                                                        {formatarMoeda(
                                                                            pedido.quantidade *
                                                                            pedido.precoUnitario
                                                                        )}
                                                                    </td>

                                                                    <td>
                                                                        {pedido.status}
                                                                    </td>

                                                                </tr>

                                                            )
                                                        )}

                                                    </tbody>

                                                </table>

                                            </div>

                                        )}

                                        <div className="admin-acoes">

                                            {podeSolicitarFechamento(
                                                comanda
                                            ) && (

                                                <button
                                                    type="button"
                                                    className="botao-primario"
                                                    onClick={() =>
                                                        solicitarEncerramento(
                                                            comanda
                                                        )
                                                    }
                                                >

                                                    Solicitar fechamento

                                                </button>

                                            )}

                                            {comanda.status ===
                                                "Aguardando pagamento" && (

                                                <>

                                                    <button
                                                        type="button"
                                                        className="botao-primario"
                                                        disabled={
                                                            agendamento?.status !==
                                                            "Concluído" ||
                                                            possuiPedidosPendentes(
                                                                comanda
                                                            )
                                                        }
                                                        onClick={() =>
                                                            iniciarPagamento(
                                                                comanda
                                                            )
                                                        }
                                                    >

                                                        <CreditCard size={18} />

                                                        Finalizar comanda

                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="botao-secundario"
                                                        onClick={() =>
                                                            reabrir(comanda)
                                                        }
                                                    >

                                                        <RefreshCw size={18} />

                                                        Reabrir comanda

                                                    </button>

                                                </>

                                            )}

                                            {comanda.status === "Fechada" && (

                                                <div className="mensagem-sucesso">

                                                    Comanda encerrada.

                                                </div>

                                            )}

                                        </div>

                                    </div>

                                )}

                            </article>

                        );

                    })}

                </div>

            </section>

            {comandaPagamento && (

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Pagamento final</h2>

                            <p>{comandaPagamento.clienteNome}</p>

                        </div>

                        <CreditCard size={25} />

                    </div>

                    <ResumoComanda
                        comanda={comandaPagamento}
                        mostrarPagamentos={true}
                    />

                    <form
                        className="admin-formulario"
                        onSubmit={confirmarPagamento}
                    >

                        <div className="campo-formulario">

                            <label htmlFor="pagamento-admin">
                                Forma de pagamento
                            </label>

                            <select
                                id="pagamento-admin"
                                value={formaPagamento}
                                onChange={(e) => {

                                    setFormaPagamento(
                                        e.target.value
                                    );

                                    setPagamentoConfirmado(false);

                                }}
                            >

                                {formasPagamento.map((forma) => (

                                    <option
                                        key={forma.id}
                                        value={forma.id}
                                    >

                                        {forma.nome}

                                    </option>

                                ))}

                            </select>

                        </div>

                        {calcularResumoComanda(
                            comandaPagamento
                        ).saldo > 0 && (

                            <label className="admin-checkbox">

                                <input
                                    type="checkbox"
                                    checked={pagamentoConfirmado}
                                    onChange={(e) =>
                                        setPagamentoConfirmado(
                                            e.target.checked
                                        )
                                    }
                                    required
                                />

                                Confirmo o recebimento
                                do pagamento simulado.

                            </label>

                        )}

                        <div className="admin-acoes">

                            <button
                                type="submit"
                                className="botao-primario"
                            >

                                Confirmar e fechar comanda

                            </button>

                            <button
                                type="button"
                                className="botao-secundario"
                                onClick={() => {

                                    setPagamento(null);

                                    setPagamentoConfirmado(false);

                                }}
                            >

                                Voltar

                            </button>

                        </div>

                    </form>

                </section>

            )}

            <div className="admin-aviso-academico">

                <Receipt size={22} />

                <p>
                    Os pagamentos são simulados.
                    As comandas compartilham os mesmos
                    registros dos painéis operacionais.
                </p>

            </div>

        </div>

    );

}

export default ComandasAdmin;
