
import { useState } from "react";

import {
    Coffee,
    Sandwich,
    Users,
    Wallet,
    Package,
    Search,
    CalendarDays,
    TrendingDown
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
    useComanda
} from "../../contexts/ComandaContext";

import usuariosIniciais from "../../data/usuarios";

import {
    formatarMoeda,
    formatarData,
    filtrarPorPeriodo
} from "../../utils/financeiroUtils";

function carregarUsuarios() {

    try {

        const dados = JSON.parse(
            localStorage.getItem("ym_usuarios") ||
            JSON.stringify(usuariosIniciais)
        );

        return Array.isArray(dados)
            ? dados
            : usuariosIniciais;

    } catch {

        return usuariosIniciais;

    }

}

function ConsumoInternoAdmin() {

    const {
        produtos,
        movimentacoes
    } = useComanda();

    const [busca, setBusca] = useState("");

    const [colaborador, setColaborador] =
        useState("Todos");

    const [inicio, setInicio] = useState("");

    const [fim, setFim] = useState("");

    const usuarios = carregarUsuarios();

    const produtosInternos = produtos.filter(
        (item) =>
            item.finalidade === "interno" &&
            item.ativo
    );

    const consumos = movimentacoes.filter(
        (item) =>
            item.tipo === "Saída" &&
            item.motivo === "Consumo interno"
    );

    function nomeColaborador(item) {

        return item.responsavelNome ||

            usuarios.find(
                (usuario) =>
                    usuario.id === item.responsavelId
            )?.nome ||

            item.responsavelId ||

            "Não identificado";

    }

    const colaboradores = Array.from(

        new Map(

            consumos.map(
                (item) => [

                    item.responsavelId,

                    {
                        id: item.responsavelId,
                        nome: nomeColaborador(item)
                    }

                ]
            )

        ).values()

    );

    const periodoValido =
        !inicio || !fim || inicio <= fim;

    const registros = filtrarPorPeriodo(
        consumos,
        inicio,
        fim
    ).filter((item) => {

        const texto = [
            item.produtoNome,
            nomeColaborador(item)
        ].join(" ").toLowerCase();

        return (

            texto.includes(busca.toLowerCase()) &&

            (
                colaborador === "Todos" ||
                item.responsavelId === colaborador
            )

        );

    }).sort(
        (a, b) =>
            new Date(b.data) - new Date(a.data)
    );

    const totalUnidades = registros.reduce(
        (total, item) =>
            total + Number(item.quantidade),
        0
    );

    const custoTotal = registros.reduce(
        (total, item) =>
            total +
            Number(item.quantidade) *
            Number(item.custoUnitario),
        0
    );

    const totalColaboradores = new Set(
        registros.map(
            (item) => item.responsavelId
        )
    ).size;

    const estoqueInterno = produtosInternos.reduce(
        (total, item) =>
            total + Number(item.estoque),
        0
    );

    const dadosGrafico = Array.from(

        registros.reduce((mapa, item) => {

            const anterior =
                mapa.get(item.produtoNome) || 0;

            mapa.set(

                item.produtoNome,

                anterior + Number(item.quantidade)

            );

            return mapa;

        }, new Map()),

        ([nome, quantidade]) => ({
            nome,
            quantidade
        })

    );

    const indicadores = [

        {
            titulo: "Unidades consumidas",
            valor: totalUnidades,
            icone: Coffee
        },

        {
            titulo: "Custo do consumo interno",
            valor: formatarMoeda(custoTotal),
            icone: Wallet
        },

        {
            titulo: "Colaboradores com registros",
            valor: totalColaboradores,
            icone: Users
        },

        {
            titulo: "Estoque interno disponível",
            valor: estoqueInterno,
            icone: Package
        }

    ];

    return (

        <div className="pagina-admin consumo-interno-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        BEM-ESTAR DOS COLABORADORES
                    </span>

                    <h1>Controle de consumo interno</h1>

                    <p>
                        Acompanhe os recursos destinados
                        à alimentação e ao bem-estar
                        da equipe.
                    </p>

                </div>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <h2>Filtros de consumo</h2>

                    <CalendarDays size={23} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar consumo"
                            placeholder="Produto ou colaborador..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Colaborador"
                        value={colaborador}
                        onChange={(e) =>
                            setColaborador(e.target.value)
                        }
                    >

                        <option value="Todos">
                            Todos os colaboradores
                        </option>

                        {colaboradores.map((item) => (

                            <option
                                key={item.id}
                                value={item.id}
                            >

                                {item.nome}

                            </option>

                        ))}

                    </select>

                    <div className="campo-formulario">

                        <label htmlFor="consumo-inicio">
                            Data inicial
                        </label>

                        <input
                            id="consumo-inicio"
                            type="date"
                            value={inicio}
                            onChange={(e) =>
                                setInicio(e.target.value)
                            }
                        />

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="consumo-fim">
                            Data final
                        </label>

                        <input
                            id="consumo-fim"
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
                            setBusca("");
                            setColaborador("Todos");
                            setInicio("");
                            setFim("");
                        }}
                    >

                        Limpar filtros

                    </button>

                </div>

                {!periodoValido && (

                    <p className="mensagem-erro">

                        A data inicial deve ser anterior
                        ou igual à data final.

                    </p>

                )}

            </section>

            <section className="admin-grade-indicadores">

                {indicadores.map((item, indice) => {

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
                                {periodoValido || indice === 3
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

                        <h2>Produtos de consumo interno</h2>

                        <p>
                            Disponibilidade atual para a equipe.
                        </p>

                    </div>

                    <Coffee size={24} />

                </div>

                <div className="admin-grade-resumo">

                    {produtosInternos.map((item) => (

                        <div key={item.id}>

                            {item.nome.toLowerCase()
                                .includes("sanduíche")

                                ? <Sandwich size={25} />

                                : <Coffee size={25} />

                            }

                            <span>{item.nome}</span>

                            <strong>
                                {item.estoque} un.
                            </strong>

                            <small>
                                Custo unitário:
                                {" "}
                                {formatarMoeda(item.custo)}
                            </small>

                            <span
                                className={
                                    `admin-status-estoque ${
                                        item.estoque === 0
                                            ? "sem-estoque"
                                            : item.estoque <=
                                                item.estoqueMinimo
                                                ? "estoque-baixo"
                                                : "disponivel"
                                    }`
                                }
                            >

                                {item.estoque === 0
                                    ? "Sem estoque"
                                    : item.estoque <=
                                        item.estoqueMinimo
                                        ? "Estoque baixo"
                                        : "Disponível"}

                            </span>

                        </div>

                    ))}

                </div>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Consumo por produto</h2>

                        <p>
                            Quantidades registradas
                            no período selecionado.
                        </p>

                    </div>

                    <TrendingDown size={24} />

                </div>

                {dadosGrafico.length > 0 ? (

                    <div className="admin-grafico">

                        <ResponsiveContainer
                            width="100%"
                            height={Math.max(
                                240,
                                dadosGrafico.length * 65
                            )}
                        >

                            <BarChart
                                data={dadosGrafico}
                                layout="vertical"
                                margin={{
                                    top: 10,
                                    right: 25,
                                    bottom: 10,
                                    left: 10
                                }}
                            >

                                <CartesianGrid
                                    stroke="#393939"
                                    strokeDasharray="3 3"
                                />

                                <XAxis
                                    type="number"
                                    allowDecimals={false}
                                    stroke="#A8ADB5"
                                />

                                <YAxis
                                    type="category"
                                    dataKey="nome"
                                    width={150}
                                    stroke="#A8ADB5"
                                    tick={{ fontSize: 11 }}
                                />

                                <Tooltip
                                    contentStyle={{
                                        background: "#1C1C1C",
                                        border: "1px solid #C9A66B",
                                        borderRadius: "10px",
                                        color: "#F5F0E6"
                                    }}
                                />

                                <Bar
                                    dataKey="quantidade"
                                    name="Unidades consumidas"
                                    fill="#C9A66B"
                                    radius={[0, 5, 5, 0]}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                ) : (

                    <div className="admin-estado-vazio">

                        <Coffee size={40} />

                        <p>
                            Nenhum consumo registrado
                            para os filtros selecionados.
                        </p>

                    </div>

                )}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Histórico de consumo</h2>

                        <p>
                            {registros.length} registro(s)
                            encontrado(s).
                        </p>

                    </div>

                </div>

                <div className="admin-tabela-container">

                    <table className="admin-tabela">

                        <thead>

                            <tr>

                                <th>Data</th>

                                <th>Colaborador</th>

                                <th>Produto</th>

                                <th>Quantidade</th>

                                <th>Custo unitário</th>

                                <th>Custo total</th>

                            </tr>

                        </thead>

                        <tbody>

                            {registros.map((item) => (

                                <tr key={item.id}>

                                    <td>
                                        {formatarData(item.data)}
                                    </td>

                                    <td>
                                        {nomeColaborador(item)}
                                    </td>

                                    <td>{item.produtoNome}</td>

                                    <td>{item.quantidade}</td>

                                    <td>
                                        {formatarMoeda(
                                            item.custoUnitario
                                        )}
                                    </td>

                                    <td>
                                        {formatarMoeda(
                                            item.quantidade *
                                            item.custoUnitario
                                        )}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Coffee size={36} />

                        <p>Nenhum registro encontrado.</p>

                    </div>

                )}

            </section>

            <div className="admin-aviso-academico">

                <Coffee size={22} />

                <p>
                    O consumo interno representa um custo
                    operacional da empresa. Não constitui
                    venda ao colaborador nem desconto salarial.
                </p>

            </div>

        </div>

    );

}

export default ConsumoInternoAdmin;
