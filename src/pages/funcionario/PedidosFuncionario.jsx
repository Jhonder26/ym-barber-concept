
import { useState } from "react";

import {
    ShoppingBag,
    Search,
    Coffee,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    PackageCheck,
    ShieldCheck,
    UserRound
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { useComanda } from "../../contexts/ComandaContext";

import {
    statusPedido,
    statusComanda
} from "../../data/produtos";

import {
    formatarMoeda,
    formatarDataHora
} from "../../utils/comandaUtils";

function PedidosFuncionario() {
    const { usuario } = useAuth();

    const {
        comandas,
        atualizarStatusPedido
    } = useComanda();

    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState("pendentes");
    const [confirmacao, setConfirmacao] = useState(null);
    const [maioridadeVerificada, setMaioridadeVerificada] = useState(false);
    const [mensagem, setMensagem] = useState(null);

    const pedidos = comandas.flatMap(
        (comanda) =>
            comanda.pedidos.map((pedido) => ({
                ...pedido,
                comandaId: comanda.id,
                comandaCodigo: comanda.codigo,
                comandaStatus: comanda.status,
                clienteNome: comanda.clienteNome,
                barbeiroNome: comanda.barbeiroNome
            }))
    );

    const solicitados = pedidos.filter(
        (item) => item.status === statusPedido.SOLICITADO
    );

    const emPreparacao = pedidos.filter(
        (item) => item.status === statusPedido.EM_PREPARACAO
    );

    const entregues = pedidos.filter(
        (item) => item.status === statusPedido.ENTREGUE
    );

    const cancelados = pedidos.filter(
        (item) => item.status === statusPedido.CANCELADO
    );

    const pedidosFiltrados = pedidos
        .filter((item) => {

            const texto = [
                item.produtoNome,
                item.clienteNome,
                item.codigo,
                item.comandaCodigo
            ].join(" ").toLowerCase();

            const correspondeFiltro =
                filtro === "todos" ||
                (
                    filtro === "pendentes" &&
                    (
                        item.status === statusPedido.SOLICITADO ||
                        item.status === statusPedido.EM_PREPARACAO
                    )
                ) ||
                item.status === filtro;

            return (
                texto.includes(busca.trim().toLowerCase()) &&
                correspondeFiltro
            );

        })
        .sort(
            (a, b) =>
                a.solicitadoEm.localeCompare(b.solicitadoEm)
        );

    function prepararAcao(pedido, novoStatus) {

        setConfirmacao({
            pedidoId: pedido.id,
            comandaId: pedido.comandaId,
            novoStatus
        });

        setMaioridadeVerificada(false);
        setMensagem(null);

    }

    function confirmarAcao() {

        if (!confirmacao) return;

        const pedido = pedidos.find(
            (item) =>
                item.id === confirmacao.pedidoId &&
                item.comandaId === confirmacao.comandaId
        );

        if (!pedido) {

            setMensagem({
                tipo: "erro",
                texto: "Pedido não encontrado."
            });

            setConfirmacao(null);

            return;

        }

        if (
            pedido.restrito18 &&
            confirmacao.novoStatus === statusPedido.ENTREGUE &&
            !maioridadeVerificada
        ) {

            setMensagem({
                tipo: "erro",
                texto: "Confirme a verificação da maioridade."
            });

            return;

        }

        const resultado = atualizarStatusPedido(
            confirmacao.comandaId,
            confirmacao.pedidoId,
            confirmacao.novoStatus,
            maioridadeVerificada
        );

        setMensagem({
            tipo: resultado.sucesso ? "sucesso" : "erro",
            texto: resultado.mensagem
        });

        setConfirmacao(null);
        setMaioridadeVerificada(false);

    }

    function obterClasseStatus(status) {

        return status
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/\s+/g, "-");

    }

    const indicadores = [
        {
            titulo: "Solicitados",
            valor: solicitados.length,
            icone: ShoppingBag
        },
        {
            titulo: "Em preparação",
            valor: emPreparacao.length,
            icone: Coffee
        },
        {
            titulo: "Entregues",
            valor: entregues.length,
            icone: CheckCircle2
        },
        {
            titulo: "Cancelados",
            valor: cancelados.length,
            icone: XCircle
        }
    ];

    return (
        <section className="pagina-pedidos-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        {usuario?.perfil === "admin" ? "CENTRAL ADMINISTRATIVA DE PEDIDOS" : "CENTRAL DE PEDIDOS"}
                    </span>

                    <h1>Gestão de pedidos</h1>

                    <p>
                        Organize a preparação e a entrega
                        dos produtos solicitados pelos clientes.
                    </p>

                </div>

            </div>

            <div className="grade-indicadores-funcionario">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            key={item.titulo}
                            className="card-indicador-funcionario"
                        >

                            <div className="indicador-funcionario-icone">
                                <Icone size={24} />
                            </div>

                            <span>{item.titulo}</span>

                            <strong>{item.valor}</strong>

                        </article>

                    );

                })}

            </div>

            {mensagem && (

                <div
                    role="status"
                    className={
                        mensagem.tipo === "sucesso"
                            ? "mensagem-sucesso"
                            : "mensagem-erro"
                    }
                >

                    {mensagem.tipo === "sucesso" ? (
                        <CheckCircle2 size={22} />
                    ) : (
                        <AlertCircle size={22} />
                    )}

                    <span>{mensagem.texto}</span>

                </div>

            )}

            <div className="filtros-funcionario">

                <div className="busca-funcionario">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Buscar produto, cliente ou código..."
                        aria-label="Buscar pedido"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="filtroPedidos">
                        Situação do pedido
                    </label>

                    <select
                        id="filtroPedidos"
                        value={filtro}
                        onChange={(evento) =>
                            setFiltro(evento.target.value)
                        }
                    >

                        <option value="pendentes">
                            Pendentes
                        </option>

                        <option value="todos">
                            Todos
                        </option>

                        {Object.values(statusPedido).map(
                            (status) => (

                                <option
                                    key={status}
                                    value={status}
                                >
                                    {status}
                                </option>

                            )
                        )}

                    </select>

                </div>

            </div>

            <p className="total-registros-funcionario">

                {pedidosFiltrados.length} pedido(s)
                encontrado(s)

            </p>

            {pedidosFiltrados.length === 0 ? (

                <div className="funcionario-estado-vazio">

                    <ShoppingBag size={48} />

                    <h3>Nenhum pedido encontrado</h3>

                    <p>
                        Os pedidos realizados pelos clientes
                        aparecerão nesta área.
                    </p>

                </div>

            ) : (

                <div className="grade-pedidos-funcionario">

                    {pedidosFiltrados.map((pedido) => {

                        const comandaAberta =
                            pedido.comandaStatus === statusComanda.ABERTA;

                        const confirmando =
                            confirmacao?.pedidoId === pedido.id &&
                            confirmacao?.comandaId === pedido.comandaId;

                        return (

                            <article
                                key={pedido.id}
                                className="card-pedido-funcionario"
                            >

                                <div className="reserva-funcionario-topo">

                                    <div className="reserva-cliente-avatar">

                                        <Coffee size={25} />

                                    </div>

                                    <span
                                        className={`status-operacional ${
                                            obterClasseStatus(pedido.status)
                                        }`}
                                    >
                                        {pedido.status}
                                    </span>

                                </div>

                                <div className="pedido-produto-info">

                                    <span>{pedido.categoria}</span>

                                    <h2>{pedido.produtoNome}</h2>

                                    <strong>

                                        {pedido.quantidade} unidade(s)

                                    </strong>

                                    <p>

                                        {formatarMoeda(
                                            pedido.precoUnitario *
                                            pedido.quantidade
                                        )}

                                    </p>

                                </div>

                                <div className="detalhes-reserva-funcionario">

                                    <p>

                                        <UserRound size={16} />

                                        <strong>Cliente:</strong>
                                        {" "}
                                        {pedido.clienteNome}

                                    </p>

                                    <p>

                                        <strong>Profissional:</strong>
                                        {" "}
                                        {pedido.barbeiroNome}

                                    </p>

                                    <p>

                                        <Clock size={16} />

                                        {formatarDataHora(
                                            pedido.solicitadoEm
                                        )}

                                    </p>

                                    <p>

                                        <strong>Comanda:</strong>
                                        {" "}
                                        {pedido.comandaCodigo}

                                    </p>

                                </div>

                                {pedido.restrito18 && (

                                    <div className="aviso-maioridade">

                                        <ShieldCheck size={20} />

                                        <span>
                                            Produto restrito a maiores
                                            de 18 anos.
                                        </span>

                                    </div>

                                )}

                                {confirmando && (

                                    <div className="confirmacao-operacional">

                                        <h3>Confirmar operação?</h3>

                                        <p>

                                            Nova situação:
                                            {" "}
                                            <strong>
                                                {confirmacao.novoStatus}
                                            </strong>

                                        </p>

                                        {pedido.restrito18 &&
                                            confirmacao.novoStatus === statusPedido.ENTREGUE && (

                                                <label className="confirmacao-pagamento">

                                                    <input
                                                        type="checkbox"
                                                        checked={maioridadeVerificada}
                                                        onChange={(evento) =>
                                                            setMaioridadeVerificada(
                                                                evento.target.checked
                                                            )
                                                        }
                                                    />

                                                    Confirmo a verificação
                                                    simulada da maioridade
                                                    do cliente.

                                                </label>

                                            )}

                                        {confirmacao.novoStatus === statusPedido.ENTREGUE && (

                                            <small>
                                                A entrega atualizará o estoque
                                                e o valor da comanda.
                                            </small>

                                        )}

                                        <div className="acoes-funcionario">

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    setConfirmacao(null)
                                                }
                                            >
                                                Voltar
                                            </button>

                                            <button
                                                type="button"
                                                className="botao-primario"
                                                onClick={confirmarAcao}
                                            >
                                                Confirmar
                                            </button>

                                        </div>

                                    </div>

                                )}

                                {comandaAberta && !confirmando && (

                                    <div className="acoes-funcionario">

                                        {pedido.status === statusPedido.SOLICITADO && (

                                            <button
                                                type="button"
                                                className="botao-primario"
                                                onClick={() =>
                                                    prepararAcao(
                                                        pedido,
                                                        statusPedido.EM_PREPARACAO
                                                    )
                                                }
                                            >

                                                <Coffee size={18} />

                                                Iniciar preparação

                                            </button>

                                        )}

                                        {pedido.status === statusPedido.EM_PREPARACAO && (

                                            <button
                                                type="button"
                                                className="botao-primario"
                                                onClick={() =>
                                                    prepararAcao(
                                                        pedido,
                                                        statusPedido.ENTREGUE
                                                    )
                                                }
                                            >

                                                <PackageCheck size={18} />

                                                Confirmar entrega

                                            </button>

                                        )}

                                        {(
                                            pedido.status === statusPedido.SOLICITADO ||
                                            pedido.status === statusPedido.EM_PREPARACAO
                                        ) && (

                                            <button
                                                type="button"
                                                className="botao-cancelar"
                                                onClick={() =>
                                                    prepararAcao(
                                                        pedido,
                                                        statusPedido.CANCELADO
                                                    )
                                                }
                                            >

                                                <XCircle size={18} />

                                                Cancelar pedido

                                            </button>

                                        )}

                                    </div>

                                )}

                            </article>

                        );

                    })}

                </div>

            )}

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    A baixa de estoque ocorre somente na
                    confirmação da entrega. Pedidos cancelados
                    não são contabilizados como consumo.
                </p>

            </div>

        </section>
    );
}

export default PedidosFuncionario;
