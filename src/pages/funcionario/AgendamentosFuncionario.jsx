
import { useState } from "react";

import { Link } from "react-router-dom";

import {
    CalendarDays,
    Search,
    UserRound,
    Scissors,
    Clock,
    Wallet,
    CheckCircle2,
    XCircle,
    AlertCircle,
    ChevronDown,
    ChevronUp,
    ConciergeBell,
    ShieldCheck
} from "lucide-react";

import { useAgendamento } from "../../contexts/AgendamentoContext";
import { useComanda } from "../../contexts/ComandaContext";

import barbeiros from "../../data/barbeiros";

import { statusAgendamento } from "../../data/horarios";

import {
    obterDataHoje,
    formatarDataBrasileira,
    formatarMoeda
} from "../../utils/agendamentoUtils";

function AgendamentosFuncionario() {

    const {
        agendamentos,
        atualizarStatus
    } = useAgendamento();

    const { comandas } = useComanda();

    const [busca, setBusca] = useState("");
    const [data, setData] = useState("");
    const [barbeiroId, setBarbeiroId] = useState("todos");
    const [status, setStatus] = useState("todos");
    const [detalhes, setDetalhes] = useState(null);
    const [confirmacao, setConfirmacao] = useState(null);
    const [mensagem, setMensagem] = useState(null);

    const hoje = obterDataHoje();

    const confirmados = agendamentos.filter(
        (item) =>
            item.status === statusAgendamento.CONFIRMADO
    );

    const emAtendimento = agendamentos.filter(
        (item) =>
            item.status === statusAgendamento.EM_ATENDIMENTO
    );

    const concluidos = agendamentos.filter(
        (item) =>
            item.status === statusAgendamento.CONCLUIDO
    );

    const agendamentosFiltrados = agendamentos
        .filter((item) => {

            const termo = busca.trim().toLowerCase();

            const texto = [
                item.clienteNome,
                item.clienteEmail,
                item.codigo,
                item.servicoNome,
                item.barbeiroNome
            ].join(" ").toLowerCase();

            return (
                texto.includes(termo) &&
                (!data || item.data === data) &&
                (
                    barbeiroId === "todos" ||
                    String(item.barbeiroId) === barbeiroId
                ) &&
                (
                    status === "todos" ||
                    item.status === status
                )
            );

        })
        .sort(
            (a, b) =>
                `${b.data}T${b.horario}`.localeCompare(
                    `${a.data}T${a.horario}`
                )
        );

    function obterClasseStatus(valor) {

        return valor
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/\s+/g, "-");

    }

    function possuiComanda(id) {

        return comandas.some(
            (comanda) => comanda.agendamentoId === id
        );

    }

    function podeCancelar(item) {

        return (
            item.status === statusAgendamento.CONFIRMADO &&
            new Date(`${item.data}T${item.horario}`) > new Date() &&
            !possuiComanda(item.id)
        );

    }

    function podeRegistrarAusencia(item) {

        return (
            item.status === statusAgendamento.CONFIRMADO &&
            new Date(`${item.data}T${item.horarioFinal}`) <= new Date() &&
            !possuiComanda(item.id)
        );

    }

    function executarAlteracao() {

        if (!confirmacao) return;

        const item = agendamentos.find(
            (reserva) => reserva.id === confirmacao.id
        );

        if (!item) {

            setMensagem({
                tipo: "erro",
                texto: "Agendamento não encontrado."
            });

            setConfirmacao(null);

            return;

        }

        const permitido =
            confirmacao.status === statusAgendamento.CANCELADO
                ? podeCancelar(item)
                : podeRegistrarAusencia(item);

        if (!permitido) {

            setMensagem({
                tipo: "erro",
                texto: "Esta alteração não está disponível para a reserva."
            });

            setConfirmacao(null);

            return;

        }

        const resultado = atualizarStatus(
            item.id,
            confirmacao.status
        );

        setMensagem({
            tipo: resultado.sucesso ? "sucesso" : "erro",
            texto: resultado.mensagem
        });

        setConfirmacao(null);

    }

    function limparFiltros() {

        setBusca("");
        setData("");
        setBarbeiroId("todos");
        setStatus("todos");

    }

    return (
        <section className="pagina-agendamentos-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        ORGANIZAÇÃO OPERACIONAL
                    </span>

                    <h1>Gestão de agendamentos</h1>

                    <p>
                        Consulte as reservas de todos os
                        profissionais da barbearia.
                    </p>

                </div>

                <Link
                    to="/funcionario/recepcao"
                    className="botao-primario"
                >

                    <ConciergeBell size={19} />

                    Acessar recepção

                </Link>

            </div>

            <div className="grade-indicadores-funcionario">

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <CalendarDays size={24} />
                    </div>

                    <span>Total de reservas</span>

                    <strong>{agendamentos.length}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <CalendarDays size={24} />
                    </div>

                    <span>Confirmadas</span>

                    <strong>{confirmados.length}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <Scissors size={24} />
                    </div>

                    <span>Em atendimento</span>

                    <strong>{emAtendimento.length}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <CheckCircle2 size={24} />
                    </div>

                    <span>Concluídas</span>

                    <strong>{concluidos.length}</strong>

                </article>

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
                        placeholder="Buscar cliente, serviço ou código..."
                        aria-label="Buscar agendamento"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="dataAgenda">
                        Data
                    </label>

                    <input
                        id="dataAgenda"
                        type="date"
                        value={data}
                        onChange={(evento) =>
                            setData(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="profissionalAgenda">
                        Profissional
                    </label>

                    <select
                        id="profissionalAgenda"
                        value={barbeiroId}
                        onChange={(evento) =>
                            setBarbeiroId(evento.target.value)
                        }
                    >

                        <option value="todos">
                            Todos
                        </option>

                        {barbeiros.map((barbeiro) => (

                            <option
                                key={barbeiro.id}
                                value={barbeiro.id}
                            >
                                {barbeiro.nome}
                            </option>

                        ))}

                    </select>

                </div>

                <div className="campo-formulario">

                    <label htmlFor="statusAgenda">
                        Situação
                    </label>

                    <select
                        id="statusAgenda"
                        value={status}
                        onChange={(evento) =>
                            setStatus(evento.target.value)
                        }
                    >

                        <option value="todos">
                            Todas
                        </option>

                        {Object.values(statusAgendamento).map(
                            (situacao) => (

                                <option
                                    key={situacao}
                                    value={situacao}
                                >
                                    {situacao}
                                </option>

                            )
                        )}

                    </select>

                </div>

                <button
                    type="button"
                    className="botao-secundario"
                    onClick={() => setData(hoje)}
                >
                    Hoje
                </button>

                <button
                    type="button"
                    className="botao-secundario"
                    onClick={limparFiltros}
                >
                    Limpar filtros
                </button>

            </div>

            <p className="total-registros-funcionario">

                {agendamentosFiltrados.length} agendamento(s)
                encontrado(s)

            </p>

            {agendamentosFiltrados.length === 0 ? (

                <div className="funcionario-estado-vazio">

                    <CalendarDays size={48} />

                    <h3>Nenhum agendamento encontrado</h3>

                    <p>
                        Altere os filtros para consultar
                        outras reservas.
                    </p>

                </div>

            ) : (

                <div className="lista-reservas-funcionario">

                    {agendamentosFiltrados.map((item) => (

                        <article
                            key={item.id}
                            className="card-reserva-funcionario"
                        >

                            <div className="reserva-funcionario-topo">

                                <div className="reserva-cliente">

                                    <div className="reserva-cliente-avatar">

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

                            <div className="grade-dados-reserva">

                                <div>

                                    <CalendarDays size={20} />

                                    <span>Data</span>

                                    <strong>

                                        {formatarDataBrasileira(item.data)}

                                    </strong>

                                </div>

                                <div>

                                    <Clock size={20} />

                                    <span>Horário</span>

                                    <strong>

                                        {item.horario}
                                        {" - "}
                                        {item.horarioFinal}

                                    </strong>

                                </div>

                                <div>

                                    <Scissors size={20} />

                                    <span>Profissional</span>

                                    <strong>{item.barbeiroNome}</strong>

                                </div>

                                <div>

                                    <Wallet size={20} />

                                    <span>Valor total</span>

                                    <strong>

                                        {formatarMoeda(item.valorTotal)}

                                    </strong>

                                </div>

                            </div>

                            {detalhes === item.id && (

                                <div className="detalhes-reserva-funcionario">

                                    <h3>Detalhes da reserva</h3>

                                    <p>

                                        <strong>Código:</strong>
                                        {" "}
                                        {item.codigo}

                                    </p>

                                    <p>

                                        <strong>E-mail:</strong>
                                        {" "}
                                        {item.clienteEmail}

                                    </p>

                                    <p>

                                        <strong>Telefone:</strong>
                                        {" "}
                                        {item.clienteTelefone || "Não informado"}

                                    </p>

                                    <p>

                                        <strong>Valor antecipado:</strong>
                                        {" "}
                                        {formatarMoeda(item.valorAntecipado)}

                                    </p>

                                    <p>

                                        <strong>Saldo do serviço:</strong>
                                        {" "}
                                        {formatarMoeda(item.valorRestante)}

                                    </p>

                                    <p>

                                        <strong>Pagamento:</strong>
                                        {" "}
                                        {item.statusPagamento}

                                    </p>

                                    <p>

                                        <strong>Comanda registrada:</strong>
                                        {" "}
                                        {possuiComanda(item.id)
                                            ? "Sim"
                                            : "Não"}

                                    </p>

                                    <p>

                                        <strong>Observações:</strong>
                                        {" "}
                                        {item.observacoes || "Nenhuma"}

                                    </p>

                                </div>

                            )}

                            {confirmacao?.id === item.id && (

                                <div className="confirmacao-operacional">

                                    <AlertCircle size={24} />

                                    <h3>Confirmar alteração?</h3>

                                    <p>

                                        A situação da reserva será
                                        alterada para:
                                        {" "}
                                        <strong>
                                            {confirmacao.status}
                                        </strong>.

                                    </p>

                                    <small>

                                        Esta operação não realiza
                                        estornos automáticos.

                                    </small>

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
                                            onClick={executarAlteracao}
                                        >
                                            Confirmar alteração
                                        </button>

                                    </div>

                                </div>

                            )}

                            <div className="acoes-funcionario">

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    onClick={() =>
                                        setDetalhes(
                                            detalhes === item.id
                                                ? null
                                                : item.id
                                        )
                                    }
                                >

                                    {detalhes === item.id ? (
                                        <ChevronUp size={18} />
                                    ) : (
                                        <ChevronDown size={18} />
                                    )}

                                    {detalhes === item.id
                                        ? "Ocultar detalhes"
                                        : "Ver detalhes"}

                                </button>

                                {item.data === hoje &&
                                    item.status === statusAgendamento.CONFIRMADO &&
                                    !possuiComanda(item.id) && (

                                        <Link
                                            to="/funcionario/recepcao"
                                            className="botao-primario"
                                        >

                                            <ConciergeBell size={18} />

                                            Recepcionar cliente

                                        </Link>

                                    )}

                                {podeCancelar(item) && (

                                    <button
                                        type="button"
                                        className="botao-cancelar"
                                        onClick={() =>
                                            setConfirmacao({
                                                id: item.id,
                                                status: statusAgendamento.CANCELADO
                                            })
                                        }
                                    >

                                        <XCircle size={18} />

                                        Cancelar reserva

                                    </button>

                                )}

                                {podeRegistrarAusencia(item) && (

                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        onClick={() =>
                                            setConfirmacao({
                                                id: item.id,
                                                status: statusAgendamento.NAO_COMPARECEU
                                            })
                                        }
                                    >

                                        <AlertCircle size={18} />

                                        Registrar ausência

                                    </button>

                                )}

                            </div>

                        </article>

                    ))}

                </div>

            )}

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    Os agendamentos são compartilhados entre
                    os painéis autorizados. Pagamentos e
                    operações financeiras são simulados
                    neste projeto acadêmico.
                </p>

            </div>

        </section>
    );
}

export default AgendamentosFuncionario;
