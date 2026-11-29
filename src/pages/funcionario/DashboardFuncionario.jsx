
import { Link } from "react-router-dom";

import {
    CalendarDays,
    Users,
    Receipt,
    ShoppingBag,
    Package,
    ConciergeBell,
    Coffee,
    Clock,
    ArrowRight,
    AlertTriangle,
    Briefcase,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { useAgendamento } from "../../contexts/AgendamentoContext";
import { useComanda } from "../../contexts/ComandaContext";

import { statusAgendamento } from "../../data/horarios";

import {
    statusComanda,
    statusPedido
} from "../../data/produtos";

import {
    obterDataHoje,
    formatarMoeda
} from "../../utils/agendamentoUtils";

function DashboardFuncionario() {

    const { usuario } = useAuth();

    const { agendamentos } = useAgendamento();

    const {
        comandas,
        produtos
    } = useComanda();

    const hoje = obterDataHoje();

    const agendamentosHoje = agendamentos.filter(
        (item) => item.data === hoje
    );

    const clientesAtendimento = agendamentosHoje.filter(
        (item) =>
            item.status === statusAgendamento.EM_ATENDIMENTO
    );

    const comandasAtivas = comandas.filter(
        (item) =>
            item.status === statusComanda.ABERTA ||
            item.status === statusComanda.AGUARDANDO_PAGAMENTO
    );

    const pedidosPendentes = comandasAtivas.flatMap(
        (comanda) =>
            comanda.pedidos.filter(
                (pedido) =>
                    pedido.status === statusPedido.SOLICITADO ||
                    pedido.status === statusPedido.EM_PREPARACAO
            )
    );

    const produtosEstoqueBaixo = produtos.filter(
        (produto) =>
            produto.ativo &&
            produto.estoque <= produto.estoqueMinimo
    );

    const proximosAgendamentos = agendamentosHoje
        .filter(
            (item) =>
                item.status === statusAgendamento.CONFIRMADO
        )
        .sort(
            (a, b) => a.horario.localeCompare(b.horario)
        )
        .slice(0, 6);

    const indicadores = [
        {
            titulo: "Agendamentos de hoje",
            valor: agendamentosHoje.length,
            descricao: "Reservas registradas para hoje",
            icone: CalendarDays
        },
        {
            titulo: "Clientes em atendimento",
            valor: clientesAtendimento.length,
            descricao: "Atendimentos em andamento",
            icone: Users
        },
        {
            titulo: "Comandas ativas",
            valor: comandasAtivas.length,
            descricao: "Abertas ou aguardando pagamento",
            icone: Receipt
        },
        {
            titulo: "Pedidos pendentes",
            valor: pedidosPendentes.length,
            descricao: "Solicitados ou em preparação",
            icone: ShoppingBag
        }
    ];

    const atalhos = [
        {
            titulo: "Recepção",
            descricao: "Registrar a chegada dos clientes",
            caminho: "/funcionario/recepcao",
            icone: ConciergeBell
        },
        {
            titulo: "Agendamentos",
            descricao: "Consultar e organizar reservas",
            caminho: "/funcionario/agendamentos",
            icone: CalendarDays
        },
        {
            titulo: "Comandas",
            descricao: "Gerenciar consumos e pagamentos",
            caminho: "/funcionario/comandas",
            icone: Receipt
        },
        {
            titulo: "Pedidos",
            descricao: "Preparar e entregar produtos",
            caminho: "/funcionario/pedidos",
            icone: ShoppingBag
        },
        {
            titulo: "Estoque",
            descricao: "Consultar materiais e produtos",
            caminho: "/funcionario/estoque",
            icone: Package
        },
        {
            titulo: "Consumo interno",
            descricao: "Registrar consumo dos colaboradores",
            caminho: "/funcionario/consumo-interno",
            icone: Coffee
        }
    ];

    return (
        <section className="dashboard-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        CENTRAL DE OPERAÇÕES
                    </span>

                    <h1>
                        Olá, {usuario?.nome?.split(" ")[0]}!
                    </h1>

                    <p>
                        Acompanhe e organize as operações
                        diárias da YM Barber Concept.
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

            <div className="banner-funcionario">

                <div className="banner-funcionario-icone">
                    <Briefcase size={42} />
                </div>

                <div className="banner-funcionario-conteudo">

                    <span>EQUIPE YM BARBER CONCEPT</span>

                    <h2>{usuario?.nome}</h2>

                    <p>{usuario?.cargo || "Colaborador"}</p>

                    <small>
                        Excelência em cada atendimento.
                    </small>

                </div>

                <div className="banner-funcionario-codigo">

                    <span>Código profissional</span>

                    <strong>{usuario?.codigo}</strong>

                    <span className="funcionario-status">

                        <ShieldCheck size={16} />

                        Acesso autorizado

                    </span>

                </div>

            </div>

            <div className="grade-indicadores-funcionario">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            className="card-indicador-funcionario"
                            key={item.titulo}
                        >

                            <div className="indicador-funcionario-icone">
                                <Icone size={24} />
                            </div>

                            <span>{item.titulo}</span>

                            <strong>{item.valor}</strong>

                            <small>{item.descricao}</small>

                        </article>

                    );

                })}

            </div>

            <div className="grade-operacional-funcionario">

                <article className="card-operacional">

                    <div className="funcionario-secao-cabecalho">

                        <div>

                            <span className="etiqueta-secao">
                                RECEPÇÃO
                            </span>

                            <h2>Agendamentos de hoje</h2>

                        </div>

                        <Link
                            to="/funcionario/agendamentos"
                            className="botao-secundario"
                        >
                            Ver agenda
                            <ArrowRight size={16} />
                        </Link>

                    </div>

                    {proximosAgendamentos.length === 0 ? (

                        <div className="funcionario-estado-vazio">

                            <CalendarDays size={42} />

                            <h3>Nenhuma reserva pendente</h3>

                            <p>
                                Os agendamentos confirmados
                                para hoje aparecerão aqui.
                            </p>

                        </div>

                    ) : (

                        <div className="lista-operacional">

                            {proximosAgendamentos.map((item) => (

                                <div
                                    className="item-operacional"
                                    key={item.id}
                                >

                                    <div className="item-operacional-icone">
                                        <Clock size={22} />
                                    </div>

                                    <div className="item-operacional-dados">

                                        <strong>
                                            {item.clienteNome}
                                        </strong>

                                        <span>
                                            {item.servicoNome}
                                        </span>

                                        <small>
                                            {item.barbeiroNome}
                                        </small>

                                    </div>

                                    <div className="item-operacional-valor">

                                        <strong>{item.horario}</strong>

                                        <span>
                                            {formatarMoeda(item.valorTotal)}
                                        </span>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </article>

                <article className="card-operacional">

                    <div className="funcionario-secao-cabecalho">

                        <div>

                            <span className="etiqueta-secao">
                                CONTROLE DE MATERIAIS
                            </span>

                            <h2>Alertas de estoque</h2>

                        </div>

                        <AlertTriangle size={25} />

                    </div>

                    {produtosEstoqueBaixo.length === 0 ? (

                        <div className="funcionario-estado-vazio">

                            <Package size={42} />

                            <h3>Estoque regular</h3>

                            <p>
                                Nenhum produto ativo atingiu
                                o estoque mínimo.
                            </p>

                        </div>

                    ) : (

                        <div className="lista-operacional">

                            {produtosEstoqueBaixo
                                .slice(0, 6)
                                .map((produto) => (

                                    <div
                                        className="item-operacional"
                                        key={produto.id}
                                    >

                                        <div className="item-operacional-icone">
                                            <AlertTriangle size={21} />
                                        </div>

                                        <div className="item-operacional-dados">

                                            <strong>{produto.nome}</strong>

                                            <span>{produto.categoria}</span>

                                        </div>

                                        <div className="estoque-alerta">

                                            {produto.estoque} disponíveis

                                        </div>

                                    </div>

                                ))}

                        </div>

                    )}

                    <Link
                        to="/funcionario/estoque"
                        className="botao-secundario"
                    >
                        Consultar estoque
                        <ArrowRight size={17} />
                    </Link>

                </article>

            </div>

            <section className="funcionario-acesso-rapido">

                <div className="funcionario-secao-cabecalho">

                    <h2>Acesso rápido</h2>

                </div>

                <div className="grade-atalhos-funcionario">

                    {atalhos.map((item) => {

                        const Icone = item.icone;

                        return (

                            <Link
                                to={item.caminho}
                                key={item.caminho}
                                className="card-atalho-funcionario"
                            >

                                <div className="atalho-funcionario-icone">
                                    <Icone size={24} />
                                </div>

                                <div>

                                    <h3>{item.titulo}</h3>

                                    <p>{item.descricao}</p>

                                </div>

                                <ArrowRight size={18} />

                            </Link>

                        );

                    })}

                </div>

            </section>

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    Ambiente acadêmico de gestão operacional.
                    As informações são armazenadas localmente
                    para fins de demonstração.
                </p>

            </div>

        </section>
    );
}

export default DashboardFuncionario;
