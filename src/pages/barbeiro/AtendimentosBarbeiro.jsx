
import { useState } from "react";
import { Link } from "react-router-dom";

import {
    CalendarDays,
    Clock,
    Search,
    UserRound,
    Scissors,
    Wallet,
    CalendarCheck,
    ChevronDown,
    ChevronUp,
    ArrowRight,
    Filter,
    RotateCcw,
    Phone,
    Mail
} from "lucide-react";

import { useAgendamento } from "../../contexts/AgendamentoContext";

import { statusAgendamento } from "../../data/horarios";

import {
    formatarMoeda,
    formatarDataBrasileira,
    obterDataHoje
} from "../../utils/agendamentoUtils";

const filtrosStatus = [
    "Todos",
    ...Object.values(statusAgendamento)
];

function obterClasseStatus(status) {

    return status
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/\s+/g, "-");
}

function AgendaBarbeiro() {

    const { obterAgendamentosBarbeiro } = useAgendamento();

    const [busca, setBusca] = useState("");
    const [dataSelecionada, setDataSelecionada] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("Todos");
    const [detalhesAbertos, setDetalhesAbertos] = useState(null);

    const agendamentos = obterAgendamentosBarbeiro();

    const hoje = obterDataHoje();

    const agendamentosHoje = agendamentos.filter(
        (item) => item.data === hoje
    );

    const confirmados = agendamentos.filter(
        (item) => item.status === statusAgendamento.CONFIRMADO
    );

    const emAtendimento = agendamentos.filter(
        (item) => item.status === statusAgendamento.EM_ATENDIMENTO
    );

    const agendamentosFiltrados = agendamentos
        .filter((item) => {

            const termo = busca.trim().toLowerCase();

            const correspondeBusca = [
                item.clienteNome,
                item.servicoNome,
                item.codigo
            ].some((valor) =>
                String(valor || "").toLowerCase().includes(termo)
            );

            const correspondeData =
                !dataSelecionada ||
                item.data === dataSelecionada;

            const correspondeStatus =
                filtroStatus === "Todos" ||
                item.status === filtroStatus;

            return (
                correspondeBusca &&
                correspondeData &&
                correspondeStatus
            );

        })
        .sort((a, b) =>
            `${a.data}T${a.horario}`.localeCompare(
                `${b.data}T${b.horario}`
            )
        );

    function limparFiltros() {

        setBusca("");
        setDataSelecionada("");
        setFiltroStatus("Todos");

    }

    function alternarDetalhes(id) {

        setDetalhesAbertos(
            detalhesAbertos === id ? null : id
        );

    }

    return (
        <div className="pagina-agenda-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        ORGANIZAÇÃO PROFISSIONAL
                    </span>

                    <h1>Minha agenda</h1>

                    <p>
                        Consulte seus compromissos, horários
                        e informações de atendimento.
                    </p>

                </div>

                <button
                    type="button"
                    className="botao-primario"
                    onClick={() => setDataSelecionada(hoje)}
                >
                    <CalendarDays size={19} />
                    Agenda de hoje
                </button>

            </section>

            <section className="grade-indicadores-barbeiro">

                {[
                    {
                        titulo: "Agendamentos de hoje",
                        valor: agendamentosHoje.length,
                        icone: CalendarDays
                    },
                    {
                        titulo: "Confirmados",
                        valor: confirmados.length,
                        icone: CalendarCheck
                    },
                    {
                        titulo: "Em atendimento",
                        valor: emAtendimento.length,
                        icone: Scissors
                    },
                    {
                        titulo: "Total de registros",
                        valor: agendamentos.length,
                        icone: Clock
                    }
                ].map((item) => {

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
                        placeholder="Buscar cliente, serviço ou código..."
                        aria-label="Buscar agendamento"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="data-agenda">
                        Data
                    </label>

                    <input
                        id="data-agenda"
                        type="date"
                        value={dataSelecionada}
                        onChange={(evento) =>
                            setDataSelecionada(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="status-agenda">
                        Status
                    </label>

                    <select
                        id="status-agenda"
                        value={filtroStatus}
                        onChange={(evento) =>
                            setFiltroStatus(evento.target.value)
                        }
                    >

                        {filtrosStatus.map((status) => (

                            <option key={status} value={status}>
                                {status}
                            </option>

                        ))}

                    </select>

                </div>

                <button
                    type="button"
                    className="botao-secundario"
                    onClick={limparFiltros}
                >
                    <RotateCcw size={17} />
                    Limpar filtros
                </button>

            </section>

            <div className="total-registros-barbeiro">

                <Filter size={17} />

                <span>
                    {agendamentosFiltrados.length}
                    {" "}agendamento(s) encontrado(s)
                </span>

            </div>

            {agendamentosFiltrados.length > 0 ? (

                <section className="lista-agenda-barbeiro">

                    {agendamentosFiltrados.map((item) => (

                        <article
                            className="card-agendamento-barbeiro"
                            key={item.id}
                        >

                            <div className="card-agendamento-barbeiro-topo">

                                <div className="cliente-agenda-identificacao">

                                    <div className="cliente-agenda-avatar">
                                        <UserRound size={25} />
                                    </div>

                                    <div>

                                        <h3>{item.clienteNome}</h3>

                                        <span>{item.servicoNome}</span>

                                    </div>

                                </div>

                                <span
                                    className={`status-cliente ${
                                        obterClasseStatus(item.status)
                                    }`}
                                >
                                    {item.status}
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

                                    <span>Horário</span>

                                    <strong>
                                        {item.horario} - {item.horarioFinal}
                                    </strong>

                                </div>

                                <div>

                                    <Scissors size={19} />

                                    <span>Duração</span>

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

                            {detalhesAbertos === item.id && (

                                <div className="detalhes-agenda-barbeiro">

                                    <p>
                                        <strong>Código: </strong>
                                        {item.codigo}
                                    </p>

                                    <p>
                                        <Mail size={16} />
                                        {item.clienteEmail || "Não informado"}
                                    </p>

                                    <p>
                                        <Phone size={16} />
                                        {item.clienteTelefone || "Não informado"}
                                    </p>

                                    <p>
                                        <strong>Pagamento: </strong>
                                        {item.statusPagamento}
                                    </p>

                                    <p>
                                        <strong>Observações: </strong>
                                        {item.observacoes ||
                                            "Nenhuma observação registrada."}
                                    </p>

                                </div>

                            )}

                            <div className="acoes-agendamento-barbeiro">

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    aria-expanded={detalhesAbertos === item.id}
                                    onClick={() => alternarDetalhes(item.id)}
                                >

                                    {detalhesAbertos === item.id
                                        ? "Ocultar detalhes"
                                        : "Ver detalhes"}

                                    {detalhesAbertos === item.id
                                        ? <ChevronUp size={17} />
                                        : <ChevronDown size={17} />}

                                </button>

                                {[
                                    statusAgendamento.CONFIRMADO,
                                    statusAgendamento.EM_ATENDIMENTO
                                ].includes(item.status) && (

                                    <Link
                                        to={`/barbeiro/atendimentos?agendamento=${item.id}`}
                                        className="botao-primario"
                                    >
                                        Gerenciar atendimento
                                        <ArrowRight size={17} />
                                    </Link>

                                )}

                            </div>

                        </article>

                    ))}

                </section>

            ) : (

                <div className="barbeiro-estado-vazio">

                    <CalendarDays size={45} />

                    <h3>Nenhum agendamento encontrado</h3>

                    <p>
                        Altere os filtros ou aguarde novos agendamentos.
                    </p>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={limparFiltros}
                    >
                        Limpar filtros
                    </button>

                </div>

            )}

        </div>
    );
}

export default AgendaBarbeiro;
