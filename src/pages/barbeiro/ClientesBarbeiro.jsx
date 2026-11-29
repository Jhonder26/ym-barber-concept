
import { useState } from "react";

import {
    Users,
    UserRound,
    Search,
    CalendarDays,
    Scissors,
    Wallet,
    Phone,
    Mail,
    ChevronDown,
    ChevronUp,
    UserCheck,
    Repeat,
    History
} from "lucide-react";

import { useAgendamento } from "../../contexts/AgendamentoContext";

import { statusAgendamento } from "../../data/horarios";

import {
    formatarMoeda,
    formatarDataBrasileira
} from "../../utils/agendamentoUtils";

function obterIniciais(nome = "") {

    return nome
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0].toUpperCase())
        .join("") || "CL";

}

function ClientesBarbeiro() {

    const { obterAgendamentosBarbeiro } = useAgendamento();

    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState("Todos");
    const [ordenacao, setOrdenacao] = useState("nome");
    const [clienteExpandido, setClienteExpandido] = useState(null);

    const agendamentos = obterAgendamentosBarbeiro();

    const mapaClientes = new Map();

    const registrosOrdenados = [...agendamentos].sort(
        (a, b) =>
            String(a.criadoEm || "").localeCompare(
                String(b.criadoEm || "")
            )
    );

    registrosOrdenados.forEach((item) => {

        if (!item.clienteId) return;

        if (!mapaClientes.has(item.clienteId)) {

            mapaClientes.set(item.clienteId, {
                id: item.clienteId,
                nome: item.clienteNome,
                email: item.clienteEmail,
                telefone: item.clienteTelefone,
                agendamentos: []
            });

        }

        const cliente = mapaClientes.get(item.clienteId);

        cliente.nome = item.clienteNome || cliente.nome;
        cliente.email = item.clienteEmail || cliente.email;
        cliente.telefone = item.clienteTelefone || cliente.telefone;

        cliente.agendamentos.push(item);

    });

    const clientes = Array.from(mapaClientes.values()).map(
        (cliente) => {

            const concluidos = cliente.agendamentos.filter(
                (item) =>
                    item.status === statusAgendamento.CONCLUIDO
            );

            const historico = [...cliente.agendamentos].sort(
                (a, b) =>
                    `${b.data}T${b.horario}`.localeCompare(
                        `${a.data}T${a.horario}`
                    )
            );

            const ultimaVisita = [...concluidos].sort(
                (a, b) => b.data.localeCompare(a.data)
            )[0];

            const totalServicos = concluidos.reduce(
                (total, item) =>
                    total + Number(item.valorTotal || 0),
                0
            );

            return {
                ...cliente,
                concluidos: concluidos.length,
                totalAgendamentos: cliente.agendamentos.length,
                ultimaVisita: ultimaVisita?.data || null,
                totalServicos,
                historico
            };

        }
    );

    const clientesRecorrentes = clientes.filter(
        (cliente) => cliente.concluidos >= 2
    );

    const clientesAtendidos = clientes.filter(
        (cliente) => cliente.concluidos > 0
    );

    const clientesFiltrados = clientes
        .filter((cliente) => {

            const termo = busca.trim().toLowerCase();

            const correspondeBusca = [
                cliente.nome,
                cliente.email,
                cliente.telefone
            ].some((valor) =>
                String(valor || "").toLowerCase().includes(termo)
            );

            const correspondeFiltro =
                filtro === "Todos" ||
                (filtro === "Recorrentes" &&
                    cliente.concluidos >= 2) ||
                (filtro === "Atendidos" &&
                    cliente.concluidos > 0) ||
                (filtro === "Sem atendimento" &&
                    cliente.concluidos === 0);

            return correspondeBusca && correspondeFiltro;

        })
        .sort((a, b) => {

            if (ordenacao === "visitas") {
                return b.concluidos - a.concluidos;
            }

            if (ordenacao === "valor") {
                return b.totalServicos - a.totalServicos;
            }

            return String(a.nome || "").localeCompare(
                String(b.nome || ""),
                "pt-BR"
            );

        });

    return (
        <div className="pagina-clientes-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        RELACIONAMENTO PROFISSIONAL
                    </span>

                    <h1>Meus clientes</h1>

                    <p>
                        Acompanhe sua carteira de clientes
                        e o histórico de relacionamento.
                    </p>

                </div>

            </section>

            <section className="grade-indicadores-barbeiro">

                {[
                    {
                        titulo: "Total de clientes",
                        valor: clientes.length,
                        icone: Users
                    },
                    {
                        titulo: "Clientes atendidos",
                        valor: clientesAtendidos.length,
                        icone: UserCheck
                    },
                    {
                        titulo: "Clientes recorrentes",
                        valor: clientesRecorrentes.length,
                        icone: Repeat
                    },
                    {
                        titulo: "Total de agendamentos",
                        valor: agendamentos.length,
                        icone: CalendarDays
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
                        placeholder="Buscar nome, e-mail ou telefone..."
                        aria-label="Buscar cliente"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="filtro-clientes">
                        Categoria
                    </label>

                    <select
                        id="filtro-clientes"
                        value={filtro}
                        onChange={(evento) =>
                            setFiltro(evento.target.value)
                        }
                    >
                        <option>Todos</option>
                        <option>Atendidos</option>
                        <option>Recorrentes</option>
                        <option>Sem atendimento</option>
                    </select>

                </div>

                <div className="campo-formulario">

                    <label htmlFor="ordenacao-clientes">
                        Ordenar por
                    </label>

                    <select
                        id="ordenacao-clientes"
                        value={ordenacao}
                        onChange={(evento) =>
                            setOrdenacao(evento.target.value)
                        }
                    >
                        <option value="nome">Nome</option>
                        <option value="visitas">Mais visitas</option>
                        <option value="valor">Valor dos serviços</option>
                    </select>

                </div>

            </section>

            <p className="total-registros-barbeiro">
                {clientesFiltrados.length} cliente(s) encontrado(s)
            </p>

            {clientesFiltrados.length > 0 ? (

                <section className="grade-clientes-barbeiro">

                    {clientesFiltrados.map((cliente) => (

                        <article
                            className="card-cliente-barbeiro"
                            key={cliente.id}
                        >

                            <div className="card-cliente-barbeiro-topo">

                                <div className="avatar-carteira-cliente">
                                    {obterIniciais(cliente.nome)}
                                </div>

                                <div>

                                    <h3>{cliente.nome}</h3>

                                    <span>
                                        {cliente.concluidos >= 2
                                            ? "Cliente recorrente"
                                            : cliente.concluidos === 1
                                                ? "Cliente atendido"
                                                : "Novo cliente"}
                                    </span>

                                </div>

                            </div>

                            <div className="cliente-barbeiro-contatos">

                                <p>
                                    <Mail size={17} />
                                    {cliente.email || "Não informado"}
                                </p>

                                <p>
                                    <Phone size={17} />
                                    {cliente.telefone || "Não informado"}
                                </p>

                            </div>

                            <div className="cliente-barbeiro-estatisticas">

                                <div>

                                    <CalendarDays size={19} />

                                    <strong>
                                        {cliente.totalAgendamentos}
                                    </strong>

                                    <span>Agendamentos</span>

                                </div>

                                <div>

                                    <Scissors size={19} />

                                    <strong>{cliente.concluidos}</strong>

                                    <span>Serviços concluídos</span>

                                </div>

                                <div>

                                    <Wallet size={19} />

                                    <strong>
                                        {formatarMoeda(cliente.totalServicos)}
                                    </strong>

                                    <span>Valor dos serviços</span>

                                </div>

                            </div>

                            <div className="cliente-ultima-visita">

                                <History size={18} />

                                <span>Última visita:</span>

                                <strong>
                                    {cliente.ultimaVisita
                                        ? formatarDataBrasileira(
                                            cliente.ultimaVisita
                                        )
                                        : "Ainda não realizada"}
                                </strong>

                            </div>

                            <button
                                type="button"
                                className="botao-secundario"
                                aria-expanded={clienteExpandido === cliente.id}
                                onClick={() =>
                                    setClienteExpandido(
                                        clienteExpandido === cliente.id
                                            ? null
                                            : cliente.id
                                    )
                                }
                            >

                                {clienteExpandido === cliente.id
                                    ? "Ocultar histórico"
                                    : "Ver histórico"}

                                {clienteExpandido === cliente.id
                                    ? <ChevronUp size={18} />
                                    : <ChevronDown size={18} />}

                            </button>

                            {clienteExpandido === cliente.id && (

                                <div className="historico-carteira-cliente">

                                    <h4>Histórico de agendamentos</h4>

                                    {cliente.historico.map((item) => (

                                        <div
                                            className="item-historico-carteira"
                                            key={item.id}
                                        >

                                            <div>

                                                <strong>
                                                    {item.servicoNome}
                                                </strong>

                                                <span>
                                                    {formatarDataBrasileira(
                                                        item.data
                                                    )}
                                                    {" · "}
                                                    {item.horario}
                                                </span>

                                            </div>

                                            <div>

                                                <span>{item.status}</span>

                                                <strong>
                                                    {formatarMoeda(
                                                        item.valorTotal
                                                    )}
                                                </strong>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </article>

                    ))}

                </section>

            ) : (

                <div className="barbeiro-estado-vazio">

                    <UserRound size={45} />

                    <h3>Nenhum cliente encontrado</h3>

                    <p>
                        Sua carteira será atualizada automaticamente
                        conforme os agendamentos forem registrados.
                    </p>

                </div>

            )}

        </div>
    );
}

export default ClientesBarbeiro;
