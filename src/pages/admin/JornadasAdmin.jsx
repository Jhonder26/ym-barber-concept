
import { useState, useEffect } from "react";

import {
    Clock,
    Users,
    LogIn,
    LogOut,
    Coffee,
    Search,
    CalendarDays,
    LockKeyhole,
    ShieldCheck,
    Camera,
    ChevronDown,
    ChevronUp
} from "lucide-react";

import { Link } from "react-router-dom";

import usuariosIniciais from "../../data/usuarios";

import {
    obterDataMovimento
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

function calcularDuracao(inicio, fim) {

    if (!inicio || !fim) return 0;

    const diferenca =
        new Date(fim).getTime() -
        new Date(inicio).getTime();

    return Number.isFinite(diferenca)
        ? Math.max(0, diferenca)
        : 0;

}

function formatarDuracao(milisegundos) {

    const segundos = Math.floor(
        Math.max(0, milisegundos) / 1000
    );

    const horas = Math.floor(segundos / 3600);

    const minutos = Math.floor(
        (segundos % 3600) / 60
    );

    const restantes = segundos % 60;

    return [

        String(horas).padStart(2, "0"),

        String(minutos).padStart(2, "0"),

        String(restantes).padStart(2, "0")

    ].join(":");

}

function formatarDataHora(valor) {

    if (!valor) return "—";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
        return "—";
    }

    return data.toLocaleString("pt-BR");

}

function obterArmario(usuario) {
    if (usuario.armario) return usuario.armario;
    const originais = {
        BAR001: "YM-L01", BAR002: "YM-L02",
        BAR003: "YM-L03", BAR004: "YM-L04",
        FUN001: "YM-L05", FUN002: "YM-L06"
    };
    return originais[usuario.id] || null;
}

