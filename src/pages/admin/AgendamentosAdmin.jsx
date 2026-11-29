
import { useState } from "react";

import {
    CalendarDays,
    Search,
    Clock,
    CheckCircle,
    XCircle,
    Users,
    ChevronDown,
    ChevronUp
} from "lucide-react";

import {
    useAgendamento
} from "../../contexts/AgendamentoContext";

import {
    useComanda
} from "../../contexts/ComandaContext";

import barbeiros from "../../data/barbeiros";

import {
    formatarMoeda,
    formatarData,
    obterDataLocal
} from "../../utils/financeiroUtils";

function AgendamentosAdmin() {

    const {
        agendamentos,
        atualizarStatus
    } = useAgendamento();

    const { comandas } = useComanda();

    const [busca, setBusca] = useState("");

    const [status, setStatus] = useState("Todos");

    const [barbeiro, setBarbeiro] = useState("Todos");

    const [data, setData] = useState("");

    const [selecionado, setSelecionado] = useState(null);

    const [mensagem, setMensagem] = useState(null);

    const hoje = obterDataLocal();

    const confirmados = agendamentos.filter(
        (item) => item.status === "Confirmado"
    );

    const concluidos = agendamentos.filter(
        (item) => item.status === "Concluído"
    );

    const cancelados = agendamentos.filter(
        (item) => item.status === "Cancelado"
    );

    const atendimentos = agendamentos.filter(
        (item) => item.status === "Em atendimento"
    );

    const indicadores = [

        {
            titulo: "Total de agendamentos",
            valor: agendamentos.length,
            icone: CalendarDays
        },

        {
            titulo: "Confirmados",
            valor: confirmados.length,
            icone: Clock
        },

        {
            titulo: "Em atendimento",
            valor: atendimentos.length,
            icone: Users
        },

        {
            titulo: "Concluídos",
            valor: concluidos.length,
            icone: CheckCircle
        },

        {
            titulo: "Cancelados",
            valor: cancelados.length,
            icone: XCircle
        }

    ];

    const registros = agendamentos.filter((item) => {

        const texto = [
            item.clienteNome,
            item.barbeiroNome,
            item.servicoNome,
            item.codigo,
            item.clienteEmail
        ].join(" ").toLowerCase();

        return (

            texto.includes(busca.toLowerCase()) &&

            (status === "Todos" ||
                item.status === status) &&

            (barbeiro === "Todos" ||
                String(item.barbeiroId) === barbeiro) &&

            (!data || item.data === data)

        );

    }).sort((a, b) => {

        return `${b.data}T${b.horario}`.localeCompare(
            `${a.data}T${a.horario}`
        );

    });

    function possuiComanda(item) {

        return comandas.some(
            (comanda) =>
                comanda.agendamentoId === item.id &&
                comanda.status !== "Cancelada"
        );

    }

    function podeCancelar(item) {

        const horario = new Date(
            `${item.data}T${item.horario}:00`
        );

        return (
            item.status === "Confirmado" &&
            horario > new Date() &&
            !possuiComanda(item)
        );

    }

    function podeRegistrarAusencia(item) {

        const horarioFinal = new Date(
            `${item.data}T${item.horarioFinal}:00`
        );

        return (
            item.status === "Confirmado" &&
            horarioFinal <= new Date() &&
            !possuiComanda(item)
        );

    }

    function alterarStatus(item, novoStatus) {

        if (
            novoStatus === "Cancelado" &&
            !podeCancelar(item)
        ) return;

        if (
            novoStatus === "Não compareceu" &&
            !podeRegistrarAusencia(item)
        ) return;

        const confirmar = window.confirm(
            `Alterar o agendamento de ${item.clienteNome} ` +
            `para "${novoStatus}"? ` +
            "Esta operação não realiza estorno automático."
        );

        if (!confirmar) return;

        const resultado = atualizarStatus(
            item.id,
            novoStatus
        );

        setMensagem(resultado);

    }

    function classeStatus(valor) {

        return valor
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replaceAll(" ", "-");

    }

    return (

        <div className="pagina-admin agendamentos-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        GESTÃO DE OPERAÇÕES
                    </span>

                    <h1>Controle de agendamentos</h1>

                    <p>
                        Consulte e acompanhe todas as
                        reservas da YM Barber Concept.
                    </p>

                </div>

                <button
                    type="button"
                    className="botao-primario"
                    onClick={() => setData(hoje)}
                >

                    <CalendarDays size={19} />

                    Agendamentos de hoje

                </button>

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
                            className="admin-card-indicador"
                            key={item.titulo}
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

                        <h2>Agendamentos registrados</h2>

                        <p>
                            {registros.length} registro(s)
                            encontrado(s).
                        </p>

                    </div>

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar agendamentos"
                            placeholder="Cliente, serviço ou código..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filtrar por status"
                        value={status}
                        onChange={(e) =>
                            setStatus(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Confirmado</option>

                        <option>Em atendimento</option>

                        <option>Concluído</option>

                        <option>Cancelado</option>

                        <option>Não compareceu</option>

                    </select>

                    <select
                        aria-label="Filtrar por barbeiro"
                        value={barbeiro}
                        onChange={(e) =>
                            setBarbeiro(e.target.value)
                        }
                    >

                        <option value="Todos">
                            Todos os barbeiros
                        </option>

                        {barbeiros.map((item) => (

                            <option
                                key={item.id}
                                value={item.id}
                            >

                                {item.nome}

                            </option>

                        ))}

                    </select>

                    <input
                        type="date"
                        aria-label="Data do agendamento"
                        value={data}
                        onChange={(e) =>
                            setData(e.target.value)
                        }
                    />

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={() => {
                            setBusca("");
                            setStatus("Todos");
                            setBarbeiro("Todos");
                            setData("");
                        }}
                    >

                        Limpar filtros

                    </button>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <CalendarDays size={40} />

                        <p>
                            Nenhum agendamento encontrado.
                        </p>

                    </div>

                )}

                <div className="admin-lista-registros">

                    {registros.map((item) => (

                        <article
                            key={item.id}
                            className="admin-registro"
                        >

                            <div className="admin-registro-topo">

                                <div>

                                    <strong>
                                        {item.clienteNome}
                                    </strong>

                                    <p>{item.servicoNome}</p>

                                    <small>{item.codigo}</small>

                                </div>

                                <div>

                                    <span>{item.barbeiroNome}</span>

                                    <p>
                                        {formatarData(item.data)}
                                        {" · "}
                                        {item.horario}
                                    </p>

                                </div>

                                <span
                                    className={
                                        `status-cliente ${
                                            classeStatus(item.status)
                                        }`
                                    }
                                >

                                    {item.status}

                                </span>

                                <strong>
                                    {formatarMoeda(item.valorTotal)}
                                </strong>

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    aria-expanded={
                                        selecionado === item.id
                                    }
                                    onClick={() =>
                                        setSelecionado(
                                            selecionado === item.id
                                                ? null
                                                : item.id
                                        )
                                    }
                                >

                                    Detalhes

                                    {selecionado === item.id
                                        ? <ChevronUp size={17} />
                                        : <ChevronDown size={17} />
                                    }

                                </button>

                            </div>

                            {selecionado === item.id && (

                                <div className="admin-registro-detalhes">

                                    <div className="admin-grade-formulario">

                                        <div>

                                            <small>E-mail</small>

                                            <p>{item.clienteEmail}</p>

                                        </div>

                                        <div>

                                            <small>Telefone</small>

                                            <p>
                                                {item.clienteTelefone ||
                                                    "Não informado"}
                                            </p>

                                        </div>

                                        <div>

                                            <small>Horário</small>

                                            <p>
                                                {item.horario}
                                                {" — "}
                                                {item.horarioFinal}
                                            </p>

                                        </div>

                                        <div>

                                            <small>Pagamento antecipado</small>

                                            <p>
                                                {formatarMoeda(
                                                    item.valorAntecipado
                                                )}
                                            </p>

                                        </div>

                                        <div>

                                            <small>Saldo restante</small>

                                            <p>
                                                {formatarMoeda(
                                                    item.valorRestante
                                                )}
                                            </p>

                                        </div>

                                        <div>

                                            <small>Status do pagamento</small>

                                            <p>{item.statusPagamento}</p>

                                        </div>

                                        <div>

                                            <small>Comanda associada</small>

                                            <p>
                                                {possuiComanda(item)
                                                    ? "Sim"
                                                    : "Não"}
                                            </p>

                                        </div>

                                        <div>

                                            <small>Observações</small>

                                            <p>
                                                {item.observacoes ||
                                                    "Sem observações"}
                                            </p>

                                        </div>

                                    </div>

                                    <div className="admin-acoes">

                                        {podeCancelar(item) && (

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    alterarStatus(
                                                        item,
                                                        "Cancelado"
                                                    )
                                                }
                                            >

                                                <XCircle size={18} />

                                                Cancelar agendamento

                                            </button>

                                        )}

                                        {podeRegistrarAusencia(item) && (

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    alterarStatus(
                                                        item,
                                                        "Não compareceu"
                                                    )
                                                }
                                            >

                                                Registrar ausência

                                            </button>

                                        )}

                                    </div>

                                </div>

                            )}

                        </article>

                    ))}

                </div>

            </section>

        </div>

    );

}

export default AgendamentosAdmin;
