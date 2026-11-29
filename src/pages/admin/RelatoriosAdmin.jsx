
import { useState } from "react";

import {
    BarChart3,
    Download,
    CalendarDays,
    Users,
    Scissors,
    ShoppingBag,
    Wallet,
    Package,
    Printer
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import {
    useAgendamento
} from "../../contexts/AgendamentoContext";

import {
    useComanda
} from "../../contexts/ComandaContext";

import {
    formatarMoeda,
    formatarData
} from "../../utils/financeiroUtils";

function dataLocal(valor) {

    if (!valor) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        return valor;
    }

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
        return "";
    }

    return [
        data.getFullYear(),
        String(data.getMonth() + 1).padStart(2, "0"),
        String(data.getDate()).padStart(2, "0")
    ].join("-");

}

function RelatoriosAdmin() {

    const { agendamentos } = useAgendamento();

    const {
        comandas,
        movimentacoes
    } = useComanda();

    const [inicio, setInicio] = useState("");

    const [fim, setFim] = useState("");

    const [tipo, setTipo] = useState("atendimentos");

    const [mensagem, setMensagem] = useState("");

    const periodoValido =
        !inicio || !fim || inicio <= fim;

    function pertencePeriodo(valor) {

        const data = dataLocal(valor);

        return (

            periodoValido &&

            Boolean(data) &&

            (!inicio || data >= inicio) &&

            (!fim || data <= fim)

        );

    }

    const reservas = agendamentos.filter(
        (item) => pertencePeriodo(item.data)
    );

    const concluidos = reservas.filter(
        (item) => item.status === "Concluído"
    );

    const cancelados = reservas.filter(
        (item) => item.status === "Cancelado"
    );

    const clientes = new Set(
        concluidos.map((item) => item.clienteId)
    ).size;

    const valorServicos = concluidos.reduce(
        (total, item) =>
            total + Number(item.valorTotal || 0),
        0
    );

    const produtosEntregues = comandas.flatMap(
        (comanda) =>

            (comanda.pedidos || [])

                .filter(
                    (pedido) =>
                        pedido.status === "Entregue" &&
                        pertencePeriodo(pedido.entregueEm)
                )

                .map((pedido) => ({
                    ...pedido,
                    clienteNome: comanda.clienteNome
                }))

    );

    const valorProdutos = produtosEntregues.reduce(
        (total, item) =>
            total +
            Number(item.quantidade) *
            Number(item.precoUnitario),
        0
    );

    const movimentos = movimentacoes.filter(
        (item) => pertencePeriodo(item.data)
    );

    const consumoInterno = movimentos.filter(
        (item) =>
            item.tipo === "Saída" &&
            item.motivo === "Consumo interno"
    );

    const custoInterno = consumoInterno.reduce(
        (total, item) =>
            total +
            Number(item.quantidade) *
            Number(item.custoUnitario),
        0
    );

    const indicadores = [

        {
            titulo: "Atendimentos concluídos",
            valor: concluidos.length,
            icone: Scissors
        },

        {
            titulo: "Clientes atendidos",
            valor: clientes,
            icone: Users
        },

        {
            titulo: "Valor dos serviços realizados",
            valor: formatarMoeda(valorServicos),
            icone: Wallet
        },

        {
            titulo: "Valor dos produtos entregues",
            valor: formatarMoeda(valorProdutos),
            icone: ShoppingBag
        },

        {
            titulo: "Custo de consumo interno",
            valor: formatarMoeda(custoInterno),
            icone: Package
        }

    ];

    const desempenho = Array.from(

        concluidos.reduce((mapa, item) => {

            const nome = item.barbeiroNome;

            const anterior = mapa.get(nome) || {
                nome,
                atendimentos: 0,
                valor: 0
            };

            anterior.atendimentos += 1;

            anterior.valor +=
                Number(item.valorTotal || 0);

            mapa.set(nome, anterior);

            return mapa;

        }, new Map()).values()

    ).sort(
        (a, b) => b.atendimentos - a.atendimentos
    );

    const relatorios = {

        atendimentos: {

            titulo: "Relatório de atendimentos",

            colunas: [
                "Data",
                "Cliente",
                "Barbeiro",
                "Serviço",
                "Status",
                "Valor"
            ],

            linhas: reservas.map((item) => [

                formatarData(item.data),

                item.clienteNome,

                item.barbeiroNome,

                item.servicoNome,

                item.status,

                formatarMoeda(item.valorTotal)

            ])

        },

        barbeiros: {

            titulo: "Desempenho dos barbeiros",

            colunas: [
                "Profissional",
                "Atendimentos concluídos",
                "Valor dos serviços"
            ],

            linhas: desempenho.map((item) => [

                item.nome,

                item.atendimentos,

                formatarMoeda(item.valor)

            ])

        },

        produtos: {

            titulo: "Relatório de produtos entregues",

            colunas: [
                "Data",
                "Cliente",
                "Produto",
                "Quantidade",
                "Valor total"
            ],

            linhas: produtosEntregues.map((item) => [

                formatarData(item.entregueEm),

                item.clienteNome,

                item.produtoNome,

                item.quantidade,

                formatarMoeda(
                    item.quantidade * item.precoUnitario
                )

            ])

        },

        estoque: {

            titulo: "Relatório de movimentações",

            colunas: [
                "Data",
                "Produto",
                "Tipo",
                "Quantidade",
                "Motivo",
                "Responsável",
                "Custo"
            ],

            linhas: movimentos.map((item) => [

                formatarData(item.data),

                item.produtoNome,

                item.tipo,

                item.quantidade,

                item.motivo,

                item.responsavelNome ||
                    item.responsavelId,

                formatarMoeda(
                    item.quantidade * item.custoUnitario
                )

            ])

        },

        consumo: {

            titulo: "Relatório de consumo interno",

            colunas: [
                "Data",
                "Produto",
                "Colaborador",
                "Quantidade",
                "Custo total"
            ],

            linhas: consumoInterno.map((item) => [

                formatarData(item.data),

                item.produtoNome,

                item.responsavelNome ||
                    item.responsavelId,

                item.quantidade,

                formatarMoeda(
                    item.quantidade * item.custoUnitario
                )

            ])

        }

    };

    const relatorio = relatorios[tipo];

    function protegerCelula(valor) {

        let texto = String(valor ?? "");

        if (/^[\s]*[=+\-@]/.test(texto)) {
            texto = "'" + texto;
        }

        return '"' +
            texto.replace(/"/g, '""') +
            '"';

    }

    function exportarCSV() {

        if (!periodoValido) {

            setMensagem("Selecione um período válido.");

            return;

        }

        if (relatorio.linhas.length === 0) {

            setMensagem("Não existem dados para exportar.");

            return;

        }

        const conteudo = [

            relatorio.colunas,

            ...relatorio.linhas

        ].map(
            (linha) =>
                linha.map(protegerCelula).join(";")
        ).join("\r\n");

        const arquivo = new Blob(

            ["\uFEFF", conteudo],

            {
                type: "text/csv;charset=utf-8;"
            }

        );

        const url = URL.createObjectURL(arquivo);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `YM-Relatorio-${tipo}-${dataLocal(new Date())}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );

        setMensagem("Exportação CSV iniciada.");

    }

    return (

        <div className="pagina-admin relatorios-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        INTELIGÊNCIA ADMINISTRATIVA
                    </span>

                    <h1>Relatórios e estatísticas</h1>

                    <p>
                        Transforme os registros da empresa
                        em informações para a gestão.
                    </p>

                </div>

                <button
                    type="button"
                    className="botao-secundario"
                    onClick={() => window.print()}
                >

                    <Printer size={19} />

                    Imprimir

                </button>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <h2>Período de análise</h2>

                    <CalendarDays size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="campo-formulario">

                        <label htmlFor="relatorio-inicio">
                            Data inicial
                        </label>

                        <input
                            id="relatorio-inicio"
                            type="date"
                            value={inicio}
                            onChange={(e) =>
                                setInicio(e.target.value)
                            }
                        />

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="relatorio-fim">
                            Data final
                        </label>

                        <input
                            id="relatorio-fim"
                            type="date"
                            value={fim}
                            onChange={(e) =>
                                setFim(e.target.value)
                            }
                        />

                    </div>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={() => {

                            setInicio("");

                            setFim("");

                        }}
                    >

                        Todo o período

                    </button>

                </div>

                {!periodoValido && (

                    <p className="mensagem-erro">
                        Período inválido.
                    </p>

                )}

            </section>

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

                            <strong>
                                {periodoValido
                                    ? item.valor
                                    : "—"}
                            </strong>

                        </article>

                    );

                })}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Desempenho profissional</h2>

                        <p>
                            Atendimentos concluídos por barbeiro.
                        </p>

                    </div>

                    <BarChart3 size={24} />

                </div>

                <div className="admin-grade-resumo">

                    <div>

                        <span>Agendamentos</span>

                        <strong>{reservas.length}</strong>

                    </div>

                    <div>

                        <span>Concluídos</span>

                        <strong>{concluidos.length}</strong>

                    </div>

                    <div>

                        <span>Cancelados</span>

                        <strong>{cancelados.length}</strong>

                    </div>

                </div>

                {desempenho.length > 0 ? (

                    <div className="admin-grafico">

                        <ResponsiveContainer
                            width="100%"
                            height={300}
                        >

                            <BarChart data={desempenho}>

                                <CartesianGrid
                                    stroke="#393939"
                                    strokeDasharray="3 3"
                                />

                                <XAxis
                                    dataKey="nome"
                                    stroke="#A8ADB5"
                                    tick={{ fontSize: 11 }}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    stroke="#A8ADB5"
                                />

                                <Tooltip
                                    contentStyle={{
                                        background: "#1C1C1C",
                                        border: "1px solid #C9A66B",
                                        color: "#F5F0E6"
                                    }}
                                />

                                <Bar
                                    dataKey="atendimentos"
                                    name="Atendimentos"
                                    fill="#C9A66B"
                                    radius={[6, 6, 0, 0]}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                ) : (

                    <div className="admin-estado-vazio">

                        <BarChart3 size={40} />

                        <p>
                            Nenhum atendimento concluído
                            no período.
                        </p>

                    </div>

                )}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>{relatorio.titulo}</h2>

                        <p>
                            {relatorio.linhas.length}
                            {" "}registro(s).
                        </p>

                    </div>

                    <button
                        type="button"
                        className="botao-primario"
                        onClick={exportarCSV}
                        disabled={!periodoValido}
                    >

                        <Download size={19} />

                        Exportar CSV

                    </button>

                </div>

                <div className="admin-filtros">

                    <select
                        aria-label="Tipo de relatório"
                        value={tipo}
                        onChange={(e) => {

                            setTipo(e.target.value);

                            setMensagem("");

                        }}
                    >

                        <option value="atendimentos">
                            Atendimentos
                        </option>

                        <option value="barbeiros">
                            Desempenho dos barbeiros
                        </option>

                        <option value="produtos">
                            Produtos entregues
                        </option>

                        <option value="estoque">
                            Movimentações de estoque
                        </option>

                        <option value="consumo">
                            Consumo interno
                        </option>

                    </select>

                </div>

                {mensagem && (

                    <p role="status">{mensagem}</p>

                )}

                <div className="admin-tabela-container">

                    <table className="admin-tabela">

                        <thead>

                            <tr>

                                {relatorio.colunas.map(
                                    (coluna) => (

                                        <th key={coluna}>
                                            {coluna}
                                        </th>

                                    )
                                )}

                            </tr>

                        </thead>

                        <tbody>

                            {relatorio.linhas.map(
                                (linha, indice) => (

                                    <tr key={indice}>

                                        {linha.map(
                                            (valor, posicao) => (

                                                <td key={posicao}>
                                                    {valor}
                                                </td>

                                            )
                                        )}

                                    </tr>

                                )
                            )}

                        </tbody>

                    </table>

                </div>

                {relatorio.linhas.length === 0 && (

                    <div className="admin-estado-vazio">

                        <BarChart3 size={36} />

                        <p>Nenhum registro encontrado.</p>

                    </div>

                )}

            </section>

            <div className="admin-aviso-academico">

                <Wallet size={22} />

                <p>
                    Os valores de serviços e produtos
                    representam resultados operacionais.
                    Para consultar recebimentos, despesas
                    e saldo de caixa, utilize o painel financeiro.
                </p>

            </div>

        </div>

    );

}

export default RelatoriosAdmin;
