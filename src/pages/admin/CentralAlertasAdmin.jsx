
import { useState, useEffect } from "react";

import { Link } from "react-router-dom";

import {
    Bell,
    AlertTriangle,
    Package,
    CalendarDays,
    Receipt,
    Mail,
    Wallet,
    CheckCircle2,
    RefreshCw,
    ArrowRight,
    ShieldCheck,
    Clock,
    Eye,
    EyeOff
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

import {
    useAgendamento
} from "../../contexts/AgendamentoContext";

import {
    useComanda
} from "../../contexts/ComandaContext";

import {
    useFinanceiro
} from "../../contexts/FinanceiroContext";

import {
    useAuditoria
} from "../../contexts/AuditoriaContext";

import {
    obterDataHoje
} from "../../utils/agendamentoUtils";

import {
    formatarMoeda
} from "../../utils/financeiroUtils";

const CHAVE_ALERTAS = "ym_alertas_visualizados";

function carregarLista(chave) {

    try {

        const dados = JSON.parse(
            localStorage.getItem(chave) || "[]"
        );

        return Array.isArray(dados)
            ? dados
            : [];

    } catch {

        return [];

    }

}

const iconesAlertas = {
    Estoque: Package,
    Agendamentos: CalendarDays,
    Comandas: Receipt,
    Mensagens: Mail,
    Financeiro: Wallet,
    Auditoria: ShieldCheck,
    Jornadas: Clock
};

function CentralAlertasAdmin() {

    const { usuario } = useAuth();

    const { agendamentos } = useAgendamento();

    const { produtos, comandas } = useComanda();

    const { resumo } = useFinanceiro();

    const { registros } = useAuditoria();

    const [visualizados, setVisualizados] =
        useState(() =>
            carregarLista(CHAVE_ALERTAS)
        );

    const [mensagens, setMensagens] =
        useState(() =>
            carregarLista("ym_mensagens")
        );

    const [agora, setAgora] =
        useState(new Date());

    const [filtroCategoria, setFiltroCategoria] =
        useState("");

    const [filtroPrioridade, setFiltroPrioridade] =
        useState("");

    const [filtroLeitura, setFiltroLeitura] =
        useState("pendentes");

    const [feedback, setFeedback] =
        useState(null);

    function atualizarDados() {

        setMensagens(
            carregarLista("ym_mensagens")
        );

        setAgora(new Date());

    }

    useEffect(() => {

        const intervalo = setInterval(
            atualizarDados,
            30000
        );

        window.addEventListener(
            "storage",
            atualizarDados
        );

        return () => {

            clearInterval(intervalo);

            window.removeEventListener(
                "storage",
                atualizarDados
            );

        };

    }, []);

    const hoje = obterDataHoje();

    const alertas = [];

    if (usuario?.perfil === "admin") {

        produtos
            .filter((produto) =>

                produto.ativo &&
                produto.estoque <= produto.estoqueMinimo

            )
            .forEach((produto) => {

                const esgotado = produto.estoque === 0;

                alertas.push({

                    id:
                        `estoque-${produto.id}-${produto.estoque}`,

                    categoria: "Estoque",

                    prioridade: esgotado
                        ? "Crítica"
                        : "Atenção",

                    titulo: esgotado
                        ? "Produto sem estoque"
                        : "Estoque abaixo do limite",

                    descricao:
                        `${produto.nome}: ` +
                        `${produto.estoque} unidades disponíveis. ` +
                        `Estoque mínimo: ${produto.estoqueMinimo}.`,

                    rota: "/admin/estoque"

                });

            });

        agendamentos
            .filter((item) =>

                item.status === "Confirmado" &&

                new Date(
                    `${item.data}T${item.horarioFinal}:00`
                ) < agora

            )
            .forEach((item) => {

                alertas.push({

                    id: `agendamento-atrasado-${item.id}`,

                    categoria: "Agendamentos",

                    prioridade: "Atenção",

                    titulo: "Agendamento sem atualização",

                    descricao:
                        `${item.clienteNome} possui um ` +
                        `agendamento de ${item.servicoNome} ` +
                        `que já ultrapassou o horário previsto.`,

                    rota: "/admin/agendamentos"

                });

            });

        comandas
            .filter((item) =>

                item.status === "Aguardando pagamento"

            )
            .forEach((item) => {

                alertas.push({

                    id: `comanda-pagamento-${item.id}`,

                    categoria: "Comandas",

                    prioridade: "Atenção",

                    titulo: "Comanda aguardando pagamento",

                    descricao:
                        `A comanda de ${item.clienteNome} ` +
                        `aguarda a finalização do pagamento.`,

                    rota: "/admin/comandas"

                });

            });

        comandas.forEach((comanda) => {

            const pedidosPendentes =
                comanda.pedidos.filter((pedido) =>

                    ["Solicitado", "Em preparação"]
                        .includes(pedido.status)

                );

            if (pedidosPendentes.length) {

                alertas.push({

                    id:
                        `pedidos-${comanda.id}-` +
                        pedidosPendentes
                            .map((pedido) => pedido.id)
                            .sort()
                            .join("-"),

                    categoria: "Comandas",

                    prioridade: "Informativa",

                    titulo: "Pedidos pendentes",

                    descricao:
                        `${comanda.clienteNome} possui ` +
                        `${pedidosPendentes.length} ` +
                        `pedido(s) aguardando atendimento.`,

                    rota: "/admin/comandas"

                });

            }

        });

        mensagens
            .filter((item) =>
                item.status === "Pendente"
            )
            .forEach((item) => {

                alertas.push({

                    id: `mensagem-${item.id}`,

                    categoria: "Mensagens",

                    prioridade: "Informativa",

                    titulo: "Nova mensagem de cliente",

                    descricao:
                        `${item.nome} enviou uma mensagem ` +
                        `sobre ${item.assunto || "contato"}.`,

                    rota: "/admin/mensagens"

                });

            });

        if (resumo.saldoCaixa < 0) {

            alertas.push({

                id:
                    `financeiro-saldo-${resumo.saldoCaixa}`,

                categoria: "Financeiro",

                prioridade: "Crítica",

                titulo: "Saldo de caixa negativo",

                descricao:
                    "O saldo de caixa registrado é de " +
                    formatarMoeda(resumo.saldoCaixa) +
                    ". Consulte os movimentos financeiros.",

                rota: "/admin/financeiro"

            });

        }

        if (resumo.resultadoOperacional < 0) {

            alertas.push({

                id:
                    `financeiro-resultado-` +
                    resumo.resultadoOperacional,

                categoria: "Financeiro",

                prioridade: "Atenção",

                titulo: "Resultado operacional negativo",

                descricao:
                    "O resultado operacional estimado é de " +
                    formatarMoeda(
                        resumo.resultadoOperacional
                    ) + ".",

                rota: "/admin/financeiro"

            });

        }

        registros
            .filter((item) =>

                item.resultado === "Falha" &&

                agora.getTime() -
                    new Date(item.data).getTime()
                    >= 0 &&

                agora.getTime() -
                    new Date(item.data).getTime()
                    <= 86400000

            )
            .forEach((item) => {

                alertas.push({

                    id: `auditoria-${item.id}`,

                    categoria: "Auditoria",

                    prioridade: "Atenção",

                    titulo: "Falha registrada na auditoria",

                    descricao:
                        `${item.usuarioNome}: ${item.acao}. ` +
                        item.descricao,

                    rota: "/admin/auditoria"

                });

            });

        const usuarios =
            carregarLista("ym_usuarios");

        usuarios
            .filter((item) =>

                ["barbeiro", "funcionario"]
                    .includes(item.perfil)

            )
            .forEach((item) => {

                const jornadas = carregarLista(
                    `ym_jornadas_${item.id}`
                );

                const jornadaAberta = jornadas.find(
                    (jornada) =>
                        jornada.entrada && !jornada.saida
                );

                if (!jornadaAberta) return;

                const horas = (

                    agora.getTime() -
                    new Date(
                        jornadaAberta.entrada
                    ).getTime()

                ) / 3600000;

                if (horas >= 12) {

                    alertas.push({

                        id:
                            `jornada-${jornadaAberta.id}`,

                        categoria: "Jornadas",

                        prioridade: "Atenção",

                        titulo: "Jornada aberta há 12 horas ou mais",

                        descricao:
                            `${item.nome} possui uma jornada ` +
                            `sem registro de saída há ` +
                            `${Math.floor(horas)} horas.`,

                        rota: "/admin/jornadas"

                    });

                }

            });

    }

    const ordemPrioridade = {
        "Crítica": 0,
        "Atenção": 1,
        "Informativa": 2
    };

    const alertasOrdenados = [...alertas].sort(
        (a, b) =>
            ordemPrioridade[a.prioridade] -
            ordemPrioridade[b.prioridade]
    );

    const pendentes = alertas.filter(
        (item) => !visualizados.includes(item.id)
    );

    const criticos = pendentes.filter(
        (item) => item.prioridade === "Crítica"
    );

    const atencao = pendentes.filter(
        (item) => item.prioridade === "Atenção"
    );

    const informativos = pendentes.filter(
        (item) => item.prioridade === "Informativa"
    );

    const alertasFiltrados = alertasOrdenados.filter(
        (item) => {

            const lido =
                visualizados.includes(item.id);

            return (

                (!filtroCategoria ||
                    item.categoria === filtroCategoria) &&

                (!filtroPrioridade ||
                    item.prioridade === filtroPrioridade) &&

                (
                    filtroLeitura === "todos" ||

                    (filtroLeitura === "pendentes" && !lido) ||

                    (filtroLeitura === "visualizados" && lido)
                )

            );

        }
    );

    function salvarVisualizados(novos) {

        try {

            localStorage.setItem(
                CHAVE_ALERTAS,
                JSON.stringify(novos)
            );

            setVisualizados(novos);

            setFeedback(null);

        } catch {

            setFeedback({

                sucesso: false,

                mensagem:
                    "Não foi possível salvar a leitura dos alertas."

            });

        }

    }

    function alternarVisualizacao(id) {

        const novos = visualizados.includes(id)

            ? visualizados.filter(
                (item) => item !== id
            )

            : [...visualizados, id];

        salvarVisualizados(novos);

    }

    function marcarTodos() {

        if (!window.confirm(
            "Marcar todos os alertas atuais como visualizados?"
        )) return;

        salvarVisualizados(

            [...new Set([

                ...visualizados,

                ...alertas.map((item) => item.id)

            ])]

        );

    }

    return (

        <div className="pagina-admin central-alertas-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        MONITORAMENTO INTELIGENTE
                    </span>

                    <h1>Central de alertas</h1>

                    <p>
                        Acompanhe situações que exigem
                        atenção administrativa e operacional.
                    </p>

                </div>

                <Bell size={36} />

            </section>

            {feedback && (

                <div className="mensagem-erro">
                    {feedback.mensagem}
                </div>

            )}

            <section className="admin-grade-indicadores">

                {[
                    {
                        nome: "Alertas pendentes",
                        total: pendentes.length,
                        icone: Bell
                    },
                    {
                        nome: "Prioridade crítica",
                        total: criticos.length,
                        icone: AlertTriangle
                    },
                    {
                        nome: "Requerem atenção",
                        total: atencao.length,
                        icone: Clock
                    },
                    {
                        nome: "Informativos",
                        total: informativos.length,
                        icone: Mail
                    }
                ].map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            className="admin-card-indicador"
                            key={item.nome}
                        >

                            <div className="admin-indicador-icone">
                                <Icone size={24} />
                            </div>

                            <span>{item.nome}</span>

                            <strong>{item.total}</strong>

                        </article>

                    );

                })}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Monitoramento operacional</h2>

                        <p>

                            Atualizado em{" "}

                            {agora.toLocaleString("pt-BR")}

                        </p>

                        <small>
                            Data de referência: {hoje}
                        </small>

                    </div>

                    <div className="admin-acoes">

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={atualizarDados}
                        >

                            <RefreshCw size={17} />

                            Atualizar

                        </button>

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={marcarTodos}
                            disabled={!pendentes.length}
                        >

                            <CheckCircle2 size={17} />

                            Marcar todos como visualizados

                        </button>

                    </div>

                </div>

                <div className="admin-filtros">

                    <select
                        aria-label="Categoria do alerta"
                        value={filtroCategoria}
                        onChange={(evento) =>
                            setFiltroCategoria(
                                evento.target.value
                            )
                        }
                    >

                        <option value="">
                            Todas as categorias
                        </option>

                        {Object.keys(iconesAlertas).map(
                            (categoria) => (

                                <option
                                    key={categoria}
                                    value={categoria}
                                >
                                    {categoria}
                                </option>

                            )
                        )}

                    </select>

                    <select
                        aria-label="Prioridade"
                        value={filtroPrioridade}
                        onChange={(evento) =>
                            setFiltroPrioridade(
                                evento.target.value
                            )
                        }
                    >

                        <option value="">
                            Todas as prioridades
                        </option>

                        <option value="Crítica">
                            Crítica
                        </option>

                        <option value="Atenção">
                            Atenção
                        </option>

                        <option value="Informativa">
                            Informativa
                        </option>

                    </select>

                    <select
                        aria-label="Situação de leitura"
                        value={filtroLeitura}
                        onChange={(evento) =>
                            setFiltroLeitura(
                                evento.target.value
                            )
                        }
                    >

                        <option value="pendentes">
                            Não visualizados
                        </option>

                        <option value="visualizados">
                            Visualizados
                        </option>

                        <option value="todos">
                            Todos os alertas
                        </option>

                    </select>

                </div>

                {!alertasFiltrados.length ? (

                    <div className="admin-estado-vazio">

                        <CheckCircle2 size={48} />

                        <h3>Nenhum alerta encontrado</h3>

                        <p>
                            Não existem alertas correspondentes
                            aos filtros selecionados.
                        </p>

                    </div>

                ) : (

                    <div className="proprietario-lista-alertas">

                        {alertasFiltrados.map((alerta) => {

                            const Icone =
                                iconesAlertas[alerta.categoria]
                                || Bell;

                            const lido =
                                visualizados.includes(alerta.id);

                            const classe =
                                alerta.prioridade === "Crítica"

                                    ? "critica"

                                    : alerta.prioridade === "Atenção"

                                        ? "atencao"

                                        : "informativa";

                            return (

                                <article
                                    key={alerta.id}
                                    className={
                                        `proprietario-alerta ${classe}` +
                                        (lido ? " visualizado" : "")
                                    }
                                >

                                    <div className="proprietario-alerta-topo">

                                        <div className="proprietario-alerta-icone">

                                            <Icone size={24} />

                                        </div>

                                        <div className="proprietario-alerta-info">

                                            <small>
                                                {alerta.categoria}
                                            </small>

                                            <h3>
                                                {alerta.titulo}
                                            </h3>

                                            <p>
                                                {alerta.descricao}
                                            </p>

                                        </div>

                                        <span
                                            className={
                                                `proprietario-prioridade ${classe}`
                                            }
                                        >
                                            {alerta.prioridade}
                                        </span>

                                    </div>

                                    <div className="admin-acoes">

                                        <Link
                                            to={alerta.rota}
                                            className="botao-secundario"
                                        >

                                            Abrir módulo

                                            <ArrowRight size={16} />

                                        </Link>

                                        <button
                                            type="button"
                                            className="botao-secundario"
                                            onClick={() =>
                                                alternarVisualizacao(
                                                    alerta.id
                                                )
                                            }
                                        >

                                            {lido
                                                ? <EyeOff size={16} />
                                                : <Eye size={16} />}

                                            {lido
                                                ? "Marcar como não visualizado"
                                                : "Marcar como visualizado"}

                                        </button>

                                    </div>

                                </article>

                            );

                        })}

                    </div>

                )}

            </section>

            <div className="admin-aviso-academico">

                <ShieldCheck size={24} />

                <p>
                    Os alertas são gerados a partir dos
                    dados locais da aplicação.
                    A leitura de um alerta não resolve
                    automaticamente a situação identificada.
                    O monitoramento funciona enquanto
                    a aplicação está aberta.
                </p>

            </div>

        </div>

    );

}

export default CentralAlertasAdmin;
