
import { useState } from "react";

import {
    ShieldCheck,
    Crown,
    Users,
    Scissors,
    Briefcase,
    UserPlus,
    Search,
    KeyRound,
    Copy,
    RefreshCw,
    Eye,
    EyeOff,
    UserCheck,
    UserX,
    LockKeyhole
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

import {
    perfisAcesso,
    cargosBarbeiros,
    cargosFuncionarios,
    gerarSenhaTemporaria,
    obterIniciais,
    validarColaborador,
    validarSenha,
    formatarDataHoraAcesso
} from "../../utils/acessosUtils";

const formularioInicial = {
    nome: "",
    email: "",
    telefone: "",
    perfil: "funcionario",
    cargo: "Recepcionista",
    senha: ""
};

function GestaoAcessosAdmin() {

    const {
        usuario,
        listarUsuarios,
        cadastrarColaborador,
        alterarStatusUsuario,
        redefinirSenhaUsuario
    } = useAuth();

    const [formulario, setFormulario] =
        useState(formularioInicial);

    const [mostrarFormulario, setMostrarFormulario] =
        useState(false);

    const [mostrarSenha, setMostrarSenha] =
        useState(false);

    const [busca, setBusca] = useState("");

    const [filtroPerfil, setFiltroPerfil] =
        useState("");

    const [filtroStatus, setFiltroStatus] =
        useState("");

    const [mensagem, setMensagem] =
        useState(null);

    const [erros, setErros] =
        useState({});

    const [credenciais, setCredenciais] =
        useState(null);

    const [contaSelecionada, setContaSelecionada] =
        useState(null);

    const [novaSenha, setNovaSenha] =
        useState("");

    const usuarios = listarUsuarios();

    const administradores = usuarios.filter(
        (item) => item.perfil === "admin"
    );

    const barbeiros = usuarios.filter(
        (item) => item.perfil === "barbeiro"
    );

    const funcionarios = usuarios.filter(
        (item) => item.perfil === "funcionario"
    );

    const clientes = usuarios.filter(
        (item) => item.perfil === "cliente"
    );

    const cargos = formulario.perfil === "barbeiro"
        ? cargosBarbeiros
        : cargosFuncionarios;

    const usuariosFiltrados = usuarios.filter(
        (item) => {

            const texto = [
                item.nome,
                item.email,
                item.codigo,
                item.cargo
            ].join(" ").toLowerCase();

            return (

                texto.includes(
                    busca.trim().toLowerCase()
                ) &&

                (!filtroPerfil ||
                    item.perfil === filtroPerfil) &&

                (!filtroStatus ||
                    String(item.ativo) === filtroStatus)

            );

        }
    );

    function alterarCampo(evento) {

        const { name, value } = evento.target;

        setFormulario((anterior) => {

            if (name === "perfil") {

                return {
                    ...anterior,
                    perfil: value,
                    cargo: value === "barbeiro"
                        ? cargosBarbeiros[0]
                        : cargosFuncionarios[0]
                };

            }

            return {
                ...anterior,
                [name]: value
            };

        });

        setErros({});

    }

    function cadastrar(evento) {

        evento.preventDefault();

        setMensagem(null);

        const validacao = validarColaborador(
            formulario,
            usuarios
        );

        if (!validacao.valido) {

            setErros(validacao.erros);

            return;

        }

        const resultado =
            cadastrarColaborador(formulario);

        setMensagem(resultado);

        if (resultado.sucesso) {

            setCredenciais({

                nome: resultado.usuario.nome,

                codigo: resultado.usuario.codigo,

                email: resultado.usuario.email,

                senha: formulario.senha

            });

            setFormulario({
                ...formularioInicial
            });

            setMostrarFormulario(false);

            setMostrarSenha(false);

            setErros({});

        }

    }

    function alterarStatus(conta) {

        if (
            conta.id === usuario.id ||
            conta.perfil === "admin"
        ) return;

        const novoStatus = !conta.ativo;

        const acao = novoStatus
            ? "ativar"
            : "desativar";

        if (!window.confirm(
            `Deseja ${acao} o acesso de ${conta.nome}?`
        )) return;

        const resultado = alterarStatusUsuario(
            conta.id,
            novoStatus
        );

        setMensagem(resultado);

    }

    function abrirRedefinicao(conta) {

        setContaSelecionada(conta);

        setNovaSenha("");

        setMensagem(null);

        setCredenciais(null);

    }

    function redefinirSenha(evento) {

        evento.preventDefault();

        if (!contaSelecionada) return;

        if (!validarSenha(novaSenha)) {

            setMensagem({

                sucesso: false,

                mensagem:
                    "A senha deve conter pelo menos " +
                    "8 caracteres, letras maiúsculas, " +
                    "minúsculas, números e símbolos."

            });

            return;

        }

        if (!window.confirm(
            `Redefinir a senha de ${contaSelecionada.nome}?`
        )) return;

        const resultado = redefinirSenhaUsuario(
            contaSelecionada.id,
            novaSenha
        );

        setMensagem(resultado);

        if (resultado.sucesso) {

            setCredenciais({

                nome: contaSelecionada.nome,

                codigo: contaSelecionada.codigo,

                email: contaSelecionada.email,

                senha: novaSenha

            });

            setContaSelecionada(null);

            setNovaSenha("");

        }

    }

    async function copiarCredenciais() {

        if (!credenciais) return;

        const texto = [

            "YM Barber Concept",

            `Nome: ${credenciais.nome}`,

            `Código: ${credenciais.codigo || "Não atribuído"}`,

            `E-mail: ${credenciais.email}`,

            `Senha: ${credenciais.senha}`

        ].join("\n");

        try {

            await navigator.clipboard.writeText(texto);

            setMensagem({

                sucesso: true,

                mensagem:
                    "Credenciais copiadas com sucesso."

            });

        } catch {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Não foi possível copiar automaticamente."

            });

        }

    }

    function obterIcone(perfil) {

        if (perfil === "admin") return Crown;

        if (perfil === "barbeiro") return Scissors;

        if (perfil === "funcionario") return Briefcase;

        return Users;

    }

    return (

        <div className="pagina-admin gestao-acessos-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        CONTROLE EXCLUSIVO DO PROPRIETÁRIO
                    </span>

                    <h1>Gestão de acessos</h1>

                    <p>
                        Gerencie os usuários, colaboradores
                        e permissões de acesso da empresa.
                    </p>

                </div>

                <ShieldCheck size={36} />

            </section>

            {mensagem && (

                <div
                    role="status"
                    className={
                        mensagem.sucesso
                            ? "mensagem-sucesso"
                            : "mensagem-erro"
                    }
                >
                    {mensagem.mensagem}
                </div>

            )}

            <section className="admin-grade-indicadores">

                {[
                    {
                        nome: "Administradores",
                        total: administradores.length,
                        icone: Crown
                    },
                    {
                        nome: "Barbeiros",
                        total: barbeiros.length,
                        icone: Scissors
                    },
                    {
                        nome: "Funcionários",
                        total: funcionarios.length,
                        icone: Briefcase
                    },
                    {
                        nome: "Clientes",
                        total: clientes.length,
                        icone: Users
                    }
                ].map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            className="admin-card-indicador"
                            key={item.nome}
                        >

                            <div className="admin-indicador-icone">
                                <Icone size={24} />
                            </div>

                            <span>{item.nome}</span>

                            <strong>{item.total}</strong>

                        </article>

                    );

                })}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Cadastro de colaboradores</h2>

                        <p>
                            Crie contas individuais para
                            novos profissionais da empresa.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="botao-primario"
                        onClick={() =>
                            setMostrarFormulario(
                                !mostrarFormulario
                            )
                        }
                    >

                        <UserPlus size={18} />

                        {mostrarFormulario
                            ? "Fechar cadastro"
                            : "Novo colaborador"}

                    </button>

                </div>

                {mostrarFormulario && (

                    <form
                        className="admin-formulario"
                        onSubmit={cadastrar}
                    >

                        <div className="admin-grade-formulario">

                            <div className="campo-formulario">

                                <label htmlFor="acesso-nome">
                                    Nome completo
                                </label>

                                <input
                                    id="acesso-nome"
                                    name="nome"
                                    value={formulario.nome}
                                    onChange={alterarCampo}
                                    required
                                />

                                {erros.nome && (
                                    <small className="erro-campo">
                                        {erros.nome}
                                    </small>
                                )}

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="acesso-email">
                                    E-mail
                                </label>

                                <input
                                    id="acesso-email"
                                    type="email"
                                    name="email"
                                    value={formulario.email}
                                    onChange={alterarCampo}
                                    required
                                />

                                {erros.email && (
                                    <small className="erro-campo">
                                        {erros.email}
                                    </small>
                                )}

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="acesso-telefone">
                                    Telefone
                                </label>

                                <input
                                    id="acesso-telefone"
                                    type="tel"
                                    name="telefone"
                                    value={formulario.telefone}
                                    onChange={alterarCampo}
                                />

                                {erros.telefone && (
                                    <small className="erro-campo">
                                        {erros.telefone}
                                    </small>
                                )}

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="acesso-perfil">
                                    Perfil de acesso
                                </label>

                                <select
                                    id="acesso-perfil"
                                    name="perfil"
                                    value={formulario.perfil}
                                    onChange={alterarCampo}
                                >

                                    <option value="funcionario">
                                        Funcionário
                                    </option>

                                    <option value="barbeiro">
                                        Barbeiro
                                    </option>

                                </select>

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="acesso-cargo">
                                    Cargo
                                </label>

                                <select
                                    id="acesso-cargo"
                                    name="cargo"
                                    value={formulario.cargo}
                                    onChange={alterarCampo}
                                >

                                    {cargos.map((cargo) => (

                                        <option
                                            key={cargo}
                                            value={cargo}
                                        >
                                            {cargo}
                                        </option>

                                    ))}

                                </select>

                                {erros.cargo && (
                                    <small className="erro-campo">
                                        {erros.cargo}
                                    </small>
                                )}

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="acesso-senha">
                                    Senha inicial
                                </label>

                                <div className="proprietario-campo-senha">

                                    <input
                                        id="acesso-senha"
                                        name="senha"
                                        type={
                                            mostrarSenha
                                                ? "text"
                                                : "password"
                                        }
                                        value={formulario.senha}
                                        onChange={alterarCampo}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        aria-label={
                                            mostrarSenha
                                                ? "Ocultar senha"
                                                : "Mostrar senha"
                                        }
                                        onClick={() =>
                                            setMostrarSenha(
                                                !mostrarSenha
                                            )
                                        }
                                    >

                                        {mostrarSenha
                                            ? <EyeOff size={18} />
                                            : <Eye size={18} />}

                                    </button>

                                </div>

                                {erros.senha && (
                                    <small className="erro-campo">
                                        {erros.senha}
                                    </small>
                                )}

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    onClick={() =>
                                        setFormulario(
                                            (anterior) => ({
                                                ...anterior,
                                                senha:
                                                    gerarSenhaTemporaria()
                                            })
                                        )
                                    }
                                >

                                    <RefreshCw size={16} />

                                    Gerar senha temporária

                                </button>

                            </div>

                        </div>

                        <div className="admin-aviso-academico">

                            <KeyRound size={22} />

                            <p>
                                O código individual será
                                gerado automaticamente
                                após o cadastro.
                            </p>

                        </div>

                        <button
                            type="submit"
                            className="botao-primario"
                        >

                            <UserPlus size={19} />

                            Cadastrar colaborador

                        </button>

                    </form>

                )}

            </section>

            {credenciais && (

                <section className="admin-card proprietario-credenciais">

                    <div className="admin-card-cabecalho">

                        <h2>Credenciais de acesso</h2>

                        <KeyRound size={25} />

                    </div>

                    <p>
                        Guarde estas credenciais de demonstração
                        antes de fechar esta seção.
                    </p>

                    <div className="admin-grade-resumo">

                        <div>
                            <span>Colaborador</span>
                            <strong>{credenciais.nome}</strong>
                        </div>

                        <div>
                            <span>Código individual</span>
                            <strong>
                                {credenciais.codigo || "Não atribuído"}
                            </strong>
                        </div>

                        <div>
                            <span>E-mail</span>
                            <strong>{credenciais.email}</strong>
                        </div>

                        <div>
                            <span>Senha inicial</span>
                            <strong>{credenciais.senha}</strong>
                        </div>

                    </div>

                    <div className="admin-acoes">

                        <button
                            type="button"
                            className="botao-primario"
                            onClick={copiarCredenciais}
                        >

                            <Copy size={17} />

                            Copiar credenciais

                        </button>

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={() =>
                                setCredenciais(null)
                            }
                        >
                            Fechar
                        </button>

                    </div>

                </section>

            )}

            {contaSelecionada && (

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <h2>Redefinir senha</h2>

                        <LockKeyhole size={25} />

                    </div>

                    <p>
                        Conta selecionada:{" "}
                        <strong>
                            {contaSelecionada.nome}
                        </strong>
                    </p>

                    <form
                        className="admin-formulario"
                        onSubmit={redefinirSenha}
                    >

                        <div className="campo-formulario">

                            <label htmlFor="nova-senha-colaborador">
                                Nova senha
                            </label>

                            <input
                                id="nova-senha-colaborador"
                                type="password"
                                value={novaSenha}
                                autoComplete="new-password"
                                onChange={(evento) =>
                                    setNovaSenha(evento.target.value)
                                }
                                required
                            />

                        </div>

                        <div className="admin-acoes">

                            <button
                                type="button"
                                className="botao-secundario"
                                onClick={() =>
                                    setNovaSenha(
                                        gerarSenhaTemporaria()
                                    )
                                }
                            >
                                Gerar senha
                            </button>

                            <button
                                type="submit"
                                className="botao-primario"
                            >
                                Confirmar redefinição
                            </button>

                            <button
                                type="button"
                                className="botao-secundario"
                                onClick={() => {
                                    setContaSelecionada(null);
                                    setNovaSenha("");
                                }}
                            >
                                Cancelar
                            </button>

                        </div>

                    </form>

                </section>

            )}

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Usuários cadastrados</h2>

                        <p>
                            {usuariosFiltrados.length}
                            {" "}usuários encontrados.
                        </p>

                    </div>

                    <Users size={25} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={18} />

                        <input
                            aria-label="Buscar usuários"
                            placeholder="Nome, e-mail ou código..."
                            value={busca}
                            onChange={(evento) =>
                                setBusca(evento.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filtrar perfil"
                        value={filtroPerfil}
                        onChange={(evento) =>
                            setFiltroPerfil(evento.target.value)
                        }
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

                    <select
                        aria-label="Filtrar situação"
                        value={filtroStatus}
                        onChange={(evento) =>
                            setFiltroStatus(evento.target.value)
                        }
                    >

                        <option value="">
                            Todas as situações
                        </option>

                        <option value="true">
                            Ativos
                        </option>

                        <option value="false">
                            Inativos
                        </option>

                    </select>

                </div>

                {!usuariosFiltrados.length && (

                    <div className="admin-estado-vazio">

                        <Users size={42} />

                        <p>Nenhum usuário encontrado.</p>

                    </div>

                )}

                <div className="admin-lista-registros">

                    {usuariosFiltrados.map((conta) => {

                        const Icone = obterIcone(
                            conta.perfil
                        );

                        const protegida =
                            conta.perfil === "admin" ||
                            conta.id === usuario.id;

                        return (

                            <article
                                className="admin-registro"
                                key={conta.id}
                            >

                                <div className="admin-registro-topo">

                                    <div className="admin-pessoa">

                                        <div className="admin-avatar-pessoa">

                                            {obterIniciais(conta.nome)}

                                        </div>

                                        <div>

                                            <strong>{conta.nome}</strong>

                                            <small>{conta.email}</small>

                                            <small>

                                                <Icone size={13} />

                                                {" "}

                                                {conta.cargo ||
                                                    perfisAcesso[conta.perfil]}

                                                {" · "}

                                                {conta.codigo ||
                                                    "Sem código"}

                                            </small>

                                        </div>

                                    </div>

                                    <span
                                        className={
                                            "admin-status " +
                                            (conta.ativo
                                                ? "ativo"
                                                : "inativo")
                                        }
                                    >
                                        {conta.ativo
                                            ? "Ativo"
                                            : "Inativo"}
                                    </span>

                                </div>

                                <div className="proprietario-conta-acoes">

                                    <small>
                                        Cadastro:{" "}
                                        {formatarDataHoraAcesso(
                                            conta.dataCadastro
                                        )}
                                    </small>

                                    {protegida ? (

                                        <span className="proprietario-protegido">

                                            <ShieldCheck size={17} />

                                            Conta protegida

                                        </span>

                                    ) : (

                                        <div className="admin-acoes">

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    abrirRedefinicao(conta)
                                                }
                                            >

                                                <KeyRound size={16} />

                                                Redefinir senha

                                            </button>

                                            <button
                                                type="button"
                                                className={
                                                    conta.ativo
                                                        ? "proprietario-botao-perigo"
                                                        : "botao-secundario"
                                                }
                                                onClick={() =>
                                                    alterarStatus(conta)
                                                }
                                            >

                                                {conta.ativo
                                                    ? <UserX size={16} />
                                                    : <UserCheck size={16} />}

                                                {conta.ativo
                                                    ? "Desativar acesso"
                                                    : "Ativar acesso"}

                                            </button>

                                        </div>

                                    )}

                                </div>

                            </article>

                        );

                    })}

                </div>

            </section>

            <div className="admin-aviso-academico">

                <ShieldCheck size={24} />

                <p>
                    Gestão de acessos demonstrativa.
                    As contas são armazenadas localmente.
                    Utilize somente informações fictícias.
                </p>

            </div>

        </div>

    );

}

export default GestaoAcessosAdmin;
