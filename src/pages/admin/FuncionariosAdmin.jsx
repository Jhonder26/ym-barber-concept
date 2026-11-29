
import { useState } from "react";

import { Link } from "react-router-dom";

import {
    Users,
    UserCheck,
    Briefcase,
    Clock,
    Search,
    ShieldCheck,
    KeyRound,
    Mail,
    Phone,
    Coffee,
    ChevronDown,
    ChevronUp,
    ArrowRight
} from "lucide-react";

import {
    useComanda
} from "../../contexts/ComandaContext";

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

function FuncionariosAdmin() {

    const { movimentacoes } = useComanda();

    const [busca, setBusca] = useState("");

    const [filtro, setFiltro] = useState("Todos");

    const [selecionado, setSelecionado] =
        useState(null);

    const usuarios = lerStorage(
        "ym_usuarios",
        usuariosIniciais
    );

    const funcionarios = usuarios

        .filter(
            (item) => item.perfil === "funcionario"
        )

        .map((item) => {

            const perfil = lerStorage(
                `ym_perfil_profissional_${item.id}`,
                {}
            );

            const jornadas = lerStorage(
                `ym_jornadas_${item.id}`,
                []
            );

            const jornadaAtual = jornadas.find(
                (jornada) => !jornada.saida
            );

            const descansoAtual =
                jornadaAtual?.descansos?.find(
                    (descanso) => !descanso.fim
                );

            const consumos = movimentacoes.filter(
                (movimento) =>
                    movimento.responsavelId === item.id &&
                    movimento.motivo === "Consumo interno" &&
                    movimento.tipo === "Saída"
            );

            const custoConsumo = consumos.reduce(
                (total, movimento) =>
                    total +
                    Number(movimento.quantidade || 0) *
                    Number(movimento.custoUnitario || 0),
                0
            );

            const situacao = !item.ativo
                ? "Inativo"
                : descansoAtual
                    ? "Em descanso"
                    : jornadaAtual
                        ? "Em jornada"
                        : "Fora de jornada";

            const armarios = {

                FUN001: "YM-L05",

                FUN002: "YM-L06"

            };

            return {

                id: item.id,

                nome: item.nome,

                email: item.email,

                codigo: item.codigo,

                cargo: item.cargo,

                ativo: item.ativo,

                perfil,

                jornadas,

                jornadaAtual,

                consumos,

                custoConsumo,

                situacao,

                armario:
                    jornadaAtual?.armario ||
                    armarios[item.id] ||
                    "Não atribuído"

            };

        });

    const indicadores = [

        {
            titulo: "Funcionários cadastrados",
            valor: funcionarios.length,
            icone: Users
        },

        {
            titulo: "Contas ativas",
            valor: funcionarios.filter(
                (item) => item.ativo
            ).length,
            icone: UserCheck
        },

        {
            titulo: "Em jornada",
            valor: funcionarios.filter(
                (item) => item.situacao === "Em jornada"
            ).length,
            icone: Briefcase
        },

        {
            titulo: "Em descanso",
            valor: funcionarios.filter(
                (item) => item.situacao === "Em descanso"
            ).length,
            icone: Clock
        }

    ];

    const registros = funcionarios.filter((item) => {

        const texto = [
            item.nome,
            item.cargo,
            item.email,
            item.codigo
        ].join(" ").toLowerCase();

        return (

            texto.includes(busca.toLowerCase()) &&

            (
                filtro === "Todos" ||
                item.situacao === filtro
            )

        );

    }).sort(
        (a, b) => a.nome.localeCompare(b.nome, "pt-BR")
    );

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

    function classeSituacao(situacao) {

        if (situacao === "Em jornada") {
            return "confirmado";
        }

        if (situacao === "Em descanso") {
            return "em-atendimento";
        }

        if (situacao === "Inativo") {
            return "cancelado";
        }

        return "";

    }

    return (

        <div className="pagina-admin funcionarios-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        GESTÃO DE COLABORADORES
                    </span>

                    <h1>Equipe de funcionários</h1>

                    <p>
                        Consulte os colaboradores,
                        acessos e atividades operacionais.
                    </p>

                </div>

                <Link
                    to="/admin/jornadas"
                    className="botao-primario"
                >

                    <Clock size={19} />

                    Controle de jornada

                </Link>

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

                        <h2>Colaboradores registrados</h2>

                        <p>
                            {registros.length} funcionário(s)
                            encontrado(s).
                        </p>

                    </div>

                    <Users size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar funcionários"
                            placeholder="Nome, cargo ou código..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filtrar situação"
                        value={filtro}
                        onChange={(e) =>
                            setFiltro(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Em jornada</option>

                        <option>Em descanso</option>

                        <option>Fora de jornada</option>

                        <option>Inativo</option>

                    </select>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Users size={40} />

                        <p>Nenhum funcionário encontrado.</p>

                    </div>

                )}

                <div className="admin-lista-registros">

                    {registros.map((item) => (

                        <article
                            key={item.id}
                            className="admin-registro"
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

                                            obterIniciais(item.nome)

                                        )}

                                    </div>

                                    <div>

                                        <strong>{item.nome}</strong>

                                        <small>{item.cargo}</small>

                                    </div>

                                </div>

                                <div>

                                    <small>Código individual</small>

                                    <p>{item.codigo}</p>

                                </div>

                                <div>

                                    <small>Armário</small>

                                    <p>{item.armario}</p>

                                </div>

                                <span
                                    className={
                                        `status-cliente ${
                                            classeSituacao(
                                                item.situacao
                                            )
                                        }`
                                    }
                                >

                                    {item.situacao}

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

                                            <Mail size={19} />

                                            <small>E-mail</small>

                                            <p>{item.email}</p>

                                        </div>

                                        <div>

                                            <Phone size={19} />

                                            <small>Telefone</small>

                                            <p>
                                                {item.perfil.telefone ||
                                                    "Não informado"}
                                            </p>

                                        </div>

                                        <div>

                                            <KeyRound size={19} />

                                            <small>Código de acesso</small>

                                            <p>{item.codigo}</p>

                                        </div>

                                        <div>

                                            <ShieldCheck size={19} />

                                            <small>Situação da conta</small>

                                            <p>
                                                {item.ativo
                                                    ? "Ativa"
                                                    : "Inativa"}
                                            </p>

                                        </div>

                                        <div>

                                            <Clock size={19} />

                                            <small>Jornadas registradas</small>

                                            <p>{item.jornadas.length}</p>

                                        </div>

                                        <div>

                                            <Coffee size={19} />

                                            <small>Custo de consumo interno</small>

                                            <p>
                                                {formatarMoeda(
                                                    item.custoConsumo
                                                )}
                                            </p>

                                        </div>

                                    </div>

                                    <h3>Apresentação profissional</h3>

                                    <p>
                                        {item.perfil.apresentacao ||
                                            "Nenhuma apresentação cadastrada."}
                                    </p>

                                    <h3>Histórico de consumo interno</h3>

                                    {item.consumos.length === 0 ? (

                                        <p>
                                            Nenhum consumo registrado.
                                        </p>

                                    ) : (

                                        <div className="admin-tabela-container">

                                            <table className="admin-tabela">

                                                <thead>

                                                    <tr>

                                                        <th>Data</th>

                                                        <th>Produto</th>

                                                        <th>Quantidade</th>

                                                        <th>Custo</th>

                                                    </tr>

                                                </thead>

                                                <tbody>

                                                    {item.consumos.map(
                                                        (consumo) => (

                                                            <tr key={consumo.id}>

                                                                <td>
                                                                    {formatarData(
                                                                        consumo.data
                                                                    )}
                                                                </td>

                                                                <td>
                                                                    {consumo.produtoNome}
                                                                </td>

                                                                <td>
                                                                    {consumo.quantidade}
                                                                </td>

                                                                <td>
                                                                    {formatarMoeda(
                                                                        consumo.quantidade *
                                                                        consumo.custoUnitario
                                                                    )}
                                                                </td>

                                                            </tr>

                                                        )
                                                    )}

                                                </tbody>

                                            </table>

                                        </div>

                                    )}

                                    <div className="admin-acoes">

                                        <Link
                                            to="/admin/jornadas"
                                            className="botao-secundario"
                                        >

                                            Consultar jornadas

                                            <ArrowRight size={17} />

                                        </Link>

                                        <Link
                                            to="/admin/consumo-interno"
                                            className="botao-secundario"
                                        >

                                            Consultar consumo interno

                                            <ArrowRight size={17} />

                                        </Link>

                                    </div>

                                </div>

                            )}

                        </article>

                    ))}

                </div>

            </section>

            <div className="admin-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    Os códigos individuais e os armários
                    fazem parte da simulação acadêmica.
                    O sistema não controla fechaduras
                    ou dispositivos físicos.
                </p>

            </div>

        </div>

    );

}

export default FuncionariosAdmin;
