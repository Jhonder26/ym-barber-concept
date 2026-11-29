
import { useState } from "react";

import {
    ChartNoAxesCombined,
    Scissors,
    Users,
    Wallet,
    Target,
    ShieldCheck
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import { useAgendamento } from "../../contexts/AgendamentoContext";
import { statusAgendamento } from "../../data/horarios";

import {
    formatarMoeda,
    formatarDataLocal
} from "../../utils/agendamentoUtils";

const cores = [
    "#C9A66B",
    "#A8ADB5",
    "#F5F0E6",
    "#8C7048",
    "#777777",
    "#D8C3A0",
    "#565D65",
    "#E5D8C3",
    "#B58B50"
];

const estiloTooltip = {
    backgroundColor: "#1C1C1C",
    border: "1px solid #C9A66B",
    borderRadius: "8px",
    color: "#F5F0E6"
};

function DesempenhoBarbeiro() {

    const { obterAgendamentosBarbeiro } = useAgendamento();

    const [periodo, setPeriodo] = useState("30");

    const agendamentos = obterAgendamentosBarbeiro();

    const hoje = formatarDataLocal(new Date());

    const dataInicial = new Date();

    dataInicial.setDate(
        dataInicial.getDate() - (Number(periodo) - 1)
    );

    const limite = formatarDataLocal(dataInicial);

    const registros = agendamentos.filter(
        (item) =>
            item.data <= hoje &&
            (periodo === "todos" || item.data >= limite)
    );

    const concluidos = registros.filter(
        (item) =>
            item.status === statusAgendamento.CONCLUIDO
    );

    const cancelados = registros.filter(
        (item) =>
            item.status === statusAgendamento.CANCELADO
    );

    const ausencias = registros.filter(
        (item) =>
            item.status === statusAgendamento.NAO_COMPARECEU
    );

    const receita = concluidos.reduce(
        (total, item) =>
            total + Number(item.valorTotal || 0),
        0
    );

    const clientes = new Set(
        concluidos.map((item) => item.clienteId)
    ).size;

    const ticketMedio = concluidos.length
        ? receita / concluidos.length
        : 0;

    const encerrados =
        concluidos.length +
        cancelados.length +
        ausencias.length;

    const taxaConclusao = encerrados
        ? Math.round(
            (concluidos.length / encerrados) * 100
        )
        : 0;

    const mapaServicos = new Map();

    concluidos.forEach((item) => {

        const nome = item.servicoNome;

        const atual = mapaServicos.get(nome) || {
            nome,
            quantidade: 0,
            receita: 0
        };

        atual.quantidade += 1;
        atual.receita += Number(item.valorTotal || 0);

        mapaServicos.set(nome, atual);

    });

    const dadosServicos = Array.from(
        mapaServicos.values()
    ).sort(
        (a, b) => b.quantidade - a.quantidade
    );

    const mapaReceita = new Map();

    concluidos.forEach((item) => {

        const mes = item.data.slice(0, 7);

        const atual = mapaReceita.get(mes) || 0;

        mapaReceita.set(
            mes,
            atual + Number(item.valorTotal || 0)
        );

    });

    const dadosReceita = Array.from(
        mapaReceita.entries()
    )
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([mes, valor]) => {

            const [ano, numeroMes] = mes.split("-");

            return {
                periodo: `${numeroMes}/${ano}`,
                receita: valor
            };

        });

    const dadosStatus = [
        {
            nome: "Concluídos",
            quantidade: concluidos.length
        },
        {
            nome: "Cancelados",
            quantidade: cancelados.length
        },
        {
            nome: "Ausências",
            quantidade: ausencias.length
        }
    ].filter((item) => item.quantidade > 0);

    const indicadores = [
        {
            titulo: "Serviços concluídos",
            valor: concluidos.length,
            icone: Scissors
        },
        {
            titulo: "Clientes atendidos",
            valor: clientes,
            icone: Users
        },
        {
            titulo: "Receita gerada",
            valor: formatarMoeda(receita),
            icone: Wallet
        },
        {
            titulo: "Taxa de conclusão",
            valor: `${taxaConclusao}%`,
            icone: Target
        }
    ];

    return (
        <div className="pagina-desempenho-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        INTELIGÊNCIA PROFISSIONAL
                    </span>

                    <h1>Meu desempenho</h1>

                    <p>
                        Acompanhe seus resultados, produtividade
                        e evolução profissional.
                    </p>

                </div>

                <div className="campo-formulario">

                    <label htmlFor="periodo-desempenho">
                        Período de análise
                    </label>

                    <select
                        id="periodo-desempenho"
                        value={periodo}
                        onChange={(evento) =>
                            setPeriodo(evento.target.value)
                        }
                    >

                        <option value="7">
                            Últimos 7 dias
                        </option>

                        <option value="30">
                            Últimos 30 dias
                        </option>

                        <option value="90">
                            Últimos 90 dias
                        </option>

                        <option value="todos">
                            Todo o histórico
                        </option>

                    </select>

                </div>

            </section>

            <section className="grade-indicadores-barbeiro">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (
                        <article
                            key={item.titulo}
                            className="card-indicador-barbeiro"
                        >

                            <div className="indicador-barbeiro-icone">
                                <Icone size={24} />
                            </div>

                            <span>{item.titulo}</span>

                            <strong>{item.valor}</strong>

                        </article>
                    );

                })}

            </section>

            <section className="grade-graficos-barbeiro">

                <article className="card-grafico-barbeiro">

                    <h2>Receita por mês</h2>

                    <p>Valor dos serviços concluídos.</p>

                    {dadosReceita.length > 0 ? (

                        <div className="grafico-barbeiro">

                            <ResponsiveContainer
                                width="100%"
                                height={280}
                            >

                                <BarChart data={dadosReceita}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#292D30"
                                    />

                                    <XAxis
                                        dataKey="periodo"
                                        stroke="#A8ADB5"
                                    />

                                    <YAxis
                                        stroke="#A8ADB5"
                                        tickFormatter={(valor) =>
                                            `R$ ${valor}`
                                        }
                                    />

                                    <Tooltip
                                        contentStyle={estiloTooltip}
                                        itemStyle={{ color: "#F5F0E6" }}
                                        formatter={(valor) =>
                                            [
                                                formatarMoeda(valor),
                                                "Receita"
                                            ]
                                        }
                                    />

                                    <Bar
                                        dataKey="receita"
                                        fill="#C9A66B"
                                        radius={[6, 6, 0, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </div>

                    ) : (

                        <div className="barbeiro-estado-vazio">

                            <ChartNoAxesCombined size={40} />

                            <p>
                                Nenhuma receita registrada no período.
                            </p>

                        </div>

                    )}

                </article>

                <article className="card-grafico-barbeiro">

                    <h2>Situação dos atendimentos</h2>

                    <p>Distribuição dos agendamentos encerrados.</p>

                    {dadosStatus.length > 0 ? (

                        <div className="grafico-barbeiro">

                            <ResponsiveContainer
                                width="100%"
                                height={280}
                            >

                                <PieChart>

                                    <Pie
                                        data={dadosStatus}
                                        dataKey="quantidade"
                                        nameKey="nome"
                                        innerRadius={55}
                                        outerRadius={90}
                                        paddingAngle={3}
                                    >

                                        {dadosStatus.map((item) => (

                                            <Cell
                                                key={item.nome}
                                                fill={
                                                    item.nome === "Concluídos"
                                                        ? "#2E9D68"
                                                        : item.nome === "Cancelados"
                                                            ? "#D9534F"
                                                            : "#E6B450"
                                                }
                                            />

                                        ))}

                                    </Pie>

                                    <Tooltip
                                        contentStyle={estiloTooltip}
                                        itemStyle={{ color: "#F5F0E6" }}
                                    />

                                    <Legend />

                                </PieChart>

                            </ResponsiveContainer>

                        </div>

                    ) : (

                        <div className="barbeiro-estado-vazio">

                            <Target size={40} />

                            <p>Nenhum atendimento encerrado.</p>

                        </div>

                    )}

                </article>

                <article className="card-grafico-barbeiro">

                    <h2>Serviços mais realizados</h2>

                    <p>Distribuição por tipo de serviço.</p>

                    {dadosServicos.length > 0 ? (

                        <div className="grafico-barbeiro">

                            <ResponsiveContainer
                                width="100%"
                                height={300}
                            >

                                <PieChart>

                                    <Pie
                                        data={dadosServicos}
                                        dataKey="quantidade"
                                        nameKey="nome"
                                        outerRadius={85}
                                    >

                                        {dadosServicos.map((item, indice) => (

                                            <Cell
                                                key={item.nome}
                                                fill={
                                                    cores[indice % cores.length]
                                                }
                                            />

                                        ))}

                                    </Pie>

                                    <Tooltip
                                        contentStyle={estiloTooltip}
                                        itemStyle={{ color: "#F5F0E6" }}
                                    />

                                    <Legend />

                                </PieChart>

                            </ResponsiveContainer>

                        </div>

                    ) : (

                        <div className="barbeiro-estado-vazio">

                            <Scissors size={40} />

                            <p>Nenhum serviço concluído no período.</p>

                        </div>

                    )}

                </article>

                <article className="card-grafico-barbeiro">

                    <h2>Resumo profissional</h2>

                    <div className="resumo-desempenho-barbeiro">

                        <div>
                            <span>Ticket médio</span>
                            <strong>{formatarMoeda(ticketMedio)}</strong>
                        </div>

                        <div>
                            <span>Agendamentos no período</span>
                            <strong>{registros.length}</strong>
                        </div>

                        <div>
                            <span>Serviços concluídos</span>
                            <strong>{concluidos.length}</strong>
                        </div>

                        <div>
                            <span>Cancelamentos</span>
                            <strong>{cancelados.length}</strong>
                        </div>

                        <div>
                            <span>Ausências</span>
                            <strong>{ausencias.length}</strong>
                        </div>

                        <div>

                            <span>Serviço mais realizado</span>

                            <strong>
                                {dadosServicos[0]?.nome || "Sem registros"}
                            </strong>

                        </div>

                    </div>

                </article>

            </section>

            <div className="barbeiro-aviso-academico">

                <ShieldCheck size={20} />

                <p>
                    Os indicadores são calculados com os registros
                    locais do sistema. A receita gerada representa
                    o valor dos serviços concluídos, não o salário
                    ou a comissão do profissional.
                </p>

            </div>

        </div>
    );
}

export default DesempenhoBarbeiro;
