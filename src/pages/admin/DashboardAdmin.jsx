
import { Link } from "react-router-dom";

import {
    Wallet,
    TrendingUp,
    TrendingDown,
    CalendarDays,
    Scissors,
    Users,
    Receipt,
    Package,
    AlertTriangle,
    ArrowRight,
    ArrowDownLeft,
    ArrowUpRight,
    ShoppingBag,
    ShieldCheck,
    Coffee,
    ChartNoAxesCombined
} from "lucide-react";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    PieChart,
    Pie,
    Cell
} from "recharts";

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
    formatarMoeda,
    formatarData,
    obterDataLocal
} from "../../utils/financeiroUtils";

function CardIndicador({
    titulo,
    valor,
    descricao,
    icone: Icone,
    destaque = ""
}) {

    return (

        <article className="admin-card-indicador">

            <div className="admin-indicador-topo">

                <div className="admin-indicador-icone">

                    <Icone size={23} />

                </div>

            </div>

            <span>{titulo}</span>

            <strong className={destaque}>

                {valor}

            </strong>

            <small>{descricao}</small>

        </article>
    );
}

function DashboardAdmin() {

    const { usuario } = useAuth();

    const { agendamentos } = useAgendamento();

    const {
        comandas,
        produtos
    } = useComanda();

    const {
        resumo,
        vendas,
        dadosMensais,
        transacoes,
        erroArmazenamento
    } = useFinanceiro();

    const hoje = obterDataLocal();

    const agendamentosHoje = agendamentos.filter(
        (item) => item.data === hoje
    );

    const concluidos = agendamentos.filter(
        (item) => item.status === "Concluído"
    );

    const clientesAtendidos = new Set(

        concluidos.map(
            (item) => item.clienteId
        )

    ).size;

    const comandasAbertas = comandas.filter(

        (item) => [

            "Aberta",
            "Aguardando pagamento"

        ].includes(item.status)
    );

    const comandasFechadas = comandas.filter(

        (item) => item.status === "Fechada"
    );

    const estoqueBaixo = produtos.filter(

        (item) =>
            item.ativo &&
            item.estoque <= item.estoqueMinimo
    );

    const dadosVendas = [

        {
            nome: "Serviços",
            valor: vendas.servicos,
            cor: "#C9A66B"
        },

        {
            nome: "Produtos",
            valor: vendas.produtos,
            cor: "#A8ADB5"
        }

    ].filter(
        (item) => item.valor > 0
    );

    const indicadores = [

        {
            titulo: "Receita recebida",
            valor: formatarMoeda(
                resumo.totalReceitas
            ),
            descricao: "Pagamentos confirmados",
            icone: Wallet,
            destaque: "valor-positivo"
        },

        {
            titulo: "Despesas registradas",
            valor: formatarMoeda(
                resumo.totalDespesas
            ),
            descricao: "Despesas administrativas",
            icone: TrendingDown
        },

        {
            titulo: "Saldo de caixa",
            valor: formatarMoeda(
                resumo.saldoCaixa
            ),
            descricao: "Receitas menos despesas",
            icone: TrendingUp,
            destaque: resumo.saldoCaixa >= 0
                ? "valor-positivo"
                : "valor-negativo"
        },

        {
            titulo: "Resultado operacional",
            valor: formatarMoeda(
                resumo.resultadoOperacional
            ),
            descricao: "Resultado estimado após custos",
            icone: ChartNoAxesCombined,
            destaque:
                resumo.resultadoOperacional >= 0
                    ? "valor-positivo"
                    : "valor-negativo"
        },

        {
            titulo: "Agendamentos de hoje",
            valor: agendamentosHoje.length,
            descricao: "Reservas do dia",
            icone: CalendarDays
        },

        {
            titulo: "Atendimentos concluídos",
            valor: concluidos.length,
            descricao: "Histórico geral",
            icone: Scissors
        },

        {
            titulo: "Clientes atendidos",
            valor: clientesAtendidos,
            descricao: "Clientes únicos",
            icone: Users
        },

        {
            titulo: "Comandas fechadas",
            valor: comandasFechadas.length,
            descricao:
                `${comandasAbertas.length} em andamento`,
            icone: Receipt
        }
    ];

    const atalhos = [

        {
            nome: "Gestão financeira",
            descricao: "Receitas e despesas",
            caminho: "/admin/financeiro",
            icone: Wallet
        },

        {
            nome: "Controle de estoque",
            descricao: "Produtos e movimentações",
            caminho: "/admin/estoque",
            icone: Package
        },

        {
            nome: "Equipe profissional",
            descricao: "Gestão dos colaboradores",
            caminho: "/admin/funcionarios",
            icone: Users
        },

        {
            nome: "Relatórios gerenciais",
            descricao: "Indicadores de desempenho",
            caminho: "/admin/relatorios",
            icone: ChartNoAxesCombined
        }
    ];

    return (

        <div className="pagina-admin dashboard-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">

                        <ShieldCheck size={16} />

                        GESTÃO INTELIGENTE

                    </span>

                    <h1>

                        Visão geral do negócio

                    </h1>

                    <p>

                        Bem-vindo, {usuario?.nome}.
                        Acompanhe os resultados e as
                        operações da YM Barber Concept.

                    </p>

                </div>

                <Link
                    to="/admin/relatorios"
                    className="botao-primario"
                >

                    <ChartNoAxesCombined size={19} />

                    Ver relatórios

                </Link>

            </section>

            {erroArmazenamento && (

                <div className="mensagem-erro">

                    {erroArmazenamento}

                </div>

            )}

            <section className="admin-grade-indicadores">

                {indicadores.map((item) => (

                    <CardIndicador
                        key={item.titulo}
                        {...item}
                    />

                ))}

            </section>

            <section className="admin-grade-graficos">

                <article className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Evolução financeira</h2>

                            <p>

                                Resultados dos últimos
                                seis meses.

                            </p>

                        </div>

                        <TrendingUp size={23} />

                    </div>

                    <div className="admin-grafico">

                        <ResponsiveContainer
                            width="100%"
                            height={300}
                        >

                            <AreaChart
                                data={dadosMensais}
                            >

                                <defs>

                                    <linearGradient
                                        id="receitaAdmin"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >

                                        <stop
                                            offset="0%"
                                            stopColor="#C9A66B"
                                            stopOpacity={0.45}
                                        />

                                        <stop
                                            offset="100%"
                                            stopColor="#C9A66B"
                                            stopOpacity={0}
                                        />

                                    </linearGradient>

                                </defs>

                                <CartesianGrid
                                    stroke="#393939"
                                    strokeDasharray="3 3"
                                />

                                <XAxis
                                    dataKey="mes"
                                    stroke="#A8ADB5"
                                />

                                <YAxis
                                    stroke="#A8ADB5"
                                    width={85}
                                    tickFormatter={
                                        (valor) =>
                                            `R$ ${valor}`
                                    }
                                />

                                <Tooltip
                                    formatter={
                                        (valor) =>
                                            formatarMoeda(valor)
                                    }
                                    contentStyle={{
                                        background: "#1C1C1C",
                                        border: "1px solid #C9A66B",
                                        borderRadius: "10px",
                                        color: "#F5F0E6"
                                    }}
                                />

                                <Legend />

                                <Area
                                    type="monotone"
                                    dataKey="receitas"
                                    name="Receitas"
                                    stroke="#C9A66B"
                                    fill="url(#receitaAdmin)"
                                    strokeWidth={3}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="despesas"
                                    name="Despesas"
                                    stroke="#D9534F"
                                    fill="transparent"
                                    strokeWidth={2}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="custos"
                                    name="Custos"
                                    stroke="#A8ADB5"
                                    fill="transparent"
                                    strokeWidth={2}
                                />

                            </AreaChart>

                        </ResponsiveContainer>

                    </div>

                </article>

                <article className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Composição das vendas</h2>

                            <p>

                                Serviços e produtos.

                            </p>

                        </div>

                        <ShoppingBag size={23} />

                    </div>

                    {dadosVendas.length > 0 ? (

                        <>

                            <ResponsiveContainer
                                width="100%"
                                height={250}
                            >

                                <PieChart>

                                    <Pie
                                        data={dadosVendas}
                                        dataKey="valor"
                                        nameKey="nome"
                                        innerRadius={60}
                                        outerRadius={95}
                                        paddingAngle={3}
                                    >

                                        {dadosVendas.map(
                                            (item) => (

                                                <Cell
                                                    key={item.nome}
                                                    fill={item.cor}
                                                />

                                            )
                                        )}

                                    </Pie>

                                    <Tooltip
                                        formatter={
                                            (valor) =>
                                                formatarMoeda(valor)
                                        }
                                        contentStyle={{
                                            background: "#1C1C1C",
                                            border: "1px solid #C9A66B",
                                            borderRadius: "10px"
                                        }}
                                    />

                                    <Legend />

                                </PieChart>

                            </ResponsiveContainer>

                            <div className="admin-total-vendas">

                                <span>Total de vendas</span>

                                <strong>

                                    {formatarMoeda(vendas.total)}

                                </strong>

                            </div>

                        </>

                    ) : (

                        <div className="admin-estado-vazio">

                            <ShoppingBag size={40} />

                            <p>

                                Nenhuma venda registrada.

                            </p>

                        </div>

                    )}

                </article>

            </section>

            <section className="admin-grade-operacoes">

                <article className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Movimentações recentes</h2>

                            <p>

                                Últimos registros financeiros.

                            </p>

                        </div>

                        <Link to="/admin/financeiro">

                            Ver tudo <ArrowRight size={16} />

                        </Link>

                    </div>

                    {transacoes.length === 0 ? (

                        <div className="admin-estado-vazio">

                            <Wallet size={36} />

                            <p>

                                Nenhuma movimentação registrada.

                            </p>

                        </div>

                    ) : (

                        <div className="admin-lista-movimentos">

                            {transacoes.slice(0, 6).map(
                                (item) => (

                                    <div
                                        key={item.id}
                                        className="admin-movimento"
                                    >

                                        <div
                                            className={
                                                `admin-movimento-icone ${
                                                    item.tipo === "Receita"
                                                        ? "entrada"
                                                        : "saida"
                                                }`
                                            }
                                        >

                                            {item.tipo === "Receita"
                                                ? <ArrowDownLeft size={21} />
                                                : <ArrowUpRight size={21} />
                                            }

                                        </div>

                                        <div className="admin-movimento-info">

                                            <strong>

                                                {item.descricao}

                                            </strong>

                                            <small>

                                                {item.categoria}
                                                {" · "}
                                                {formatarData(item.data)}

                                            </small>

                                        </div>

                                        <strong
                                            className={
                                                item.tipo === "Receita"
                                                    ? "valor-positivo"
                                                    : "valor-negativo"
                                            }
                                        >

                                            {item.tipo === "Receita"
                                                ? "+"
                                                : "−"}

                                            {" "}

                                            {formatarMoeda(item.valor)}

                                        </strong>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </article>

                <article className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Alertas de estoque</h2>

                            <p>

                                Produtos que precisam
                                de atenção.

                            </p>

                        </div>

                        <AlertTriangle size={24} />

                    </div>

                    {estoqueBaixo.length === 0 ? (

                        <div className="admin-estado-vazio">

                            <Package size={38} />

                            <strong>

                                Estoque em situação regular

                            </strong>

                            <p>

                                Nenhum produto abaixo
                                do limite definido.

                            </p>

                        </div>

                    ) : (

                        <div className="admin-lista-alertas">

                            {estoqueBaixo.slice(0, 6).map(
                                (produto) => (

                                    <div
                                        key={produto.id}
                                        className="admin-alerta-estoque"
                                    >

                                        <AlertTriangle size={20} />

                                        <div>

                                            <strong>

                                                {produto.nome}

                                            </strong>

                                            <small>

                                                Mínimo:
                                                {" "}
                                                {produto.estoqueMinimo}

                                            </small>

                                        </div>

                                        <span>

                                            {produto.estoque} un.

                                        </span>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                    <Link
                        to="/admin/estoque"
                        className="botao-secundario"
                    >

                        Gerenciar estoque

                        <ArrowRight size={17} />

                    </Link>

                </article>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Resumo operacional</h2>

                        <p>

                            Informações gerais da empresa.

                        </p>

                    </div>

                </div>

                <div className="admin-grade-resumo">

                    <div>

                        <Coffee size={23} />

                        <span>Custos operacionais</span>

                        <strong>

                            {formatarMoeda(
                                resumo.totalCustos
                            )}

                        </strong>

                    </div>

                    <div>

                        <TrendingUp size={23} />

                        <span>Margem estimada</span>

                        <strong>

                            {resumo.margem.toLocaleString(
                                "pt-BR",
                                {
                                    maximumFractionDigits: 2
                                }
                            )}%

                        </strong>

                    </div>

                    <div>

                        <Receipt size={23} />

                        <span>Comandas em andamento</span>

                        <strong>

                            {comandasAbertas.length}

                        </strong>

                    </div>

                    <div>

                        <Package size={23} />

                        <span>Produtos com estoque baixo</span>

                        <strong>

                            {estoqueBaixo.length}

                        </strong>

                    </div>

                </div>

            </section>

            <section className="admin-secao-atalhos">

                <h2>Acesso rápido</h2>

                <div className="admin-grade-atalhos">

                    {atalhos.map((item) => {

                        const Icone = item.icone;

                        return (

                            <Link
                                key={item.caminho}
                                to={item.caminho}
                                className="admin-atalho"
                            >

                                <Icone size={27} />

                                <div>

                                    <strong>

                                        {item.nome}

                                    </strong>

                                    <span>

                                        {item.descricao}

                                    </span>

                                </div>

                                <ArrowRight size={18} />

                            </Link>

                        );

                    })}

                </div>

            </section>

            <div className="admin-aviso-academico">

                <ShieldCheck size={22} />

                <p>

                    Ambiente acadêmico demonstrativo.
                    Os indicadores financeiros são
                    simulados e não substituem
                    registros contábeis oficiais.

                </p>

            </div>

        </div>
    );
}

export default DashboardAdmin;
