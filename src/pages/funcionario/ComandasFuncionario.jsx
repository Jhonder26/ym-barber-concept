
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
    Receipt,
    Search,
    Wallet,
    UserRound,
    CheckCircle2,
    AlertCircle,
    Clock,
    LockKeyhole,
    LockKeyholeOpen,
    ShieldCheck
} from "lucide-react";

import { useComanda } from "../../contexts/ComandaContext";
import { useAgendamento } from "../../contexts/AgendamentoContext";

import {
    statusComanda,
    statusPedido
} from "../../data/produtos";

import {
    formasPagamento,
    statusAgendamento
} from "../../data/horarios";

import {
    calcularResumoComanda,
    formatarMoeda,
    formatarDataHora
} from "../../utils/comandaUtils";

import ResumoComanda from "../../components/ResumoComanda";

function ComandasFuncionario() {

    const {
        comandas,
        solicitarFechamento,
        reabrirComanda,
        fecharComanda
    } = useComanda();

    const { agendamentos } = useAgendamento();

    const [parametros] = useSearchParams();

    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState("todos");

    const [selecionada, setSelecionada] = useState(
        parametros.get("comanda") || null
    );

    const [formaPagamento, setFormaPagamento] = useState("pix");
    const [pagamentoConfirmado, setPagamentoConfirmado] = useState(false);
    const [confirmacao, setConfirmacao] = useState(null);
    const [mensagem, setMensagem] = useState(null);

    const abertas = comandas.filter(
        (item) => item.status === statusComanda.ABERTA
    );

    const aguardando = comandas.filter(
        (item) =>
            item.status === statusComanda.AGUARDANDO_PAGAMENTO
    );

    const fechadas = comandas.filter(
        (item) => item.status === statusComanda.FECHADA
    );

    const saldoPendente = [...abertas, ...aguardando].reduce(
        (total, item) =>
            total + calcularResumoComanda(item).saldo,
        0
    );

    const comandasFiltradas = comandas
        .filter((item) => {

            const texto = [
                item.codigo,
                item.clienteNome,
                item.barbeiroNome
            ].join(" ").toLowerCase();

            return (
                texto.includes(busca.trim().toLowerCase()) &&
                (
                    filtro === "todos" ||
                    item.status === filtro
                )
            );

        })
        .sort(
            (a, b) => b.abertaEm.localeCompare(a.abertaEm)
        );

    function selecionarComanda(id) {

        setSelecionada(
            selecionada === id ? null : id
        );

        setConfirmacao(null);
        setPagamentoConfirmado(false);
        setFormaPagamento("pix");
        setMensagem(null);

    }

    function executarAcao(comanda, acao) {

        let resultado;

        if (acao === "solicitar") {

            resultado = solicitarFechamento(comanda.id);

        } else if (acao === "reabrir") {

            resultado = reabrirComanda(comanda.id);

        } else if (acao === "fechar") {

            resultado = fecharComanda(
                comanda.id,
                formaPagamento,
                pagamentoConfirmado
            );

        } else {

            return;

        }

        setMensagem({
            tipo: resultado.sucesso ? "sucesso" : "erro",
            texto: resultado.mensagem
        });

        setConfirmacao(null);

        if (resultado.sucesso) {

            setPagamentoConfirmado(false);

        }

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
            icone: CheckCircle2
        },
        {
            titulo: "Saldo pendente",
            valor: formatarMoeda(saldoPendente),
            icone: Wallet
        }
    ];

    return (
        <section className="pagina-comandas-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        CONTROLE DE CONSUMO
                    </span>

                    <h1>Gestão de comandas</h1>

                    <p>
                        Acompanhe serviços, pedidos,
                        pagamentos e fechamentos.
                    </p>

                </div>

                <Link
                    to="/funcionario/recepcao"
                    className="botao-primario"
                >
                    <Receipt size={19} />
                    Abrir nova comanda
                </Link>

            </div>

            <div className="grade-indicadores-funcionario">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            className="card-indicador-funcionario"
                            key={item.titulo}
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
                        placeholder="Buscar cliente ou código da comanda..."
                        aria-label="Buscar comanda"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="filtroComanda">
                        Situação
                    </label>

                    <select
                        id="filtroComanda"
                        value={filtro}
                        onChange={(evento) =>
                            setFiltro(evento.target.value)
                        }
                    >

                        <option value="todos">Todas</option>

                        {Object.values(statusComanda).map(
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

                {comandasFiltradas.length} comanda(s)
                encontrada(s)

            </p>

            {comandasFiltradas.length === 0 ? (

                <div className="funcionario-estado-vazio">

                    <Receipt size={48} />

                    <h3>Nenhuma comanda encontrada</h3>

                    <p>
                        As comandas abertas pela recepção
                        aparecerão nesta área.
                    </p>

                </div>

            ) : (

                <div className="lista-comandas-funcionario">

                    {comandasFiltradas.map((comanda) => {

                        const resumo = calcularResumoComanda(comanda);

                        const agendamento = agendamentos.find(
                            (item) =>
                                item.id === comanda.agendamentoId
                        );

                        const pedidosPendentes = comanda.pedidos.filter(
                            (pedido) =>
                                pedido.status === statusPedido.SOLICITADO ||
                                pedido.status === statusPedido.EM_PREPARACAO
                        );

                        const servicoConcluido =
                            agendamento?.status === statusAgendamento.CONCLUIDO;

                        const expandida = selecionada === comanda.id;

                        return (

                            <article
                                className="card-comanda-funcionario"
                                key={comanda.id}
                            >

                                <div className="reserva-funcionario-topo">

                                    <div className="reserva-cliente">

                                        <div className="reserva-cliente-avatar">
                                            <UserRound size={25} />
                                        </div>

                                        <div>

                                            <h3>{comanda.clienteNome}</h3>

                                            <span>{comanda.codigo}</span>

                                        </div>

                                    </div>

                                    <span
                                        className={`status-operacional ${
                                            obterClasseStatus(comanda.status)
                                        }`}
                                    >
                                        {comanda.status}
                                    </span>

                                </div>

                                <div className="grade-dados-reserva">

                                    <div>

                                        <Receipt size={20} />

                                        <span>Total da comanda</span>

                                        <strong>
                                            {formatarMoeda(resumo.total)}
                                        </strong>

                                    </div>

                                    <div>

                                        <CheckCircle2 size={20} />

                                        <span>Total pago</span>

                                        <strong>
                                            {formatarMoeda(resumo.totalPago)}
                                        </strong>

                                    </div>

                                    <div>

                                        <Wallet size={20} />

                                        <span>Saldo atual</span>

                                        <strong>
                                            {formatarMoeda(resumo.saldo)}
                                        </strong>

                                    </div>

                                    <div>

                                        <Clock size={20} />

                                        <span>Pedidos pendentes</span>

                                        <strong>
                                            {pedidosPendentes.length}
                                        </strong>

                                    </div>

                                </div>

                                {expandida && (

                                    <div className="detalhes-comanda-funcionario">

                                        <div className="detalhes-reserva-funcionario">

                                            <p>
                                                <strong>Profissional:</strong>
                                                {" "}
                                                {comanda.barbeiroNome}
                                            </p>

                                            <p>
                                                <strong>Abertura:</strong>
                                                {" "}
                                                {formatarDataHora(comanda.abertaEm)}
                                            </p>

                                            <p>
                                                <strong>Serviço:</strong>
                                                {" "}
                                                {agendamento?.status || "Não localizado"}
                                            </p>

                                        </div>

                                        <ResumoComanda
                                            comanda={comanda}
                                            mostrarPagamentos={true}
                                        />

                                        <div className="card-operacional">

                                            <h3>Produtos solicitados</h3>

                                            {comanda.pedidos.length === 0 ? (

                                                <p>Nenhum produto solicitado.</p>

                                            ) : (

                                                <div className="lista-operacional">

                                                    {comanda.pedidos.map(
                                                        (pedido) => (

                                                            <div
                                                                key={pedido.id}
                                                                className="item-operacional"
                                                            >

                                                                <div className="item-operacional-dados">

                                                                    <strong>
                                                                        {pedido.produtoNome}
                                                                    </strong>

                                                                    <span>
                                                                        {pedido.quantidade} unidade(s)
                                                                    </span>

                                                                    <small>
                                                                        {pedido.status}
                                                                    </small>

                                                                </div>

                                                                <strong>

                                                                    {formatarMoeda(
                                                                        pedido.precoUnitario *
                                                                        pedido.quantidade
                                                                    )}

                                                                </strong>

                                                            </div>

                                                        )
                                                    )}

                                                </div>

                                            )}

                                        </div>

                                        {comanda.status === statusComanda.AGUARDANDO_PAGAMENTO && (

                                            <div className="formulario-pagamento-funcionario">

                                                <h3>Pagamento final</h3>

                                                {!servicoConcluido ? (

                                                    <div className="mensagem-erro">

                                                        <AlertCircle size={21} />

                                                        <span>
                                                            Aguarde a conclusão
                                                            do serviço pelo barbeiro.
                                                        </span>

                                                    </div>

                                                ) : (

                                                    <>

                                                        <p>

                                                            Saldo a pagar:
                                                            {" "}
                                                            <strong>
                                                                {formatarMoeda(resumo.saldo)}
                                                            </strong>

                                                        </p>

                                                        {resumo.saldo > 0 && (

                                                            <>

                                                                <div className="campo-formulario">

                                                                    <label>
                                                                        Forma de pagamento
                                                                    </label>

                                                                    <select
                                                                        value={formaPagamento}
                                                                        onChange={(evento) =>
                                                                            setFormaPagamento(
                                                                                evento.target.value
                                                                            )
                                                                        }
                                                                    >

                                                                        {formasPagamento.map(
                                                                            (forma) => (

                                                                                <option
                                                                                    key={forma.id}
                                                                                    value={forma.id}
                                                                                >
                                                                                    {forma.nome}
                                                                                </option>

                                                                            )
                                                                        )}

                                                                    </select>

                                                                </div>

                                                                <label className="confirmacao-pagamento">

                                                                    <input
                                                                        type="checkbox"
                                                                        checked={pagamentoConfirmado}
                                                                        onChange={(evento) =>
                                                                            setPagamentoConfirmado(
                                                                                evento.target.checked
                                                                            )
                                                                        }
                                                                    />

                                                                    Confirmo o recebimento
                                                                    simulado do pagamento.

                                                                </label>

                                                            </>

                                                        )}

                                                        <button
                                                            type="button"
                                                            className="botao-primario"
                                                            disabled={
                                                                resumo.saldo > 0 &&
                                                                !pagamentoConfirmado
                                                            }
                                                            onClick={() =>
                                                                setConfirmacao({
                                                                    id: comanda.id,
                                                                    acao: "fechar"
                                                                })
                                                            }
                                                        >

                                                            <LockKeyhole size={18} />

                                                            Finalizar comanda

                                                        </button>

                                                    </>

                                                )}

                                            </div>

                                        )}

                                        {confirmacao?.id === comanda.id && (

                                            <div className="confirmacao-operacional">

                                                <AlertCircle size={24} />

                                                <h3>Confirmar operação?</h3>

                                                <p>
                                                    Verifique os dados antes
                                                    de confirmar esta alteração.
                                                </p>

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
                                                        onClick={() =>
                                                            executarAcao(
                                                                comanda,
                                                                confirmacao.acao
                                                            )
                                                        }
                                                    >
                                                        Confirmar
                                                    </button>

                                                </div>

                                            </div>

                                        )}

                                    </div>

                                )}

                                <div className="acoes-funcionario">

                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        onClick={() =>
                                            selecionarComanda(comanda.id)
                                        }
                                    >

                                        {expandida
                                            ? "Ocultar detalhes"
                                            : "Ver comanda"}

                                    </button>

                                    {comanda.status === statusComanda.ABERTA && (

                                        <button
                                            type="button"
                                            className="botao-primario"
                                            disabled={
                                                pedidosPendentes.length > 0 ||
                                                !servicoConcluido
                                            }
                                            onClick={() => {

                                                setSelecionada(comanda.id);

                                                setConfirmacao({
                                                    id: comanda.id,
                                                    acao: "solicitar"
                                                });

                                            }}
                                        >

                                            <Wallet size={18} />

                                            Solicitar fechamento

                                        </button>

                                    )}

                                    {comanda.status === statusComanda.AGUARDANDO_PAGAMENTO && (

                                        <button
                                            type="button"
                                            className="botao-secundario"
                                            onClick={() => {

                                                setSelecionada(comanda.id);

                                                setConfirmacao({
                                                    id: comanda.id,
                                                    acao: "reabrir"
                                                });

                                            }}
                                        >

                                            <LockKeyholeOpen size={18} />

                                            Reabrir comanda

                                        </button>

                                    )}

                                </div>

                            </article>

                        );

                    })}

                </div>

            )}

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    Todos os pagamentos são simulados.
                    O fechamento definitivo exige a conclusão
                    do serviço e a resolução dos pedidos pendentes.
                </p>

            </div>

        </section>
    );
}

export default ComandasFuncionario;
