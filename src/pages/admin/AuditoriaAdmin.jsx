
import { useState } from "react";

import {
    ShieldCheck,
    History,
    Search,
    Download,
    RefreshCw,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Users,
    Clock,
    ChevronDown,
    ChevronUp,
    FileSearch
} from "lucide-react";

import {
    useAuditoria,
    categoriasAuditoria
} from "../../contexts/AuditoriaContext";

import {
    perfisAcesso,
    formatarDataHoraAcesso
} from "../../utils/acessosUtils";

const filtrosIniciais = {
    busca: "",
    categoria: "",
    perfil: "",
    resultado: "",
    inicio: "",
    fim: ""
};

function prepararCelulaCSV(valor) {

    let texto = String(valor ?? "");

    if (/^\s*[=+\-@]/.test(texto)) {

        texto = "'" + texto;

    }

    return `"${texto.replace(/"/g, '""')}"`;

}

function AuditoriaAdmin() {

    const {

        registros,

        consultarRegistros,

        atualizarAuditoria,

        erroArmazenamento

    } = useAuditoria();

    const [filtros, setFiltros] =
        useState(filtrosIniciais);

    const [registroAberto, setRegistroAberto] =
        useState(null);

    const [mensagem, setMensagem] =
        useState("");

    const periodoInvalido = Boolean(

        filtros.inicio &&
        filtros.fim &&
        filtros.inicio > filtros.fim

    );

    const registrosFiltrados = periodoInvalido
        ? []
        : consultarRegistros(filtros);

    const totalSucesso = registrosFiltrados.filter(
        (registro) => registro.resultado === "Sucesso"
    ).length;

    const totalFalhas = registrosFiltrados.filter(
        (registro) => registro.resultado === "Falha"
    ).length;

    const totalAvisos = registrosFiltrados.filter(
        (registro) => registro.resultado === "Aviso"
    ).length;

    const usuariosMonitorados = new Set(

        registrosFiltrados.map(
            (registro) => registro.usuarioId
        )

    ).size;

    function alterarFiltro(evento) {

        const { name, value } = evento.target;

        setFiltros((anterior) => ({
            ...anterior,
            [name]: value
        }));

        setRegistroAberto(null);

    }

    function limparFiltros() {

        setFiltros({ ...filtrosIniciais });

        setRegistroAberto(null);

    }

    function atualizar() {

        atualizarAuditoria();

        setMensagem(
            "Registros de auditoria atualizados."
        );

    }

    function exportarCSV() {

        if (!registrosFiltrados.length) return;

        const cabecalho = [

            "Data e hora",

            "Usuário",

            "Código",

            "Perfil",

            "Categoria",

            "Ação",

            "Descrição",

            "Resultado",

            "Referência"

        ];

        const linhas = registrosFiltrados.map(
            (registro) => [

                formatarDataHoraAcesso(registro.data),

                registro.usuarioNome,

                registro.usuarioCodigo,

                perfisAcesso[registro.usuarioPerfil] ||
                    registro.usuarioPerfil,

                registro.categoria,

                registro.acao,

                registro.descricao,

                registro.resultado,

                registro.referencia

            ]
        );

        const conteudo = [

            cabecalho,

            ...linhas

        ].map(

            (linha) => linha
                .map(prepararCelulaCSV)
                .join(";")

        ).join("\r\n");

        const arquivo = new Blob(

            ["\uFEFF", conteudo],

            {
                type: "text/csv;charset=utf-8;"
            }

        );

        const url = URL.createObjectURL(arquivo);

        const link = document.createElement("a");

        link.href = url;

        link.download = "YM-Auditoria.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );

        setMensagem(
            "Relatório de auditoria exportado."
        );

    }

    function obterIcone(resultado) {

        if (resultado === "Sucesso") {

            return CheckCircle2;

        }

        if (resultado === "Falha") {

            return XCircle;

        }

        return AlertTriangle;

    }

    return (

        <div className="pagina-admin auditoria-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        CONTROLE DO PROPRIETÁRIO
                    </span>

                    <h1>Auditoria do sistema</h1>

                    <p>
                        Acompanhe as atividades registradas,
                        operações administrativas e eventos
                        dos módulos integrados à auditoria.
                    </p>

                </div>

                <ShieldCheck size={36} />

            </section>

            {mensagem && (

                <div
                    className="mensagem-sucesso"
                    role="status"
                >
                    {mensagem}
                </div>

            )}

            {erroArmazenamento && (

                <div
                    className="mensagem-erro"
                    role="alert"
                >
                    {erroArmazenamento}
                </div>

            )}

            <section className="admin-grade-indicadores">

                <article className="admin-card-indicador">

                    <div className="admin-indicador-icone">
                        <History size={23} />
                    </div>

                    <span>Eventos encontrados</span>

                    <strong>
                        {registrosFiltrados.length}
                    </strong>

                    <small>
                        {registros.length} registros armazenados
                    </small>

                </article>

                <article className="admin-card-indicador">

                    <div className="admin-indicador-icone">
                        <CheckCircle2 size={23} />
                    </div>

                    <span>Operações bem-sucedidas</span>

                    <strong className="valor-positivo">
                        {totalSucesso}
                    </strong>

                </article>

                <article className="admin-card-indicador">

                    <div className="admin-indicador-icone">
                        <AlertTriangle size={23} />
                    </div>

                    <span>Falhas e avisos</span>

                    <strong className="valor-negativo">
                        {totalFalhas + totalAvisos}
                    </strong>

                    <small>
                        {totalFalhas} falhas e {totalAvisos} avisos
                    </small>

                </article>

                <article className="admin-card-indicador">

                    <div className="admin-indicador-icone">
                        <Users size={23} />
                    </div>

                    <span>Usuários identificados</span>

                    <strong>
                        {usuariosMonitorados}
                    </strong>

                </article>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Filtros de auditoria</h2>

                        <p>
                            Consulte os eventos por usuário,
                            categoria, resultado e período.
                        </p>

                    </div>

                    <FileSearch size={25} />

                </div>

                <div className="admin-busca">

                    <Search size={19} />

                    <input
                        name="busca"
                        aria-label="Buscar registros"
                        placeholder="Buscar usuário, código ou operação..."
                        value={filtros.busca}
                        onChange={alterarFiltro}
                    />

                </div>

                <div className="admin-grade-formulario">

                    <div className="campo-formulario">

                        <label htmlFor="auditoria-categoria">
                            Categoria
                        </label>

                        <select
                            id="auditoria-categoria"
                            name="categoria"
                            value={filtros.categoria}
                            onChange={alterarFiltro}
                        >

                            <option value="">
                                Todas as categorias
                            </option>

                            {categoriasAuditoria.map(
                                (categoria) => (

                                    <option
                                        key={categoria}
                                        value={categoria}
                                    >
                                        {categoria}
                                    </option>

                                )
                            )}

                        </select>

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="auditoria-perfil">
                            Perfil de acesso
                        </label>

                        <select
                            id="auditoria-perfil"
                            name="perfil"
                            value={filtros.perfil}
                            onChange={alterarFiltro}
                        >

                            <option value="">
                                Todos os perfis
                            </option>

                            {Object.entries(perfisAcesso).map(
                                ([valor, nome]) => (

                                    <option
                                        key={valor}
                                        value={valor}
                                    >
                                        {nome}
                                    </option>

                                )
                            )}

                        </select>

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="auditoria-resultado">
                            Resultado
                        </label>

                        <select
                            id="auditoria-resultado"
                            name="resultado"
                            value={filtros.resultado}
                            onChange={alterarFiltro}
                        >

                            <option value="">
                                Todos os resultados
                            </option>

                            <option value="Sucesso">
                                Sucesso
                            </option>

                            <option value="Falha">
                                Falha
                            </option>

                            <option value="Aviso">
                                Aviso
                            </option>

                        </select>

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="auditoria-inicio">
                            Data inicial
                        </label>

                        <input
                            id="auditoria-inicio"
                            type="date"
                            name="inicio"
                            value={filtros.inicio}
                            onChange={alterarFiltro}
                        />

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="auditoria-fim">
                            Data final
                        </label>

                        <input
                            id="auditoria-fim"
                            type="date"
                            name="fim"
                            value={filtros.fim}
                            onChange={alterarFiltro}
                        />

                    </div>

                </div>

                {periodoInvalido && (

                    <div className="mensagem-erro">

                        A data inicial não pode ser
                        posterior à data final.

                    </div>

                )}

                <div className="admin-acoes">

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={limparFiltros}
                    >
                        Limpar filtros
                    </button>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={atualizar}
                    >

                        <RefreshCw size={17} />

                        Atualizar

                    </button>

                    <button
                        type="button"
                        className="botao-primario"
                        onClick={exportarCSV}
                        disabled={!registrosFiltrados.length}
                    >

                        <Download size={17} />

                        Exportar relatório

                    </button>

                </div>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Histórico de atividades</h2>

                        <p>
                            {registrosFiltrados.length}
                            {" "}eventos encontrados.
                        </p>

                    </div>

                    <History size={24} />

                </div>

                {!registrosFiltrados.length ? (

                    <div className="admin-estado-vazio">

                        <FileSearch size={45} />

                        <h3>Nenhum registro encontrado</h3>

                        <p>
                            Os eventos serão apresentados
                            conforme as operações forem
                            registradas pelo sistema.
                        </p>

                    </div>

                ) : (

                    <div className="admin-lista-registros">

                        {registrosFiltrados.map((registro) => {

                            const Icone = obterIcone(
                                registro.resultado
                            );

                            const aberto =
                                registroAberto === registro.id;

                            return (

                                <article
                                    className="admin-registro"
                                    key={registro.id}
                                >

                                    <div className="admin-registro-topo">

                                        <div className="admin-pessoa">

                                            <div className="admin-avatar-pessoa">

                                                <Icone size={23} />

                                            </div>

                                            <div>

                                                <strong>
                                                    {registro.acao}
                                                </strong>

                                                <small>
                                                    {registro.usuarioNome}
                                                    {" · "}
                                                    {registro.categoria}
                                                </small>

                                                <small>
                                                    {formatarDataHoraAcesso(
                                                        registro.data
                                                    )}
                                                </small>

                                            </div>

                                        </div>

                                        <span
                                            className={
                                                "auditoria-status " +
                                                registro.resultado.toLowerCase()
                                            }
                                        >
                                            {registro.resultado}
                                        </span>

                                        <button
                                            type="button"
                                            className="botao-secundario"
                                            aria-expanded={aberto}
                                            onClick={() =>
                                                setRegistroAberto(
                                                    aberto
                                                        ? null
                                                        : registro.id
                                                )
                                            }
                                        >

                                            {aberto
                                                ? "Ocultar detalhes"
                                                : "Ver detalhes"}

                                            {aberto
                                                ? <ChevronUp size={16} />
                                                : <ChevronDown size={16} />}

                                        </button>

                                    </div>

                                    {aberto && (

                                        <div className="admin-registro-detalhes">

                                            <div className="admin-grade-resumo">

                                                <div>

                                                    <span>Responsável</span>

                                                    <strong>
                                                        {registro.usuarioNome}
                                                    </strong>

                                                </div>

                                                <div>

                                                    <span>Código individual</span>

                                                    <strong>
                                                        {registro.usuarioCodigo ||
                                                            "Não atribuído"}
                                                    </strong>

                                                </div>

                                                <div>

                                                    <span>Perfil</span>

                                                    <strong>
                                                        {perfisAcesso[
                                                            registro.usuarioPerfil
                                                        ] || registro.usuarioPerfil}
                                                    </strong>

                                                </div>

                                                <div>

                                                    <Clock size={18} />

                                                    <span>Data e hora</span>

                                                    <strong>
                                                        {formatarDataHoraAcesso(
                                                            registro.data
                                                        )}
                                                    </strong>

                                                </div>

                                            </div>

                                            <h3>Descrição da operação</h3>

                                            <p>
                                                {registro.descricao}
                                            </p>

                                            {registro.referencia && (

                                                <p>

                                                    <strong>
                                                        Referência:
                                                    </strong>

                                                    {" "}
                                                    {registro.referencia}

                                                </p>

                                            )}

                                            <small>
                                                Identificador: {registro.id}
                                            </small>

                                        </div>

                                    )}

                                </article>

                            );

                        })}

                    </div>

                )}

            </section>

            <div className="admin-aviso-academico">

                <ShieldCheck size={24} />

                <p>

                    <strong>
                        Auditoria demonstrativa.
                    </strong>

                    {" "}

                    Os registros são armazenados localmente
                    no navegador, com limite de 2.000 eventos.
                    Este recurso não substitui uma auditoria
                    profissional ou um sistema de segurança
                    com armazenamento centralizado.

                </p>

            </div>

        </div>

    );

}

export default AuditoriaAdmin;
