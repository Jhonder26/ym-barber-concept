
import { useState } from "react";

import { Link } from "react-router-dom";

import {
    ConciergeBell,
    Search,
    CalendarDays,
    Clock,
    UserRound,
    Scissors,
    Receipt,
    CheckCircle2,
    AlertCircle,
    ShieldCheck,
    Wallet,
    Users,
    ArrowRight
} from "lucide-react";

import { useAgendamento } from "../../contexts/AgendamentoContext";
import { useAuth } from "../../contexts/AuthContext";
import { useComanda } from "../../contexts/ComandaContext";

import { statusAgendamento } from "../../data/horarios";
import { statusComanda } from "../../data/produtos";

import {
    obterDataHoje,
    formatarDataBrasileira,
    formatarMoeda
} from "../../utils/agendamentoUtils";

function RecepcaoFuncionario() {
    const { usuario } = useAuth();
    const rotaComandas = usuario?.perfil === "admin" ? "/admin/comandas" : "/funcionario/comandas";

    const { agendamentos } = useAgendamento();

    const {
        comandas,
        abrirComanda
    } = useComanda();

    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState("todos");
    const [selecionado, setSelecionado] = useState(null);
    const [mensagem, setMensagem] = useState(null);

    const hoje = obterDataHoje();

    const reservasHoje = agendamentos
        .filter(
            (item) =>
                item.data === hoje &&
                (
                    item.status === statusAgendamento.CONFIRMADO ||
                    item.status === statusAgendamento.EM_ATENDIMENTO
                )
        )
        .sort(
            (a, b) => a.horario.localeCompare(b.horario)
        );

    function obterComandaDaReserva(agendamentoId) {

        return comandas.find(
            (comanda) =>
                comanda.agendamentoId === agendamentoId
        );

    }

    const clientesRecepcionados = reservasHoje.filter(
        (item) => Boolean(obterComandaDaReserva(item.id))
    );

    const aguardandoChegada = reservasHoje.filter(
        (item) =>
            !obterComandaDaReserva(item.id) &&
            item.status === statusAgendamento.CONFIRMADO
    );

    const reservasFiltradas = reservasHoje.filter((item) => {

        const termo = busca.trim().toLowerCase();

        const texto = [
            item.clienteNome,
            item.clienteEmail,
            item.clienteTelefone,
            item.codigo,
            item.servicoNome,
            item.barbeiroNome
        ].join(" ").toLowerCase();

        const comanda = obterComandaDaReserva(item.id);

        const correspondeBusca = texto.includes(termo);

        const correspondeFiltro =
            filtro === "todos" ||
            (filtro === "aguardando" && !comanda) ||
            (filtro === "recepcionados" && Boolean(comanda));

        return correspondeBusca && correspondeFiltro;

    });

    function confirmarChegada(item) {

        setMensagem(null);

        if (item.data !== hoje) {

            setMensagem({
                tipo: "erro",
                texto: "A recepção deve ocorrer na data do agendamento."
            });

            return;

        }

        if (
            item.status !== statusAgendamento.CONFIRMADO &&
            item.status !== statusAgendamento.EM_ATENDIMENTO
        ) {

            setMensagem({
                tipo: "erro",
                texto: "Este agendamento não está disponível para recepção."
            });

            return;

        }

        if (obterComandaDaReserva(item.id)) {

            setMensagem({
                tipo: "erro",
                texto: "Este cliente já possui uma comanda para a reserva."
            });

            return;

        }

        const resultado = abrirComanda(item.id);

        setMensagem({
            tipo: resultado.sucesso ? "sucesso" : "erro",
            texto: resultado.sucesso
                ? "Chegada registrada e comanda digital aberta com sucesso!"
                : resultado.mensagem
        });

        if (resultado.sucesso) {

            setSelecionado(null);

        }

    }

    return (
        <section className="pagina-recepcao-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        ATENDIMENTO PRESENCIAL
                    </span>

                    <h1>Recepção de clientes</h1>

                    <p>
                        Verifique as reservas, registre a chegada
                        dos clientes e abra suas comandas digitais.
                    </p>

                </div>

                <div className="data-operacional">

                    <CalendarDays size={20} />

                    {formatarDataBrasileira(hoje)}

                </div>

            </div>

            <div className="grade-indicadores-funcionario">

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <CalendarDays size={24} />
                    </div>

                    <span>Reservas ativas de hoje</span>

                    <strong>{reservasHoje.length}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <Users size={24} />
                    </div>

                    <span>Aguardando chegada</span>

                    <strong>{aguardandoChegada.length}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <CheckCircle2 size={24} />
                    </div>

                    <span>Clientes recepcionados</span>

                    <strong>{clientesRecepcionados.length}</strong>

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

                    <Search size={21} />

                    <input
                        type="search"
                        placeholder="Buscar nome, telefone ou código da reserva..."
                        aria-label="Buscar reserva"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="filtroRecepcao">
                        Situação da recepção
                    </label>

                    <select
                        id="filtroRecepcao"
                        value={filtro}
                        onChange={(evento) =>
                            setFiltro(evento.target.value)
                        }
                    >

                        <option value="todos">
                            Todos
                        </option>

                        <option value="aguardando">
                            Aguardando chegada
                        </option>

                        <option value="recepcionados">
                            Recepcionados
                        </option>

                    </select>

                </div>

            </div>

            <p className="total-registros-funcionario">

                {reservasFiltradas.length} reserva(s) encontrada(s)

            </p>

            {reservasFiltradas.length === 0 ? (

                <div className="funcionario-estado-vazio">

                    <ConciergeBell size={48} />

                    <h3>Nenhuma reserva encontrada</h3>

                    <p>
                        Verifique os filtros ou aguarde
                        novos agendamentos para hoje.
                    </p>

                </div>

            ) : (

                <div className="lista-reservas-funcionario">

                    {reservasFiltradas.map((item) => {

                        const comanda = obterComandaDaReserva(
                            item.id
                        );

                        const comandaAtiva =
                            comanda?.status === statusComanda.ABERTA ||
                            comanda?.status === statusComanda.AGUARDANDO_PAGAMENTO;

                        return (

                            <article
                                className="card-reserva-funcionario"
                                key={item.id}
                            >

                                <div className="reserva-funcionario-topo">

                                    <div className="reserva-cliente">

                                        <div className="reserva-cliente-avatar">

                                            <UserRound size={26} />

                                        </div>

                                        <div>

                                            <h3>{item.clienteNome}</h3>

                                            <span>
                                                {item.clienteEmail}
                                            </span>

                                        </div>

                                    </div>

                                    <span
                                        className={`status-cliente ${
                                            comanda
                                                ? "concluido"
                                                : "confirmado"
                                        }`}
                                    >

                                        {comanda
                                            ? "Recepcionado"
                                            : "Aguardando chegada"}

                                    </span>

                                </div>

                                <div className="grade-dados-reserva">

                                    <div>

                                        <Scissors size={20} />

                                        <span>Serviço</span>

                                        <strong>{item.servicoNome}</strong>

                                    </div>

                                    <div>

                                        <UserRound size={20} />

                                        <span>Profissional</span>

                                        <strong>{item.barbeiroNome}</strong>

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

                                        <Wallet size={20} />

                                        <span>Valor antecipado</span>

                                        <strong>

                                            {formatarMoeda(
                                                item.valorAntecipado
                                            )}

                                        </strong>

                                    </div>

                                </div>

                                <div className="detalhes-reserva-funcionario">

                                    <p>

                                        <strong>Código da reserva:</strong>
                                        {" "}
                                        {item.codigo}

                                    </p>

                                    <p>

                                        <strong>Telefone:</strong>
                                        {" "}
                                        {item.clienteTelefone || "Não informado"}

                                    </p>

                                    <p>

                                        <strong>Valor do serviço:</strong>
                                        {" "}
                                        {formatarMoeda(item.valorTotal)}

                                    </p>

                                    <p>

                                        <strong>Pagamento:</strong>
                                        {" "}
                                        {item.statusPagamento}

                                    </p>

                                    {item.observacoes && (

                                        <p>

                                            <strong>Observações:</strong>
                                            {" "}
                                            {item.observacoes}

                                        </p>

                                    )}

                                </div>

                                {comanda ? (

                                    <div className="recepcao-confirmada">

                                        <CheckCircle2 size={23} />

                                        <div>

                                            <strong>Comanda registrada</strong>

                                            <p>{comanda.codigo}</p>

                                            <small>{comanda.status}</small>

                                        </div>

                                        {comandaAtiva && (

                                            <Link
                                                to={`${rotaComandas}?comanda=${encodeURIComponent(comanda.id)}`}
                                                className="botao-secundario"
                                            >

                                                Ver comanda

                                                <ArrowRight size={17} />

                                            </Link>

                                        )}

                                    </div>

                                ) : selecionado === item.id ? (

                                    <div className="confirmacao-operacional">

                                        <h3>Confirmar chegada?</h3>

                                        <p>
                                            Confirme a presença do cliente.
                                            Uma comanda digital será aberta
                                            com os dados da reserva.
                                        </p>

                                        <div className="acoes-funcionario">

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    setSelecionado(null)
                                                }
                                            >
                                                Voltar
                                            </button>

                                            <button
                                                type="button"
                                                className="botao-primario"
                                                onClick={() =>
                                                    confirmarChegada(item)
                                                }
                                            >

                                                <CheckCircle2 size={19} />

                                                Confirmar chegada

                                            </button>

                                        </div>

                                    </div>

                                ) : (

                                    <div className="acoes-funcionario">

                                        <button
                                            type="button"
                                            className="botao-primario"
                                            onClick={() =>
                                                setSelecionado(item.id)
                                            }
                                        >

                                            <Receipt size={19} />

                                            Registrar chegada

                                        </button>

                                    </div>

                                )}

                            </article>

                        );

                    })}

                </div>

            )}

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    O registro de chegada é representado pela
                    abertura da comanda digital. O início do
                    serviço será registrado pelo profissional
                    responsável.
                </p>

            </div>

        </section>
    );
}

export default RecepcaoFuncionario;
