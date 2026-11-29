
import { useState, useEffect } from "react";

import {
    Users,
    UserRound,
    Search,
    Star,
    CalendarDays,
    Wallet,
    Mail,
    Phone,
    ChevronDown,
    ChevronUp
} from "lucide-react";

import {
    useAgendamento
} from "../../contexts/AgendamentoContext";

import {
    useComanda
} from "../../contexts/ComandaContext";

import {
    formatarMoeda,
    formatarData,
    arredondarValor
} from "../../utils/financeiroUtils";

import {
    calcularTotalComanda
} from "../../utils/comandaUtils";

import usuariosIniciais from "../../data/usuarios";

function carregarClientes() {

    try {

        const usuarios = JSON.parse(
            localStorage.getItem("ym_usuarios") ||
            JSON.stringify(usuariosIniciais)
        );

        if (!Array.isArray(usuarios)) {
            return [];
        }

        return usuarios

            .filter(
                (item) => item.perfil === "cliente"
            )

            .map((item) => ({

                id: item.id,

                nome: item.nome,

                email: item.email,

                telefone: item.telefone,

                ativo: item.ativo,

                dataCadastro: item.dataCadastro

            }));

    } catch {

        return [];

    }

}

function ClientesAdmin() {

    const { agendamentos } = useAgendamento();

    const { comandas } = useComanda();

    const [clientes, setClientes] =
        useState(carregarClientes);

    const [busca, setBusca] = useState("");

    const [filtro, setFiltro] = useState("Todos");

    const [ordenacao, setOrdenacao] = useState("nome");

    const [selecionado, setSelecionado] =
        useState(null);

    useEffect(() => {

        function atualizarClientes() {

            setClientes(carregarClientes());

        }

        window.addEventListener(
            "storage",
            atualizarClientes
        );

        return () => {

            window.removeEventListener(
                "storage",
                atualizarClientes
            );

        };

    }, []);

    const carteira = clientes.map((cliente) => {

        const reservas = agendamentos.filter(
            (item) => item.clienteId === cliente.id
        );

        const concluidos = reservas.filter(
            (item) => item.status === "Concluído"
        ).sort((a, b) =>
            `${b.data}T${b.horario}`.localeCompare(
                `${a.data}T${a.horario}`
            )
        );

        const comandasFechadas = comandas.filter(
            (item) =>
                item.clienteId === cliente.id &&
                item.status === "Fechada"
        );

        const reservasPagasSemComanda = concluidos.filter(
            (item) =>
                item.statusPagamento === "Pago" &&
                !comandas.some(
                    (comanda) =>
                        comanda.agendamentoId === item.id &&
                        comanda.status !== "Cancelada"
                )
        );

        const totalCompras = arredondarValor(

            comandasFechadas.reduce(
                (total, item) =>
                    total + calcularTotalComanda(item),
                0
            ) +

            reservasPagasSemComanda.reduce(
                (total, item) =>
                    total + Number(item.valorTotal || 0),
                0
            )

        );

        return {

            ...cliente,

            reservas,

            concluidos,

            totalCompras,

            ultimaVisita: concluidos[0]?.data || "",

            recorrente: concluidos.length >= 2

        };

    });

    const recorrentes = carteira.filter(
        (item) => item.recorrente
    ).length;

    const atendidos = carteira.filter(
        (item) => item.concluidos.length > 0
    ).length;

    const semAtendimento = carteira.filter(
        (item) => item.concluidos.length === 0
    ).length;

    const registros = carteira.filter((item) => {

        const texto = [
            item.nome,
            item.email,
            item.telefone,
            item.id
        ].join(" ").toLowerCase();

        if (!texto.includes(busca.toLowerCase())) {
            return false;
        }

        if (filtro === "Recorrentes") {
            return item.recorrente;
        }

        if (filtro === "Sem atendimento") {
            return item.concluidos.length === 0;
        }

        if (filtro === "Atendidos") {
            return item.concluidos.length > 0;
        }

        return true;

    }).sort((a, b) => {

        if (ordenacao === "compras") {
            return b.totalCompras - a.totalCompras;
        }

        if (ordenacao === "visitas") {
            return b.concluidos.length -
                a.concluidos.length;
        }

        if (ordenacao === "recente") {
            return b.ultimaVisita.localeCompare(
                a.ultimaVisita
            );
        }

        return a.nome.localeCompare(
            b.nome,
            "pt-BR"
        );

    });

    const indicadores = [

        {
            titulo: "Clientes cadastrados",
            valor: carteira.length,
            icone: Users
        },

        {
            titulo: "Clientes atendidos",
            valor: atendidos,
            icone: UserRound
        },

        {
            titulo: "Clientes recorrentes",
            valor: recorrentes,
            icone: Star
        },

        {
            titulo: "Sem atendimento concluído",
            valor: semAtendimento,
            icone: CalendarDays
        }

    ];

    function obterIniciais(nome) {

        return nome

            .split(" ")

            .filter(Boolean)

            .slice(0, 2)

            .map(
                (parte) => parte[0].toUpperCase()
            )

            .join("");

    }

    return (

        <div className="pagina-admin clientes-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        RELACIONAMENTO COM CLIENTES
                    </span>

                    <h1>Carteira de clientes</h1>

                    <p>
                        Conheça o perfil, o histórico
                        e a frequência dos clientes
                        da YM Barber Concept.
                    </p>

                </div>

            </section>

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

                        <h2>Clientes registrados</h2>

                        <p>
                            {registros.length} cliente(s)
                            encontrado(s).
                        </p>

                    </div>

                    <Users size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar clientes"
                            placeholder="Nome, e-mail ou telefone..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filtrar clientes"
                        value={filtro}
                        onChange={(e) =>
                            setFiltro(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Atendidos</option>

                        <option>Recorrentes</option>

                        <option>Sem atendimento</option>

                    </select>

                    <select
                        aria-label="Ordenar clientes"
                        value={ordenacao}
                        onChange={(e) =>
                            setOrdenacao(e.target.value)
                        }
                    >

                        <option value="nome">
                            Nome A-Z
                        </option>

                        <option value="compras">
                            Maior valor de compras
                        </option>

                        <option value="visitas">
                            Mais visitas
                        </option>

                        <option value="recente">
                            Última visita
                        </option>

                    </select>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Users size={40} />

                        <p>Nenhum cliente encontrado.</p>

                    </div>

                )}

                <div className="admin-lista-registros">

                    {registros.map((cliente) => (

                        <article
                            className="admin-registro"
                            key={cliente.id}
                        >

                            <div className="admin-registro-topo">

                                <div className="admin-pessoa">

                                    <div className="admin-avatar-pessoa">

                                        {obterIniciais(cliente.nome)}

                                    </div>

                                    <div>

                                        <strong>
                                            {cliente.nome}
                                        </strong>

                                        <small>
                                            {cliente.recorrente
                                                ? "Cliente recorrente"
                                                : "Cliente cadastrado"}
                                        </small>

                                    </div>

                                </div>

                                <div>

                                    <small>Visitas concluídas</small>

                                    <p>
                                        {cliente.concluidos.length}
                                    </p>

                                </div>

                                <div>

                                    <small>Última visita</small>

                                    <p>
                                        {cliente.ultimaVisita
                                            ? formatarData(
                                                cliente.ultimaVisita
                                            )
                                            : "Sem visitas"}
                                    </p>

                                </div>

                                <div>

                                    <small>Compras finalizadas</small>

                                    <strong>
                                        {formatarMoeda(
                                            cliente.totalCompras
                                        )}
                                    </strong>

                                </div>

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    aria-expanded={
                                        selecionado === cliente.id
                                    }
                                    onClick={() =>
                                        setSelecionado(
                                            selecionado === cliente.id
                                                ? null
                                                : cliente.id
                                        )
                                    }
                                >

                                    Detalhes

                                    {selecionado === cliente.id
                                        ? <ChevronUp size={17} />
                                        : <ChevronDown size={17} />
                                    }

                                </button>

                            </div>

                            {selecionado === cliente.id && (

                                <div className="admin-registro-detalhes">

                                    <div className="admin-grade-formulario">

                                        <div>

                                            <Mail size={19} />

                                            <small>E-mail</small>

                                            <p>{cliente.email}</p>

                                        </div>

                                        <div>

                                            <Phone size={19} />

                                            <small>Telefone</small>

                                            <p>
                                                {cliente.telefone ||
                                                    "Não informado"}
                                            </p>

                                        </div>

                                        <div>

                                            <CalendarDays size={19} />

                                            <small>Data de cadastro</small>

                                            <p>
                                                {formatarData(
                                                    cliente.dataCadastro
                                                )}
                                            </p>

                                        </div>

                                        <div>

                                            <UserRound size={19} />

                                            <small>Situação da conta</small>

                                            <p>
                                                {cliente.ativo
                                                    ? "Ativa"
                                                    : "Inativa"}
                                            </p>

                                        </div>

                                        <div>

                                            <Wallet size={19} />

                                            <small>Compras finalizadas</small>

                                            <p>
                                                {formatarMoeda(
                                                    cliente.totalCompras
                                                )}
                                            </p>

                                        </div>

                                        <div>

                                            <CalendarDays size={19} />

                                            <small>Total de reservas</small>

                                            <p>
                                                {cliente.reservas.length}
                                            </p>

                                        </div>

                                    </div>

                                    <h3>Histórico de agendamentos</h3>

                                    {cliente.reservas.length === 0 ? (

                                        <p>
                                            Nenhum agendamento registrado.
                                        </p>

                                    ) : (

                                        <div className="admin-tabela-container">

                                            <table className="admin-tabela">

                                                <thead>

                                                    <tr>

                                                        <th>Data</th>

                                                        <th>Serviço</th>

                                                        <th>Barbeiro</th>

                                                        <th>Status</th>

                                                        <th>Valor</th>

                                                    </tr>

                                                </thead>

                                                <tbody>

                                                    {cliente.reservas.map(
                                                        (item) => (

                                                            <tr key={item.id}>

                                                                <td>
                                                                    {formatarData(item.data)}
                                                                </td>

                                                                <td>
                                                                    {item.servicoNome}
                                                                </td>

                                                                <td>
                                                                    {item.barbeiroNome}
                                                                </td>

                                                                <td>
                                                                    {item.status}
                                                                </td>

                                                                <td>
                                                                    {formatarMoeda(
                                                                        item.valorTotal
                                                                    )}
                                                                </td>

                                                            </tr>

                                                        )
                                                    )}

                                                </tbody>

                                            </table>

                                        </div>

                                    )}

                                </div>

                            )}

                        </article>

                    ))}

                </div>

            </section>

        </div>

    );

}

export default ClientesAdmin;
