
import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";

import {
    Scissors,
    CalendarDays,
    Clock,
    UserRound,
    Play,
    CheckCircle,
    AlertCircle,
    ClipboardList,
    Save,
    Search,
    ShieldCheck,
    ArrowRight,
    UserX
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { useAgendamento } from "../../contexts/AgendamentoContext";

import { statusAgendamento } from "../../data/horarios";

import {
    formatarDataBrasileira,
    formatarMoeda,
    obterDataHoje
} from "../../utils/agendamentoUtils";

function carregarRegistros(chave) {

    try {

        const dados = JSON.parse(
            localStorage.getItem(chave) || "{}"
        );

        return dados && typeof dados === "object"
            ? dados
            : {};

    } catch {

        return {};

    }

}

function AtendimentosBarbeiro() {

    const { usuario } = useAuth();

    const {
        obterAgendamentosBarbeiro,
        atualizarStatus
    } = useAgendamento();

    const [searchParams] = useSearchParams();

    const agendamentoSelecionado =
        searchParams.get("agendamento");

    const chaveRegistros =
        `ym_registros_atendimento_${usuario.id}`;

    const [registros, setRegistros] = useState(
        () => carregarRegistros(chaveRegistros)
    );

    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState("Todos");
    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [confirmacao, setConfirmacao] = useState(null);

    const agendamentos = obterAgendamentosBarbeiro();

    const hoje = obterDataHoje();

    useEffect(() => {

        try {

            localStorage.setItem(
                chaveRegistros,
                JSON.stringify(registros)
            );

        } catch {

            setErro(
                "Não foi possível salvar os registros localmente."
            );

        }

    }, [registros, chaveRegistros]);

    const ativos = agendamentos.filter(
        (item) =>
            item.status === statusAgendamento.CONFIRMADO ||
            item.status === statusAgendamento.EM_ATENDIMENTO
    );

    const atendimentosFiltrados = ativos
        .filter((item) => {

            const termo = busca.trim().toLowerCase();

            const correspondeBusca = [
                item.clienteNome,
                item.servicoNome,
                item.codigo
            ].some((valor) =>
                String(valor || "").toLowerCase().includes(termo)
            );

            const correspondeFiltro =
                filtro === "Todos" ||
                item.status === filtro;

            return correspondeBusca && correspondeFiltro;

        })
        .sort((a, b) => {

            if (a.id === agendamentoSelecionado) return -1;
            if (b.id === agendamentoSelecionado) return 1;

            return `${a.data}T${a.horario}`.localeCompare(
                `${b.data}T${b.horario}`
            );

        });

    function alterarRegistro(id, campo, valor) {

        setRegistros((anteriores) => ({
            ...anteriores,
            [id]: {
                ...anteriores[id],
                [campo]: valor,
                atualizadoEm: new Date().toISOString()
            }
        }));

    }

    function salvarRegistro(id) {

        setMensagem("");
        setErro("");

        const registro = registros[id] || {};

        try {

            const novosRegistros = {
                ...registros,
                [id]: {
                    ...registro,
                    salvoEm: new Date().toISOString()
                }
            };

            localStorage.setItem(
                chaveRegistros,
                JSON.stringify(novosRegistros)
            );

            setRegistros(novosRegistros);

            setMensagem(
                "Registro profissional salvo com sucesso!"
            );

        } catch {

            setErro("Não foi possível salvar o registro.");

        }

    }

    function executarAcao(item, novoStatus) {

        setMensagem("");
        setErro("");

        if (
            novoStatus === statusAgendamento.EM_ATENDIMENTO &&
            item.data !== hoje
        ) {

            setErro(
                "O atendimento só pode ser iniciado na data agendada."
            );

            setConfirmacao(null);
            return;

        }

        if (
            novoStatus === statusAgendamento.NAO_COMPARECEU &&
            Date.now() < new Date(
                `${item.data}T${item.horarioFinal}:00`
            ).getTime()
        ) {

            setErro(
                "Aguarde o término do horário agendado para registrar a ausência."
            );

            setConfirmacao(null);
            return;

        }

        if (
            novoStatus === statusAgendamento.CONCLUIDO &&
            !registros[item.id]?.descricao?.trim()
        ) {

            setErro(
                "Descreva o serviço realizado antes de concluir o atendimento."
            );

            setConfirmacao(null);
            return;

        }

        const resultado = atualizarStatus(
            item.id,
            novoStatus
        );

        if (!resultado.sucesso) {

            setErro(resultado.mensagem);
            setConfirmacao(null);
            return;

        }

        setRegistros((anteriores) => {

            const registro = anteriores[item.id] || {};

            return {
                ...anteriores,
                [item.id]: {
                    ...registro,
                    agendamentoId: item.id,
                    clienteId: item.clienteId,
                    barbeiroId: usuario.barbeiroId,
                    servicoNome: item.servicoNome,
                    iniciadoEm:
                        novoStatus === statusAgendamento.EM_ATENDIMENTO
                            ? new Date().toISOString()
                            : registro.iniciadoEm || null,
                    concluidoEm:
                        novoStatus === statusAgendamento.CONCLUIDO
                            ? new Date().toISOString()
                            : registro.concluidoEm || null,
                    status: novoStatus,
                    atualizadoEm: new Date().toISOString()
                }
            };

        });

        setMensagem(
            novoStatus === statusAgendamento.CONCLUIDO
                ? "Atendimento concluído com sucesso!"
                : novoStatus === statusAgendamento.NAO_COMPARECEU
                    ? "Ausência registrada com sucesso."
                    : "Atendimento iniciado com sucesso!"
        );

        setConfirmacao(null);

    }

    return (
        <div className="pagina-atendimentos-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        EXECUÇÃO PROFISSIONAL
                    </span>

                    <h1>Atendimentos</h1>

                    <p>
                        Inicie, registre e finalize seus serviços
                        com organização e excelência.
                    </p>

                </div>

                <Link
                    to="/barbeiro/historico"
                    className="botao-secundario"
                >
                    <ClipboardList size={19} />
                    Ver histórico
                </Link>

            </section>

            {mensagem && (

                <div className="mensagem-sucesso" role="status">
                    <CheckCircle size={20} />
                    <span>{mensagem}</span>
                </div>

            )}

            {erro && (

                <div className="mensagem-erro" role="alert">
                    <AlertCircle size={20} />
                    <span>{erro}</span>
                </div>

            )}

            <section className="filtros-barbeiro">

                <div className="busca-barbeiro">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Buscar cliente ou serviço..."
                        aria-label="Buscar atendimento"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="filtro-atendimento">
                        Status
                    </label>

                    <select
                        id="filtro-atendimento"
                        value={filtro}
                        onChange={(evento) =>
                            setFiltro(evento.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option value={statusAgendamento.CONFIRMADO}>
                            Confirmados
                        </option>

                        <option value={statusAgendamento.EM_ATENDIMENTO}>
                            Em atendimento
                        </option>

                    </select>

                </div>

            </section>

            <p className="total-registros-barbeiro">
                {atendimentosFiltrados.length} atendimento(s)
            </p>

            {atendimentosFiltrados.length > 0 ? (

                <section className="lista-atendimentos-barbeiro">

                    {atendimentosFiltrados.map((item) => {

                        const registro = registros[item.id] || {};

                        const emAtendimento =
                            item.status === statusAgendamento.EM_ATENDIMENTO;

                        const confirmado =
                            item.status === statusAgendamento.CONFIRMADO;

                        const podeIniciar =
                            confirmado && item.data === hoje;

                        const podeRegistrarAusencia =
                            confirmado &&
                            Date.now() >= new Date(
                                `${item.data}T${item.horarioFinal}:00`
                            ).getTime();

                        return (
                            <article
                                key={item.id}
                                className={`card-atendimento-barbeiro ${
                                    emAtendimento ? "em-andamento" : ""
                                }`}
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
                                            emAtendimento
                                                ? "em-atendimento"
                                                : "confirmado"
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

                                        <span>Serviço</span>

                                        <strong>{item.servicoNome}</strong>

                                    </div>

                                    <div>

                                        <span>Valor</span>

                                        <strong>
                                            {formatarMoeda(item.valorTotal)}
                                        </strong>

                                    </div>

                                </div>

                                {item.observacoes && (

                                    <div className="observacoes-atendimento">

                                        <strong>
                                            Observações do cliente
                                        </strong>

                                        <p>{item.observacoes}</p>

                                    </div>

                                )}

                                {emAtendimento && (

                                    <div className="formulario-atendimento">

                                        <div className="barbeiro-secao-cabecalho">

                                            <h3>Registro profissional</h3>

                                        </div>

                                        <div className="campo-formulario">

                                            <label htmlFor={`descricao-${item.id}`}>
                                                Descrição do serviço realizado *
                                            </label>

                                            <textarea
                                                id={`descricao-${item.id}`}
                                                rows={4}
                                                maxLength={1000}
                                                placeholder="Descreva as técnicas, o corte e os procedimentos realizados..."
                                                value={registro.descricao || ""}
                                                onChange={(evento) =>
                                                    alterarRegistro(
                                                        item.id,
                                                        "descricao",
                                                        evento.target.value
                                                    )
                                                }
                                            />

                                        </div>

                                        <div className="campo-formulario">

                                            <label htmlFor={`produtos-${item.id}`}>
                                                Produtos utilizados
                                            </label>

                                            <textarea
                                                id={`produtos-${item.id}`}
                                                rows={3}
                                                maxLength={500}
                                                placeholder="Ex.: shampoo, pomada modeladora, óleo para barba..."
                                                value={registro.produtos || ""}
                                                onChange={(evento) =>
                                                    alterarRegistro(
                                                        item.id,
                                                        "produtos",
                                                        evento.target.value
                                                    )
                                                }
                                            />

                                        </div>

                                        <div className="campo-formulario">

                                            <label htmlFor={`recomendacoes-${item.id}`}>
                                                Recomendações ao cliente
                                            </label>

                                            <textarea
                                                id={`recomendacoes-${item.id}`}
                                                rows={3}
                                                maxLength={500}
                                                placeholder="Cuidados, manutenção e recomendações profissionais..."
                                                value={registro.recomendacoes || ""}
                                                onChange={(evento) =>
                                                    alterarRegistro(
                                                        item.id,
                                                        "recomendacoes",
                                                        evento.target.value
                                                    )
                                                }
                                            />

                                        </div>

                                        <button
                                            type="button"
                                            className="botao-secundario"
                                            onClick={() =>
                                                salvarRegistro(item.id)
                                            }
                                        >
                                            <Save size={18} />
                                            Salvar registro
                                        </button>

                                    </div>

                                )}

                                {confirmacao?.id === item.id ? (

                                    <div className="confirmacao-atendimento">

                                        <AlertCircle size={22} />

                                        <p>
                                            Confirma a alteração do status para
                                            {" "}
                                            <strong>
                                                {confirmacao.status}
                                            </strong>
                                            ?
                                        </p>

                                        <div className="acoes-agendamento-barbeiro">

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
                                                        item,
                                                        confirmacao.status
                                                    )
                                                }
                                            >
                                                Confirmar
                                            </button>

                                        </div>

                                    </div>

                                ) : (

                                    <div className="acoes-agendamento-barbeiro">

                                        {confirmado && (

                                            <button
                                                type="button"
                                                className="botao-primario"
                                                disabled={!podeIniciar}
                                                onClick={() =>
                                                    setConfirmacao({
                                                        id: item.id,
                                                        status:
                                                            statusAgendamento.EM_ATENDIMENTO
                                                    })
                                                }
                                            >
                                                <Play size={18} />
                                                Iniciar atendimento
                                            </button>

                                        )}

                                        {podeRegistrarAusencia && (

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    setConfirmacao({
                                                        id: item.id,
                                                        status:
                                                            statusAgendamento.NAO_COMPARECEU
                                                    })
                                                }
                                            >
                                                <UserX size={18} />
                                                Não compareceu
                                            </button>

                                        )}

                                        {emAtendimento && (

                                            <button
                                                type="button"
                                                className="botao-primario"
                                                onClick={() =>
                                                    setConfirmacao({
                                                        id: item.id,
                                                        status:
                                                            statusAgendamento.CONCLUIDO
                                                    })
                                                }
                                            >
                                                <CheckCircle size={18} />
                                                Concluir atendimento
                                            </button>

                                        )}

                                    </div>

                                )}

                                {confirmado && !podeIniciar && (

                                    <p className="aviso-atendimento">

                                        <Clock size={17} />

                                        O início estará disponível
                                        na data agendada.

                                    </p>

                                )}

                            </article>
                        );

                    })}

                </section>

            ) : (

                <div className="barbeiro-estado-vazio">

                    <Scissors size={45} />

                    <h3>Nenhum atendimento ativo</h3>

                    <p>
                        Os agendamentos confirmados aparecerão
                        nesta área.
                    </p>

                    <Link
                        to="/barbeiro/agenda"
                        className="botao-secundario"
                    >
                        Consultar agenda
                        <ArrowRight size={17} />
                    </Link>

                </div>

            )}

            <div className="barbeiro-aviso-academico">

                <ShieldCheck size={20} />

                <p>
                    Os registros profissionais são armazenados
                    localmente para fins acadêmicos.
                    A finalização do serviço não representa
                    a quitação financeira da comanda.
                </p>

            </div>

        </div>
    );
}

export default AtendimentosBarbeiro;
