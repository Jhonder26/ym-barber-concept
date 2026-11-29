
import { Link } from "react-router-dom";

import {
    CalendarDays,
    Users,
    Scissors,
    Wallet,
    Clock,
    ArrowRight,
    CheckCircle,
    ChartNoAxesCombined,
    Images,
    CalendarCheck,
    UserRound,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { useAgendamento } from "../../contexts/AgendamentoContext";

import barbeiros from "../../data/barbeiros";

import { statusAgendamento } from "../../data/horarios";

import {
    formatarMoeda,
    formatarDataBrasileira,
    obterDataHoje
} from "../../utils/agendamentoUtils";

const atalhos = [
    {
        titulo: "Minha agenda",
        descricao: "Consulte seus horários e próximos clientes.",
        caminho: "/barbeiro/agenda",
        icone: CalendarDays
    },
    {
        titulo: "Meus clientes",
        descricao: "Acompanhe sua carteira de clientes.",
        caminho: "/barbeiro/clientes",
        icone: Users
    },
    {
        titulo: "Atendimentos",
        descricao: "Gerencie seus serviços profissionais.",
        caminho: "/barbeiro/atendimentos",
        icone: Scissors
    },
    {
        titulo: "Meu portfólio",
        descricao: "Apresente seus trabalhos e especialidades.",
        caminho: "/barbeiro/portfolio",
        icone: Images
    },
    {
        titulo: "Desempenho",
        descricao: "Acompanhe seus resultados profissionais.",
        caminho: "/barbeiro/desempenho",
        icone: ChartNoAxesCombined
    },
    {
        titulo: "Minha jornada",
        descricao: "Consulte seus registros de trabalho.",
        caminho: "/barbeiro/jornada",
        icone: Clock
    }
];

function DashboardBarbeiro() {

    const { usuario } = useAuth();

    const {
        obterAgendamentosBarbeiro
    } = useAgendamento();

    const agendamentos = obterAgendamentosBarbeiro();

    const profissional = barbeiros.find(
        (item) => item.id === usuario?.barbeiroId
    );

    const hoje = obterDataHoje();

    const primeiroNome =
        usuario?.nome?.split(" ")[0] || "Profissional";

    const agendamentosHoje = agendamentos.filter(
        (item) =>
            item.data === hoje &&
            (
                item.status === statusAgendamento.CONFIRMADO ||
                item.status === statusAgendamento.EM_ATENDIMENTO
            )
    );

    const concluidos = agendamentos.filter(
        (item) =>
            item.status === statusAgendamento.CONCLUIDO
    );

    const clientesUnicos = new Set(
        concluidos.map((item) => item.clienteId)
    ).size;

    const receitaGerada = concluidos.reduce(
        (total, item) => total + Number(item.valorTotal || 0),
        0
    );

    const proximosAgendamentos = agendamentos
        .filter(
            (item) =>
                item.status === statusAgendamento.CONFIRMADO &&
                new Date(
                    `${item.data}T${item.horario}:00`
                ).getTime() >= Date.now()
        )
        .sort((a, b) =>
            `${a.data}T${a.horario}`.localeCompare(
                `${b.data}T${b.horario}`
            )
        )
        .slice(0, 5);

    const indicadores = [
        {
            titulo: "Agendamentos de hoje",
            valor: agendamentosHoje.length,
            icone: CalendarDays,
            descricao: "Compromissos ativos do dia"
        },
        {
            titulo: "Clientes atendidos",
            valor: clientesUnicos,
            icone: Users,
            descricao: "Clientes únicos no sistema"
        },
        {
            titulo: "Serviços concluídos",
            valor: concluidos.length,
            icone: CheckCircle,
            descricao: "Atendimentos finalizados"
        },
        {
            titulo: "Receita gerada",
            valor: formatarMoeda(receitaGerada),
            icone: Wallet,
            descricao: "Valor dos serviços concluídos"
        }
    ];

    return (
        <div className="dashboard-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        ESPAÇO PROFISSIONAL
                    </span>

                    <h1>
                        Olá, {primeiroNome}!
                    </h1>

                    <p>
                        Acompanhe sua agenda, seus clientes
                        e sua evolução profissional.
                    </p>

                </div>

                <Link
                    to="/barbeiro/agenda"
                    className="botao-primario"
                >
                    <CalendarDays size={19} />
                    Minha agenda
                </Link>

            </section>

            <section className="banner-profissional">

                <div className="banner-profissional-icone">
                    <Scissors size={42} strokeWidth={1.3} />
                </div>

                <div className="banner-profissional-conteudo">

                    <span>YM BARBER CONCEPT</span>

                    <h2>{usuario?.nome}</h2>

                    <p>
                        {profissional?.cargo || "Barbeiro profissional"}
                    </p>

                    <small>
                        {profissional?.especialidade ||
                            "Excelência em cada atendimento"}
                    </small>

                </div>

                <div className="banner-profissional-codigo">

                    <span>Código profissional</span>

                    <strong>
                        {usuario?.codigo || "Não informado"}
                    </strong>

                    <span className="profissional-status">
                        <ShieldCheck size={16} />
                        Conta profissional ativa
                    </span>

                </div>

            </section>

            <section
                className="grade-indicadores-barbeiro"
                aria-label="Indicadores profissionais"
            >

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (
                        <article
                            className="card-indicador-barbeiro"
                            key={item.titulo}
                        >

                            <div className="indicador-barbeiro-icone">
                                <Icone size={24} />
                            </div>

                            <span>{item.titulo}</span>

                            <strong>{item.valor}</strong>

                            <small>{item.descricao}</small>

                        </article>
                    );

                })}

            </section>

            <section className="card-agenda-barbeiro">

                <div className="barbeiro-secao-cabecalho">

                    <div>

                        <span className="etiqueta-secao">
                            ORGANIZAÇÃO PROFISSIONAL
                        </span>

                        <h2>Próximos agendamentos</h2>

                    </div>

                    <Link
                        to="/barbeiro/agenda"
                        className="botao-secundario"
                    >
                        Ver agenda
                        <ArrowRight size={17} />
                    </Link>

                </div>

                {proximosAgendamentos.length > 0 ? (

                    <div className="lista-proximos-barbeiro">

                        {proximosAgendamentos.map((item) => (

                            <article
                                className="item-proximo-barbeiro"
                                key={item.id}
                            >

                                <div className="proximo-barbeiro-icone">
                                    <UserRound size={24} />
                                </div>

                                <div className="proximo-barbeiro-cliente">

                                    <strong>
                                        {item.clienteNome}
                                    </strong>

                                    <span>
                                        {item.servicoNome}
                                    </span>

                                </div>

                                <div className="proximo-barbeiro-data">

                                    <span>
                                        <CalendarDays size={16} />
                                        {formatarDataBrasileira(item.data)}
                                    </span>

                                    <span>
                                        <Clock size={16} />
                                        {item.horario} - {item.horarioFinal}
                                    </span>

                                </div>

                                <span className="status-cliente confirmado">
                                    Confirmado
                                </span>

                                <strong className="proximo-barbeiro-valor">
                                    {formatarMoeda(item.valorTotal)}
                                </strong>

                            </article>

                        ))}

                    </div>

                ) : (

                    <div className="barbeiro-estado-vazio">

                        <CalendarCheck size={44} />

                        <h3>Nenhum agendamento próximo</h3>

                        <p>
                            Seus próximos compromissos aparecerão aqui.
                        </p>

                    </div>

                )}

            </section>

            <section className="barbeiro-acesso-rapido">

                <div className="barbeiro-secao-cabecalho">

                    <div>

                        <span className="etiqueta-secao">
                            FERRAMENTAS DE TRABALHO
                        </span>

                        <h2>Acesso rápido</h2>

                    </div>

                </div>

                <div className="grade-atalhos-barbeiro">

                    {atalhos.map((atalho) => {

                        const Icone = atalho.icone;

                        return (
                            <Link
                                key={atalho.caminho}
                                to={atalho.caminho}
                                className="card-atalho-barbeiro"
                            >

                                <div className="atalho-barbeiro-icone">
                                    <Icone size={25} />
                                </div>

                                <div>

                                    <h3>{atalho.titulo}</h3>

                                    <p>{atalho.descricao}</p>

                                </div>

                                <ArrowRight
                                    size={19}
                                    className="atalho-barbeiro-seta"
                                />

                            </Link>
                        );

                    })}

                </div>

            </section>

            <div className="barbeiro-aviso-academico">

                <ShieldCheck size={20} />

                <p>
                    Ambiente acadêmico demonstrativo.
                    Os dados e valores apresentados são simulados
                    e armazenados localmente.
                </p>

            </div>

        </div>
    );
}

export default DashboardBarbeiro;
