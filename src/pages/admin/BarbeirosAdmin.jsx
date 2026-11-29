
import { useState } from "react";

import {
    Scissors,
    Users,
    Star,
    Wallet,
    Search,
    Clock,
    Award,
    ChevronDown,
    ChevronUp,
    Image
} from "lucide-react";

import {
    useAgendamento
} from "../../contexts/AgendamentoContext";

import { useBarbeiros } from "../../hooks/useBarbeiros";

import usuariosIniciais from "../../data/usuarios";

import {
    formatarMoeda,
    formatarData
} from "../../utils/financeiroUtils";

function lerStorage(chave, valorPadrao) {

    try {

        return JSON.parse(
            localStorage.getItem(chave)
        ) ?? valorPadrao;

    } catch {

        return valorPadrao;

    }

}

function BarbeirosAdmin() {

    const { agendamentos } = useAgendamento();
    const barbeiros = useBarbeiros({ incluirInativos: true });

    const [busca, setBusca] = useState("");

    const [filtro, setFiltro] = useState("Todos");

    const [ordenacao, setOrdenacao] =
        useState("nome");

    const [selecionado, setSelecionado] =
        useState(null);

    const usuarios = lerStorage(
        "ym_usuarios",
        usuariosIniciais
    );

    const equipe = barbeiros.map((barbeiro) => {

        const conta = usuarios.find(
            (item) =>
                item.perfil === "barbeiro" &&
                Number(item.barbeiroId) === barbeiro.id
        );

        const reservas = agendamentos.filter(
            (item) =>
                Number(item.barbeiroId) === barbeiro.id
        );

        const concluidos = reservas.filter(
            (item) =>
                item.status === "Concluído"
        );

        const clientes = new Set(
            concluidos.map(
                (item) => item.clienteId
            )
        ).size;

        const valorServicos = concluidos.reduce(
            (total, item) =>
                total + Number(item.valorTotal || 0),
            0
        );

        const perfil = conta
            ? lerStorage(
                `ym_perfil_profissional_${conta.id}`,
                {}
            )
            : {};

        const portfolio = conta
            ? lerStorage(
                `ym_portfolio_${conta.id}`,
                []
            )
            : [];

        const jornadas = conta
            ? lerStorage(
                `ym_jornadas_${conta.id}`,
                []
            )
            : [];

        const jornadaAtual = jornadas.find(
            (item) => !item.saida
        );

        return {

            ...barbeiro,

            conta: conta ? { codigo: conta.codigo, email: conta.email, telefone: conta.telefone, armario: conta.armario } : null,

            reservas,

            concluidos,

            clientes,

            valorServicos,

            perfil,

            portfolio,

            jornadaAtual,

            ativo: conta?.ativo ?? false

        };

    });

    const totalAtendimentos = equipe.reduce(
        (total, item) =>
            total + item.concluidos.length,
        0
    );

    const totalServicos = equipe.reduce(
        (total, item) =>
            total + item.valorServicos,
        0
    );

    const indicadores = [

        {
            titulo: "Barbeiros cadastrados",
            valor: equipe.length,
            icone: Scissors
        },

        {
            titulo: "Profissionais disponíveis",
            valor: equipe.filter(
                (item) =>
                    item.disponivel && item.ativo
            ).length,
            icone: Users
        },

        {
            titulo: "Atendimentos concluídos",
            valor: totalAtendimentos,
            icone: Award
        },

        {
            titulo: "Valor dos serviços realizados",
            valor: formatarMoeda(totalServicos),
            icone: Wallet
        }

    ];

    const registros = equipe.filter((item) => {

        const texto = [
            item.nome,
            item.cargo,
            item.especialidade,
            item.conta?.codigo
        ].join(" ").toLowerCase();

        return (

            texto.includes(busca.toLowerCase()) &&

            (
                filtro === "Todos" ||

                (
                    filtro === "Disponíveis" &&
                    item.disponivel &&
                    item.ativo
                ) ||

                (
                    filtro === "Indisponíveis" &&
                    (!item.disponivel || !item.ativo)
                )
            )

        );

    }).sort((a, b) => {

        if (ordenacao === "atendimentos") {

            return b.concluidos.length -
                a.concluidos.length;

        }

        if (ordenacao === "servicos") {

            return b.valorServicos -
                a.valorServicos;

        }

        return a.nome.localeCompare(
            b.nome,
            "pt-BR"
        );

    });

    return (

        <div className="pagina-admin barbeiros-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        GESTÃO PROFISSIONAL
                    </span>

                    <h1>Equipe de barbeiros</h1>

                    <p>
                        Acompanhe a trajetória, a produtividade
                        e os resultados dos profissionais.
                    </p>

                </div>

            </section>

            <section className="admin-grade-indicadores">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            key={item.titulo}
                            className="admin-card-indicador"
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

                        <h2>Profissionais cadastrados</h2>

                        <p>
                            {registros.length} profissional(is)
                            encontrado(s).
                        </p>

                    </div>

                    <Scissors size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar barbeiros"
                            placeholder="Nome, especialidade ou código..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filtrar disponibilidade"
                        value={filtro}
                        onChange={(e) =>
                            setFiltro(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Disponíveis</option>

                        <option>Indisponíveis</option>

                    </select>

                    <select
                        aria-label="Ordenar profissionais"
                        value={ordenacao}
                        onChange={(e) =>
                            setOrdenacao(e.target.value)
                        }
                    >

                        <option value="nome">
                            Nome A-Z
                        </option>

                        <option value="atendimentos">
                            Mais atendimentos
                        </option>

                        <option value="servicos">
                            Maior valor de serviços
                        </option>

                    </select>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Scissors size={40} />

                        <p>Nenhum profissional encontrado.</p>

                    </div>

                )}

                <div className="admin-lista-registros">

                    {registros.map((item) => (

                        <article
                            className="admin-registro"
                            key={item.id}
                        >

                            <div className="admin-registro-topo">

                                <div className="admin-pessoa">

                                    <div className="admin-avatar-pessoa">

                                        {item.perfil.foto ? (

                                            <img
                                                src={item.perfil.foto}
                                                alt={item.nome}
                                            />

                                        ) : (

                                            <Scissors size={24} />

                                        )}

                                    </div>

                                    <div>

                                        <strong>{item.nome}</strong>

                                        <small>{item.cargo}</small>

                                        <small>
                                            {item.conta?.codigo ||
                                                "Sem código"}
                                        </small>

                                    </div>

                                </div>

                                <div>

                                    <small>Atendimentos</small>

                                    <p>{item.concluidos.length}</p>

                                </div>

                                <div>

                                    <small>Clientes atendidos</small>

                                    <p>{item.clientes}</p>

                                </div>

                                <div>

                                    <small>Serviços realizados</small>

                                    <strong>
                                        {formatarMoeda(
                                            item.valorServicos
                                        )}
                                    </strong>

                                </div>

                                <span
                                    className={
                                        `status-cliente ${
                                            item.disponivel &&
                                            item.ativo
                                                ? "confirmado"
                                                : "cancelado"
                                        }`
                                    }
                                >

                                    {item.disponivel && item.ativo
                                        ? "Disponível"
                                        : item.ativo ? "Indisponível" : "Inativo"}

                                </span>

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

                                            <small>Especialidade</small>

                                            <p>{item.especialidade}</p>

                                        </div>

                                        <div>

                                            <Award size={19} />

                                            <small>Experiência</small>

                                            <p>
                                                {item.novoProfissional ? "Não informada" : `${item.experiencia} anos`}
                                            </p>

                                        </div>

                                        <div>

                                            <Star size={19} />

                                            <small>Avaliação demonstrativa</small>

                                            <p>{item.avaliacao > 0 ? `${item.avaliacao} / 5` : "Sem avaliações"}</p>

                                        </div>

                                        <div>

                                            <small>E-mail profissional</small>

                                            <p>
                                                {item.conta?.email ||
                                                    "Não informado"}
                                            </p>

                                        </div>

                                        <div>

                                            <small>Telefone</small>

                                            <p>
                                                {item.perfil.telefone || item.conta?.telefone ||
                                                    "Não informado"}
                                            </p>

                                        </div>

                                        <div>
                                            <small>Armário individual</small>
                                            <p>{item.conta?.armario || `YM-L${String(item.id).padStart(2, "0")}`}</p>
                                        </div>

                                        <div>

                                            <Clock size={19} />

                                            <small>Jornada atual</small>

                                            <p>
                                                {item.jornadaAtual
                                                    ? "Em jornada"
                                                    : "Fora de jornada"}
                                            </p>

                                        </div>

                                    </div>

                                    <h3>Apresentação profissional</h3>

                                    <p>
                                        {item.perfil.apresentacao ||
                                            item.biografia}
                                    </p>

                                    <h3>Portfólio profissional</h3>

                                    {item.portfolio.length === 0 ? (

                                        <div className="admin-estado-vazio">

                                            <Image size={32} />

                                            <p>
                                                Nenhuma imagem adicionada
                                                ao portfólio.
                                            </p>

                                        </div>

                                    ) : (

                                        <div className="admin-grade-portfolio">

                                            {item.portfolio.map(
                                                (trabalho) => (

                                                    <article
                                                        key={trabalho.id}
                                                        className="admin-card-portfolio"
                                                    >

                                                        <img
                                                            src={trabalho.imagem}
                                                            alt={trabalho.titulo}
                                                            loading="lazy"
                                                        />

                                                        <div>

                                                            <strong>
                                                                {trabalho.titulo}
                                                            </strong>

                                                            <small>
                                                                {trabalho.categoria}
                                                            </small>

                                                            <p>
                                                                {trabalho.descricao}
                                                            </p>

                                                        </div>

                                                    </article>

                                                )
                                            )}

                                        </div>

                                    )}

                                    <h3>Histórico de atendimentos</h3>

                                    {item.concluidos.length === 0 ? (

                                        <p>
                                            Nenhum atendimento concluído.
                                        </p>

                                    ) : (

                                        <div className="admin-tabela-container">

                                            <table className="admin-tabela">

                                                <thead>

                                                    <tr>

                                                        <th>Data</th>

                                                        <th>Cliente</th>

                                                        <th>Serviço</th>

                                                        <th>Valor</th>

                                                    </tr>

                                                </thead>

                                                <tbody>

                                                    {item.concluidos.map(
                                                        (reserva) => (

                                                            <tr key={reserva.id}>

                                                                <td>
                                                                    {formatarData(
                                                                        reserva.data
                                                                    )}
                                                                </td>

                                                                <td>
                                                                    {reserva.clienteNome}
                                                                </td>

                                                                <td>
                                                                    {reserva.servicoNome}
                                                                </td>

                                                                <td>
                                                                    {formatarMoeda(
                                                                        reserva.valorTotal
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

export default BarbeirosAdmin;
