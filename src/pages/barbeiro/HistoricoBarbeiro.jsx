
import { useState } from "react";

import {
    History,
    Search,
    CalendarDays,
    Scissors,
    Users,
    Wallet,
    Clock,
    ChevronDown,
    ChevronUp,
    ClipboardList,
    CheckCircle
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { useAgendamento } from "../../contexts/AgendamentoContext";
import { statusAgendamento } from "../../data/horarios";

import {
    formatarMoeda,
    formatarDataBrasileira
} from "../../utils/agendamentoUtils";

function HistoricoBarbeiro() {

    const { usuario } = useAuth();

    const { obterAgendamentosBarbeiro } = useAgendamento();

    const [busca, setBusca] = useState("");
    const [data, setData] = useState("");
    const [ordenacao, setOrdenacao] = useState("recentes");
    const [expandido, setExpandido] = useState(null);

    const [registros] = useState(() => {

        try {

            return JSON.parse(
                localStorage.getItem(
                    `ym_registros_atendimento_${usuario.id}`
                ) || "{}"
            ) || {};

        } catch {

            return {};

        }

    });

    const historico = obterAgendamentosBarbeiro().filter(
        (item) =>
            item.status === statusAgendamento.CONCLUIDO
    );

    const totalClientes = new Set(
        historico.map((item) => item.clienteId)
    ).size;

    const receitaTotal = historico.reduce(
        (total, item) => total + Number(item.valorTotal || 0),
        0
    );

    const totalMinutos = historico.reduce(
        (total, item) => total + Number(item.duracao || 0),
        0
    );

    const historicoFiltrado = historico
        .filter((item) => {

            const termo = busca.trim().toLowerCase();

            const correspondeBusca = [
                item.clienteNome,
                item.servicoNome,
                item.codigo
            ].some((valor) =>
                String(valor || "").toLowerCase().includes(termo)
            );

            return correspondeBusca &&
                (!data || item.data === data);

        })
        .sort((a, b) => {

            if (ordenacao === "valor") {
                return b.valorTotal - a.valorTotal;
            }

            const dataA = `${a.data}T${a.horario}`;
            const dataB = `${b.data}T${b.horario}`;

            return ordenacao === "antigos"
                ? dataA.localeCompare(dataB)
                : dataB.localeCompare(dataA);

        });

    const indicadores = [
        {
            titulo: "Serviços concluídos",
            valor: historico.length,
            icone: Scissors
        },
        {
            titulo: "Clientes atendidos",
            valor: totalClientes,
            icone: Users
        },
        {
            titulo: "Receita gerada",
            valor: formatarMoeda(receitaTotal),
            icone: Wallet
        },
        {
            titulo: "Tempo previsto dos serviços",
            valor: `${Math.floor(totalMinutos / 60)}h ${totalMinutos % 60}min`,
            icone: Clock
        }
    ];

    return (
        <div className="pagina-historico-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        TRAJETÓRIA PROFISSIONAL
                    </span>

                    <h1>Histórico de atendimentos</h1>

                    <p>
                        Consulte os serviços realizados e seus
                        registros profissionais.
                    </p>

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

            <section className="filtros-barbeiro">

                <div className="busca-barbeiro">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Buscar cliente ou serviço..."
                        aria-label="Buscar no histórico"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="data-historico">
                        Data
                    </label>

                    <input
                        id="data-historico"
                        type="date"
                        value={data}
                        onChange={(evento) =>
                            setData(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="ordenacao-historico">
                        Ordenar por
                    </label>

                    <select
                        id="ordenacao-historico"
                        value={ordenacao}
                        onChange={(evento) =>
                            setOrdenacao(evento.target.value)
                        }
                    >
                        <option value="recentes">
                            Mais recentes
                        </option>

                        <option value="antigos">
                            Mais antigos
                        </option>

                        <option value="valor">
                            Maior valor
                        </option>
                    </select>

                </div>

            </section>

            <p className="total-registros-barbeiro">
                {historicoFiltrado.length} registro(s) encontrado(s)
            </p>

            {historicoFiltrado.length > 0 ? (

                <section className="lista-agenda-barbeiro">

                    {historicoFiltrado.map((item) => {

                        const registro = registros[item.id] || {};

                        return (
                            <article
                                key={item.id}
                                className="card-agendamento-barbeiro"
                            >

                                <div className="card-agendamento-barbeiro-topo">

                                    <div className="cliente-agenda-identificacao">

                                        <div className="cliente-agenda-avatar">
                                            <Scissors size={24} />
                                        </div>

                                        <div>

                                            <h3>{item.clienteNome}</h3>

                                            <span>{item.servicoNome}</span>

                                        </div>

                                    </div>

                                    <span className="status-cliente concluido">
                                        <CheckCircle size={15} />
                                        Concluído
                                    </span>

                                </div>

                                <div className="grade-dados-agendamento">

                                    <div>

                                        <CalendarDays size={19} />

                                        <span>Data</span>

                                        <strong>
                                            {formatarDataBrasileira(item.data)}
                                        </strong>

                                    </div>

                                    <div>

                                        <Clock size={19} />

                                        <span>Horário agendado</span>

                                        <strong>{item.horario}</strong>

                                    </div>

                                    <div>

                                        <Scissors size={19} />

                                        <span>Duração prevista</span>

                                        <strong>{item.duracao} min</strong>

                                    </div>

                                    <div>

                                        <Wallet size={19} />

                                        <span>Valor do serviço</span>

                                        <strong>
                                            {formatarMoeda(item.valorTotal)}
                                        </strong>

                                    </div>

                                </div>

                                {expandido === item.id && (

                                    <div className="detalhes-agenda-barbeiro">

                                        <h3>
                                            <ClipboardList size={20} />
                                            Registro profissional
                                        </h3>

                                        <p>
                                            <strong>Descrição do serviço:</strong>
                                        </p>

                                        <p>
                                            {registro.descricao ||
                                                "Nenhuma descrição registrada."}
                                        </p>

                                        <p>
                                            <strong>Produtos utilizados:</strong>
                                        </p>

                                        <p>
                                            {registro.produtos ||
                                                "Não informado."}
                                        </p>

                                        <p>
                                            <strong>Recomendações:</strong>
                                        </p>

                                        <p>
                                            {registro.recomendacoes ||
                                                "Nenhuma recomendação registrada."}
                                        </p>

                                        <p>
                                            <strong>Início: </strong>

                                            {registro.iniciadoEm
                                                ? new Date(
                                                    registro.iniciadoEm
                                                ).toLocaleString("pt-BR")
                                                : "Não registrado"}
                                        </p>

                                        <p>
                                            <strong>Conclusão: </strong>

                                            {registro.concluidoEm
                                                ? new Date(
                                                    registro.concluidoEm
                                                ).toLocaleString("pt-BR")
                                                : "Não registrado"}
                                        </p>

                                        <p>
                                            <strong>Pagamento: </strong>
                                            {item.statusPagamento}
                                        </p>

                                        <p>
                                            <strong>Código: </strong>
                                            {item.codigo}
                                        </p>

                                    </div>

                                )}

                                <div className="acoes-agendamento-barbeiro">

                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        aria-expanded={expandido === item.id}
                                        onClick={() =>
                                            setExpandido(
                                                expandido === item.id
                                                    ? null
                                                    : item.id
                                            )
                                        }
                                    >

                                        {expandido === item.id
                                            ? "Ocultar registro"
                                            : "Ver registro profissional"}

                                        {expandido === item.id
                                            ? <ChevronUp size={17} />
                                            : <ChevronDown size={17} />}

                                    </button>

                                </div>

                            </article>
                        );

                    })}

                </section>

            ) : (

                <div className="barbeiro-estado-vazio">

                    <History size={45} />

                    <h3>Nenhum atendimento encontrado</h3>

                    <p>
                        Os serviços concluídos serão registrados
                        automaticamente nesta área.
                    </p>

                </div>

            )}

        </div>
    );
}

export default HistoricoBarbeiro;