function JornadasAdmin() {

    const [agora, setAgora] =
        useState(new Date());

    const [busca, setBusca] =
        useState("");

    const [perfil, setPerfil] =
        useState("Todos");

    const [situacao, setSituacao] =
        useState("Todos");

    const [dataFiltro, setDataFiltro] =
        useState("");

    const [selecionada, setSelecionada] =
        useState(null);

    useEffect(() => {

        const intervalo = setInterval(() => {

            setAgora(new Date());

        }, 1000);

        return () => clearInterval(intervalo);

    }, []);

    const usuarios = lerStorage(
        "ym_usuarios",
        usuariosIniciais
    );

    const equipe = usuarios.filter(
        (item) =>
            ["barbeiro", "funcionario"]
                .includes(item.perfil)
    );

    const jornadas = equipe.flatMap((usuario) => {

        const registros = lerStorage(
            `ym_jornadas_${usuario.id}`,
            []
        );

        if (!Array.isArray(registros)) {
            return [];
        }

        return registros.map((jornada) => {

            const descansos =
                jornada.descansos || [];

            const descansoAtual = descansos.find(
                (item) => !item.fim
            );

            const tempoTotal = calcularDuracao(

                jornada.entrada,

                jornada.saida || agora

            );

            const tempoDescanso = descansos.reduce(
                (total, item) =>

                    total + calcularDuracao(

                        item.inicio,

                        item.fim ||
                        jornada.saida ||
                        agora

                    ),

                0
            );

            const tempoTrabalhado = Math.max(

                0,

                tempoTotal - tempoDescanso

            );

            const estado = jornada.saida

                ? "Encerrada"

                : descansoAtual

                    ? "Em descanso"

                    : "Em jornada";

            return {

                ...jornada,

                nome: usuario.nome,

                perfil: usuario.perfil,

                cargo:
                    usuario.cargo ||
                    "Barbeiro",

                codigo:
                    jornada.codigo ||
                    usuario.codigo,

                descansos,

                estado,

                tempoTotal,

                tempoDescanso,

                tempoTrabalhado

            };

        });

    });

    const jornadasAtivas = jornadas.filter(
        (item) => !item.saida
    );

    const emDescanso = jornadasAtivas.filter(
        (item) => item.estado === "Em descanso"
    );

    const encerradas = jornadas.filter(
        (item) => item.estado === "Encerrada"
    );

    const armariosOcupados = new Set(

        jornadasAtivas

            .map((item) => item.armario)

            .filter(Boolean)

    ).size;

    const armarios = [...new Set([
        ...Array.from({ length: 6 }, (_, indice) =>
            `YM-L${String(indice + 1).padStart(2, "0")}`),
        ...equipe.map(obterArmario),
        ...jornadasAtivas.map(item => item.armario)
    ].filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));

    const indicadores = [

        {
            titulo: "Colaboradores cadastrados",
            valor: equipe.length,
            icone: Users
        },

        {
            titulo: "Jornadas abertas",
            valor: jornadasAtivas.length,
            icone: LogIn
        },

        {
            titulo: "Em descanso",
            valor: emDescanso.length,
            icone: Coffee
        },

        {
            titulo: "Jornadas encerradas",
            valor: encerradas.length,
            icone: LogOut
        },

        {
            titulo: "Armários em uso",
            valor: armariosOcupados,
            icone: LockKeyhole
        }

    ];

    const registros = jornadas.filter((item) => {

        const texto = [
            item.nome,
            item.codigo,
            item.armario,
            item.cargo
        ].join(" ").toLowerCase();

        return (

            texto.includes(busca.toLowerCase()) &&

            (
                perfil === "Todos" ||
                item.perfil === perfil
            ) &&

            (
                situacao === "Todos" ||
                item.estado === situacao
            ) &&

            (
                !dataFiltro ||
                obterDataMovimento(
                    item.entrada
                ) === dataFiltro
            )

        );

    }).sort(
        (a, b) =>
            new Date(b.entrada) -
            new Date(a.entrada)
    );

    const tempoTrabalhadoTotal = registros.reduce(
        (total, item) =>
            total + item.tempoTrabalhado,
        0
    );

    const tempoDescansoTotal = registros.reduce(
        (total, item) =>
            total + item.tempoDescanso,
        0
    );

    function classeSituacao(estado) {

        if (estado === "Em jornada") {
            return "confirmado";
        }

        if (estado === "Em descanso") {
            return "em-atendimento";
        }

        return "concluido";

    }

    return (

        <div className="pagina-admin jornadas-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        CONTROLE DE ACESSO E JORNADA
                    </span>

                    <h1>Gestão de jornadas</h1>

                    <p>
                        Acompanhe entradas, saídas,
                        descansos e armários dos colaboradores.
                    </p>

                </div>

                <Link to="/admin/auditoria" className="botao-secundario">
                    <ShieldCheck size={19} /> Consultar auditoria
                </Link>

                <div className="admin-relogio">

                    <Clock size={23} />

                    <strong>
                        {agora.toLocaleTimeString("pt-BR")}
                    </strong>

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

                        <h2>Armários individuais</h2>

                        <p>
                            Situação demonstrativa dos
                            armários atribuídos à equipe.
                        </p>

                    </div>

                    <LockKeyhole size={24} />

                </div>

                <div className="admin-grade-armarios">

                    {armarios.map((codigo) => {

                            const responsaveis = equipe.filter(item => obterArmario(item) === codigo);

                            const jornada = jornadasAtivas.find(
                                (item) =>
                                    item.armario === codigo
                            );

                            return (

                                <article
                                    key={codigo}
                                    className={
                                        `admin-armario ${
                                            jornada
                                                ? "ocupado"
                                                : "livre"
                                        }`
                                    }
                                >

                                    <LockKeyhole size={30} />

                                    <strong>{codigo}</strong>

                                    <span>
                                        {jornada
                                            ? "Em uso"
                                            : responsaveis.length ? "Atribuído · Fora de uso" : "Livre"}
                                    </span>

                                    <small>
                                        {jornada?.nome || (responsaveis.length ? responsaveis.map(item => item.nome).join(", ") : "Sem atribuição")}
                                        {responsaveis.length > 1 && " · Conflito de atribuição"}
                                    </small>

                                </article>

                            );

                        })}

                </div>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <h2>Filtros de jornada</h2>

                    <CalendarDays size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar jornadas"
                            placeholder="Nome, código ou armário..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Perfil profissional"
                        value={perfil}
                        onChange={(e) =>
                            setPerfil(e.target.value)
                        }
                    >

                        <option value="Todos">
                            Todos os perfis
                        </option>

                        <option value="barbeiro">
                            Barbeiros
                        </option>

                        <option value="funcionario">
                            Funcionários
                        </option>

                    </select>

                    <select
                        aria-label="Situação da jornada"
                        value={situacao}
                        onChange={(e) =>
                            setSituacao(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Em jornada</option>

                        <option>Em descanso</option>

                        <option>Encerrada</option>

                    </select>

                    <input
                        type="date"
                        aria-label="Data de entrada"
                        value={dataFiltro}
                        onChange={(e) =>
                            setDataFiltro(e.target.value)
                        }
                    />

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={() => {

                            setBusca("");

                            setPerfil("Todos");

                            setSituacao("Todos");

                            setDataFiltro("");

                        }}
                    >

                        Limpar filtros

                    </button>

                </div>

                <div className="admin-grade-resumo">

                    <div>

                        <Clock size={24} />

                        <span>Tempo efetivo registrado</span>

                        <strong>
                            {formatarDuracao(
                                tempoTrabalhadoTotal
                            )}
                        </strong>

                    </div>

                    <div>

                        <Coffee size={24} />

                        <span>Tempo total de descanso</span>

                        <strong>
                            {formatarDuracao(
                                tempoDescansoTotal
                            )}
                        </strong>

                    </div>

                    <div>

                        <CalendarDays size={24} />

                        <span>Jornadas encontradas</span>

                        <strong>{registros.length}</strong>

                    </div>

                </div>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Histórico de jornadas</h2>

                        <p>
                            Registros individuais de
                            presença e descanso.
                        </p>

                    </div>

                    <Clock size={24} />

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Clock size={40} />

                        <p>Nenhuma jornada encontrada.</p>

                    </div>

                )}

                <div className="admin-lista-registros">

                    {registros.map((item) => {

                        const chave =
                            `${item.usuarioId}-${item.id}`;

                        return (

                            <article
                                key={chave}
                                className="admin-registro"
                            >

                                <div className="admin-registro-topo">

                                    <div className="admin-pessoa">

                                        <div className="admin-avatar-pessoa">

                                            <Users size={23} />

                                        </div>

                                        <div>

                                            <strong>{item.nome}</strong>

                                            <small>{item.cargo}</small>

                                            <small>{item.codigo}</small>

                                        </div>

                                    </div>

                                    <div>

                                        <small>Entrada</small>

                                        <p>
                                            {formatarDataHora(
                                                item.entrada
                                            )}
                                        </p>

                                    </div>

                                    <div>

                                        <small>Saída</small>

                                        <p>
                                            {item.saida
                                                ? formatarDataHora(
                                                    item.saida
                                                )
                                                : "Em andamento"}
                                        </p>

                                    </div>

                                    <div>

                                        <small>Tempo efetivo</small>

                                        <strong>
                                            {formatarDuracao(
                                                item.tempoTrabalhado
                                            )}
                                        </strong>

                                    </div>

                                    <span
                                        className={
                                            `status-cliente ${
                                                classeSituacao(
                                                    item.estado
                                                )
                                            }`
                                        }
                                    >

                                        {item.estado}

                                    </span>

                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        aria-expanded={
                                            selecionada === chave
                                        }
                                        onClick={() =>
                                            setSelecionada(
                                                selecionada === chave
                                                    ? null
                                                    : chave
                                            )
                                        }
                                    >

                                        Detalhes

                                        {selecionada === chave

                                            ? <ChevronUp size={17} />

                                            : <ChevronDown size={17} />

                                        }

                                    </button>

                                </div>

                                {selecionada === chave && (

                                    <div className="admin-registro-detalhes">

                                        <div className="admin-grade-formulario">

                                            <div>

                                                <small>Armário atribuído</small>

                                                <p>{item.armario}</p>

                                            </div>

                                            <div>

                                                <small>Tempo total</small>

                                                <p>
                                                    {formatarDuracao(
                                                        item.tempoTotal
                                                    )}
                                                </p>

                                            </div>

                                            <div>

                                                <small>Tempo de descanso</small>

                                                <p>
                                                    {formatarDuracao(
                                                        item.tempoDescanso
                                                    )}
                                                </p>

                                            </div>

                                            <div>

                                                <small>Tempo efetivo</small>

                                                <p>
                                                    {formatarDuracao(
                                                        item.tempoTrabalhado
                                                    )}
                                                </p>

                                            </div>

                                        </div>

                                        <h3>

                                            <Coffee size={20} />

                                            Registros de descanso

                                        </h3>

                                        {item.descansos.length === 0 ? (

                                            <p>
                                                Nenhum descanso registrado.
                                            </p>

                                        ) : (

                                            <div className="admin-lista-registros">

                                                {item.descansos.map(
                                                    (descanso, indice) => (

                                                        <article
                                                            key={descanso.id}
                                                            className="admin-card-descanso"
                                                        >

                                                            <h4>
                                                                Descanso {indice + 1}
                                                            </h4>

                                                            <div className="admin-grade-formulario">

                                                                <div>

                                                                    <small>Início</small>

                                                                    <p>
                                                                        {formatarDataHora(
                                                                            descanso.inicio
                                                                        )}
                                                                    </p>

                                                                </div>

                                                                <div>

                                                                    <small>Fim</small>

                                                                    <p>
                                                                        {descanso.fim
                                                                            ? formatarDataHora(
                                                                                descanso.fim
                                                                            )
                                                                            : "Em andamento"}
                                                                    </p>

                                                                </div>

                                                                <div>

                                                                    <small>Duração</small>

                                                                    <p>
                                                                        {formatarDuracao(
                                                                            calcularDuracao(
                                                                                descanso.inicio,
                                                                                descanso.fim ||
                                                                                item.saida ||
                                                                                agora
                                                                            )
                                                                        )}
                                                                    </p>

                                                                </div>

                                                            </div>

                                                            <div className="admin-grade-fotos">

                                                                <div className="admin-foto-evidencia">

                                                                    <strong>

                                                                        <Camera size={18} />

                                                                        Foto de início

                                                                    </strong>

                                                                    {descanso.fotoInicio ? (

                                                                        <img
                                                                            src={descanso.fotoInicio}
                                                                            alt="Registro de início do descanso"
                                                                            loading="lazy"
                                                                        />

                                                                    ) : (

                                                                        <p>
                                                                            Foto não registrada.
                                                                        </p>

                                                                    )}

                                                                </div>

                                                                <div className="admin-foto-evidencia">

                                                                    <strong>

                                                                        <Camera size={18} />

                                                                        Foto de encerramento

                                                                    </strong>

                                                                    {descanso.fotoFim ? (

                                                                        <img
                                                                            src={descanso.fotoFim}
                                                                            alt="Registro de encerramento do descanso"
                                                                            loading="lazy"
                                                                        />

                                                                    ) : (

                                                                        <p>
                                                                            Foto não registrada.
                                                                        </p>

                                                                    )}

                                                                </div>

                                                            </div>

                                                        </article>

                                                    )
                                                )}

                                            </div>

                                        )}

                                    </div>

                                )}

                            </article>

                        );

                    })}

                </div>

            </section>

            <div className="admin-aviso-academico">

                <ShieldCheck size={24} />

                <p>
                    Controle de jornada acadêmico e
                    demonstrativo. Os registros e imagens
                    são armazenados localmente e não
                    constituem um sistema oficial de
                    registro eletrônico de ponto.
                </p>

            </div>

        </div>

    );

}

export default JornadasAdmin;
