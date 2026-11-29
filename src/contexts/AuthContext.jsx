
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import usuariosIniciais from "../data/usuarios";

import {
    normalizarEmail,
    validarEmail,
    validarTelefone,
    validarSenha,
    validarColaborador,
    gerarCodigoIndividual,
    removerDadosSensiveis
} from "../utils/acessosUtils";

import {
    registrarEventoAuditoria
} from "../utils/auditoriaUtils";

const AuthContext = createContext(null);

const CHAVE_USUARIOS = "ym_usuarios";

const CHAVE_SESSAO = "ym_sessao";

/* ========================================
   ARMAZENAMENTO LOCAL
======================================== */

function carregarDados(chave, valorPadrao) {

    try {

        const dados = localStorage.getItem(chave);

        return dados
            ? JSON.parse(dados)
            : valorPadrao;

    } catch {

        return valorPadrao;

    }

}

function carregarUsuarios() {

    const dados = carregarDados(
        CHAVE_USUARIOS,
        usuariosIniciais
    );

    return Array.isArray(dados)
        ? dados
        : usuariosIniciais;

}

function carregarSessao() {

    const sessao = carregarDados(
        CHAVE_SESSAO,
        null
    );

    if (!sessao?.id) return null;

    const conta = carregarUsuarios().find(
        (item) =>
            item.id === sessao.id &&
            item.ativo
    );

    if (!conta) return null;

    if (
        (conta.senhaAtualizadaEm || "") !==
        (sessao.senhaAtualizadaEm || "")
    ) {

        return null;

    }

    return removerDadosSensiveis(conta);

}

function sucesso(mensagem, dados = {}) {

    return {
        sucesso: true,
        mensagem,
        ...dados
    };

}

function falha(mensagem, dados = {}) {

    return {
        sucesso: false,
        mensagem,
        ...dados
    };

}

/* ========================================
   CONTEXTO DE AUTENTICAÇÃO
======================================== */

export function AuthProvider({ children }) {

    const [usuarios, setUsuarios] = useState(
        carregarUsuarios
    );

    const [usuario, setUsuario] = useState(
        carregarSessao
    );

    /* INICIALIZAÇÃO DOS USUÁRIOS DE DEMONSTRAÇÃO */
    useEffect(() => {
        try {
            if (localStorage.getItem(CHAVE_USUARIOS) === null) {
                localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(usuariosIniciais));
            }
        } catch {
            // Mantém os dados iniciais disponíveis em memória.
        }
    }, []);

    /* SINCRONIZAÇÃO DA SESSÃO */

    useEffect(() => {

        function sincronizar(evento) {

            if (
                evento.key === CHAVE_USUARIOS ||
                evento.key === CHAVE_SESSAO ||
                evento.key === null
            ) {

                setUsuarios(carregarUsuarios());

                setUsuario(carregarSessao());

            }

        }

        window.addEventListener(
            "storage",
            sincronizar
        );

        return () => {

            window.removeEventListener(
                "storage",
                sincronizar
            );

        };

    }, []);

    function salvarUsuarios(novosUsuarios) {

        try {

            localStorage.setItem(
                CHAVE_USUARIOS,
                JSON.stringify(novosUsuarios)
            );

            setUsuarios(novosUsuarios);

            return true;

        } catch {

            return false;

        }

    }

    function salvarSessao(conta) {

        try {

            if (conta) {

                const dados =
                    removerDadosSensiveis(conta);

                localStorage.setItem(
                    CHAVE_SESSAO,
                    JSON.stringify(dados)
                );

                setUsuario(dados);

            } else {

                localStorage.removeItem(
                    CHAVE_SESSAO
                );

                setUsuario(null);

            }

            return true;

        } catch {

            return false;

        }

    }

    function obterUsuarioAtual() {

        if (!usuario?.id) return null;

        const conta = carregarUsuarios().find(
            (item) =>
                item.id === usuario.id &&
                item.ativo
        );

        if (!conta) return null;

        if (
            (conta.senhaAtualizadaEm || "") !==
            (usuario.senhaAtualizadaEm || "")
        ) {

            return null;

        }

        return conta;

    }

    function possuiAcessoAdmin() {

        return obterUsuarioAtual()?.perfil === "admin";

    }

    function registrarAuditoria(
        responsavel,
        categoria,
        acao,
        descricao,
        resultado = "Sucesso",
        referencia = ""
    ) {

        if (!responsavel) return;

        registrarEventoAuditoria({

            usuario:
                removerDadosSensiveis(responsavel),

            categoria,

            acao,

            descricao,

            resultado,

            referencia

        });

    }

    /* ========================================
       LOGIN
    ======================================== */

    function login(identificador, senha) {

        const identificadorNormalizado =
            String(identificador || "")
                .trim()
                .toLowerCase();

        const conta = carregarUsuarios().find(
            (item) =>

                normalizarEmail(item.email) ===
                    identificadorNormalizado ||

                item.codigo?.toLowerCase() ===
                    identificadorNormalizado

        );

        if (!conta || conta.senha !== senha) {

            return falha(
                "E-mail, código ou senha incorretos."
            );

        }

        if (!conta.ativo) {

            registrarAuditoria(
                conta,
                "Autenticação",
                "Acesso bloqueado",
                "Tentativa de acesso com conta desativada.",
                "Falha",
                conta.id
            );

            return falha(
                "Esta conta está desativada."
            );

        }

        const usuarioAutenticado =
            removerDadosSensiveis(conta);

        if (!salvarSessao(usuarioAutenticado)) {

            return falha(
                "Não foi possível iniciar a sessão."
            );

        }

        registrarAuditoria(
            conta,
            "Autenticação",
            "Login realizado",
            "Usuário iniciou uma sessão no sistema.",
            "Sucesso",
            conta.id
        );

        return sucesso(
            "Login realizado com sucesso!",
            {
                usuario: usuarioAutenticado
            }
        );

    }

    /* ========================================
       CADASTRO DE CLIENTES
    ======================================== */

    function cadastrarCliente(dados) {

        const lista = carregarUsuarios();

        const nome =
            String(dados.nome || "").trim();

        const email =
            normalizarEmail(dados.email);

        const telefone =
            String(dados.telefone || "").trim();

        const senha =
            String(dados.senha || "");

        if (nome.length < 3) {

            return falha(
                "Informe um nome válido."
            );

        }

        if (!validarEmail(email)) {

            return falha(
                "Informe um e-mail válido."
            );

        }

        if (!validarTelefone(telefone)) {

            return falha(
                "Informe um telefone válido com DDD."
            );

        }

        if (senha.length < 8) {

            return falha(
                "A senha deve possuir pelo menos 8 caracteres."
            );

        }

        if (lista.some(
            (item) =>
                normalizarEmail(item.email) === email
        )) {

            return falha(
                "Este e-mail já está cadastrado."
            );

        }

        const novoCliente = {

            id: `CLI-${crypto.randomUUID()}`,

            nome,

            email,

            telefone,

            senha,

            perfil: "cliente",

            ativo: true,

            dataCadastro:
                new Date().toISOString()

        };

        if (!salvarUsuarios([
            ...lista,
            novoCliente
        ])) {

            return falha(
                "Não foi possível salvar o cadastro."
            );

        }

        registrarAuditoria(
            novoCliente,
            "Autenticação",
            "Cadastro de cliente",
            "Nova conta de cliente cadastrada.",
            "Sucesso",
            novoCliente.id
        );

        return sucesso(
            "Cadastro realizado com sucesso!"
        );

    }

    /* ========================================
       LISTAGEM ADMINISTRATIVA
    ======================================== */

    function listarUsuarios() {

        if (!possuiAcessoAdmin()) {

            return [];

        }

        return usuarios.map(
            removerDadosSensiveis
        );

    }

    /* ========================================
       CADASTRO DE COLABORADORES
    ======================================== */

    function cadastrarColaborador(dados) {

        if (!possuiAcessoAdmin()) {

            return falha(
                "Acesso não autorizado."
            );

        }

        const lista = carregarUsuarios();

        const validacao = validarColaborador(
            dados,
            lista
        );

        if (!validacao.valido) {

            return falha(
                Object.values(validacao.erros)[0],
                {
                    erros: validacao.erros
                }
            );

        }

        const perfil = dados.perfil;

        const codigo = gerarCodigoIndividual(
            perfil,
            lista
        );

        const prefixo =
            perfil === "barbeiro"
                ? "BAR"
                : "FUN";

        const novoColaborador = {

            id:
                `${prefixo}-${crypto.randomUUID()}`,

            nome:
                String(dados.nome).trim(),

            email:
                normalizarEmail(dados.email),

            telefone:
                String(dados.telefone || "").trim(),

            senha:
                dados.senha,

            perfil,

            cargo:
                String(dados.cargo).trim(),

            codigo,

            ativo: true,

            dataCadastro:
                new Date().toISOString(),

            cadastradoPor:
                usuario.id

        };

        /* IDENTIFICADOR PROFISSIONAL */

        if (perfil === "barbeiro") {

            const identificadores = lista

                .filter(
                    (item) =>
                        item.perfil === "barbeiro"
                )

                .map(
                    (item) =>
                        Number(item.barbeiroId) || 0
                );

            novoColaborador.barbeiroId =
                Math.max(
                    4,
                    ...identificadores
                ) + 1;

        }

        /* ATRIBUIÇÃO DE ARMÁRIO INDIVIDUAL */

        const armariosReservados = new Set([

            "YM-L01",
            "YM-L02",
            "YM-L03",
            "YM-L04",
            "YM-L05",
            "YM-L06",

            ...lista
                .map((item) => item.armario)
                .filter(Boolean)

        ]);

        let numeroArmario = 7;

        let armario;

        do {

            armario =
                `YM-L${String(numeroArmario).padStart(2, "0")}`;

            numeroArmario++;

        } while (
            armariosReservados.has(armario)
        );

        novoColaborador.armario = armario;

        if (!salvarUsuarios([
            ...lista,
            novoColaborador
        ])) {

            return falha(
                "Não foi possível cadastrar o colaborador."
            );

        }

        registrarAuditoria(
            usuario,
            "Gestão de acessos",
            "Cadastro de colaborador",
            `${novoColaborador.nome} foi cadastrado ` +
            `com o código ${codigo} e cargo ` +
            `${novoColaborador.cargo}.`,
            "Sucesso",
            novoColaborador.id
        );

        return sucesso(
            "Colaborador cadastrado com sucesso!",
            {
                usuario:
                    removerDadosSensiveis(
                        novoColaborador
                    )
            }
        );

    }

    /* ========================================
       ATIVAR E DESATIVAR CONTAS
    ======================================== */

    function alterarStatusUsuario(
        usuarioId,
        novoStatus
    ) {

        if (!possuiAcessoAdmin()) {

            return falha(
                "Acesso não autorizado."
            );

        }

        if (typeof novoStatus !== "boolean") {

            return falha(
                "Situação de acesso inválida."
            );

        }

        const lista = carregarUsuarios();

        const conta = lista.find(
            (item) => item.id === usuarioId
        );

        if (!conta) {

            return falha(
                "Usuário não encontrado."
            );

        }

        if (
            conta.id === usuario.id ||
            conta.perfil === "admin"
        ) {

            registrarAuditoria(
                usuario,
                "Gestão de acessos",
                "Alteração de acesso bloqueada",
                "A conta administrativa está protegida.",
                "Falha",
                conta.id
            );

            return falha(
                "A conta administrativa está protegida."
            );

        }

        if (conta.ativo === novoStatus) {

            return falha(
                "A conta já possui esta situação."
            );

        }

        const atualizados = lista.map(
            (item) =>

                item.id === usuarioId

                    ? {

                        ...item,

                        ativo: novoStatus,

                        atualizadoEm:
                            new Date().toISOString(),

                        statusAlteradoPor:
                            usuario.id

                    }

                    : item

        );

        if (!salvarUsuarios(atualizados)) {

            return falha(
                "Não foi possível atualizar a conta."
            );

        }

        registrarAuditoria(
            usuario,
            "Gestão de acessos",
            novoStatus
                ? "Conta ativada"
                : "Conta desativada",
            `O acesso de ${conta.nome} foi ` +
            `${novoStatus ? "ativado" : "desativado"}.`,
            "Sucesso",
            conta.id
        );

        return sucesso(

            novoStatus

                ? "Conta ativada com sucesso!"

                : "Conta desativada com sucesso!"

        );

    }

    /* ========================================
       REDEFINIR SENHA DE USUÁRIOS
    ======================================== */

    function redefinirSenhaUsuario(
        usuarioId,
        novaSenha
    ) {

        if (!possuiAcessoAdmin()) {

            return falha(
                "Acesso não autorizado."
            );

        }

        const lista = carregarUsuarios();

        const conta = lista.find(
            (item) => item.id === usuarioId
        );

        if (!conta) {

            return falha(
                "Usuário não encontrado."
            );

        }

        if (
            conta.id === usuario.id ||
            conta.perfil === "admin"
        ) {

            return falha(
                "Altere sua senha na área Meu perfil."
            );

        }

        if (!validarSenha(novaSenha)) {

            return falha(
                "A senha deve conter pelo menos 8 caracteres, " +
                "letras maiúsculas, minúsculas, números e símbolos."
            );

        }

        if (conta.senha === novaSenha) {

            return falha(
                "A nova senha deve ser diferente da anterior."
            );

        }

        const atualizados = lista.map(
            (item) =>

                item.id === usuarioId

                    ? {

                        ...item,

                        senha: novaSenha,

                        senhaAtualizadaEm:
                            new Date().toISOString(),

                        senhaRedefinidaPor:
                            usuario.id

                    }

                    : item

        );

        if (!salvarUsuarios(atualizados)) {

            return falha(
                "Não foi possível redefinir a senha."
            );

        }

        registrarAuditoria(
            usuario,
            "Gestão de acessos",
            "Senha redefinida",
            `A senha de ${conta.nome} foi redefinida ` +
            "pelo administrador.",
            "Sucesso",
            conta.id
        );

        return sucesso(
            "Senha redefinida com sucesso!"
        );

    }

    /* ========================================
       ATUALIZAÇÃO DO PERFIL DO CLIENTE
    ======================================== */

    function atualizarPerfil(dados) {

        const conta = obterUsuarioAtual();

        if (!conta || conta.perfil !== "cliente") {

            return falha(
                "Acesso não autorizado."
            );

        }

        const lista = carregarUsuarios();

        const nome =
            String(dados.nome || "").trim();

        const email =
            normalizarEmail(dados.email);

        const telefone =
            String(dados.telefone || "").trim();

        if (nome.length < 3) {

            return falha(
                "Informe um nome válido."
            );

        }

        if (!validarEmail(email)) {

            return falha(
                "Informe um e-mail válido."
            );

        }

        if (!validarTelefone(telefone)) {

            return falha(
                "Informe um telefone válido com DDD."
            );

        }

        const emailDuplicado = lista.some(
            (item) =>

                item.id !== conta.id &&

                normalizarEmail(item.email) === email

        );

        if (emailDuplicado) {

            return falha(
                "Este e-mail já está sendo utilizado."
            );

        }

        const contaAtualizada = {

            ...conta,

            nome,

            email,

            telefone,

            atualizadoEm:
                new Date().toISOString()

        };

        const atualizados = lista.map(
            (item) =>

                item.id === conta.id

                    ? contaAtualizada

                    : item

        );

        if (!salvarUsuarios(atualizados)) {

            return falha(
                "Não foi possível atualizar o cadastro."
            );

        }

        if (!salvarSessao(contaAtualizada)) {

            return falha(
                "Cadastro atualizado. Entre novamente " +
                "para sincronizar sua sessão."
            );

        }

        registrarAuditoria(
            contaAtualizada,
            "Perfil",
            "Perfil atualizado",
            "Dados pessoais do cliente atualizados.",
            "Sucesso",
            conta.id
        );

        return sucesso(
            "Dados atualizados com sucesso!"
        );

    }

    /* ========================================
       ALTERAÇÃO DA PRÓPRIA SENHA
    ======================================== */

    function alterarSenha(
        senhaAtual,
        novaSenha,
        confirmarSenha
    ) {

        const conta = obterUsuarioAtual();

        if (!conta) {

            return falha(
                "Usuário não encontrado ou inativo."
            );

        }

        if (conta.senha !== senhaAtual) {

            registrarAuditoria(
                conta,
                "Autenticação",
                "Alteração de senha recusada",
                "A senha atual informada está incorreta.",
                "Falha",
                conta.id
            );

            return falha(
                "A senha atual está incorreta."
            );

        }

        if (
            typeof novaSenha !== "string" ||
            novaSenha.length < 8
        ) {

            return falha(
                "A nova senha deve possuir pelo menos 8 caracteres."
            );

        }

        if (
            conta.perfil !== "cliente" &&
            !validarSenha(novaSenha)
        ) {

            return falha(
                "Utilize letras maiúsculas, minúsculas, " +
                "números e caracteres especiais."
            );

        }

        if (novaSenha !== confirmarSenha) {

            return falha(
                "As senhas não coincidem."
            );

        }

        if (novaSenha === senhaAtual) {

            return falha(
                "A nova senha deve ser diferente da senha atual."
            );

        }

        const contaAtualizada = {

            ...conta,

            senha: novaSenha,

            senhaAtualizadaEm:
                new Date().toISOString()

        };

        const atualizados = carregarUsuarios().map(
            (item) =>

                item.id === conta.id

                    ? contaAtualizada

                    : item

        );

        if (!salvarUsuarios(atualizados)) {

            return falha(
                "Não foi possível alterar a senha."
            );

        }

        if (!salvarSessao(contaAtualizada)) {

            setUsuario(null);

            return falha(
                "Senha alterada. Entre novamente " +
                "com a nova senha."
            );

        }

        registrarAuditoria(
            contaAtualizada,
            "Autenticação",
            "Senha alterada",
            "O usuário alterou sua própria senha.",
            "Sucesso",
            conta.id
        );

        return sucesso(
            "Senha alterada com sucesso!"
        );

    }

    /* ========================================
       ENCERRAMENTO DA SESSÃO
    ======================================== */

    function logout() {

        if (usuario) {

            registrarAuditoria(
                usuario,
                "Autenticação",
                "Logout realizado",
                "Usuário encerrou sua sessão.",
                "Sucesso",
                usuario.id
            );

        }

        salvarSessao(null);

        setUsuario(null);

    }

    /* ========================================
       VERIFICAÇÃO DE PERMISSÕES
    ======================================== */

    function possuiPerfil(...perfis) {

        const conta = obterUsuarioAtual();

        return Boolean(
            conta &&
            perfis.includes(conta.perfil)
        );

    }

    /* ========================================
       DISPONIBILIZAÇÃO DO CONTEXTO
    ======================================== */

    return (

        <AuthContext.Provider

            value={{

                usuario,

                autenticado: Boolean(usuario),

                login,

                logout,

                cadastrarCliente,

                possuiPerfil,

                atualizarPerfil,

                alterarSenha,

                listarUsuarios,

                cadastrarColaborador,

                alterarStatusUsuario,

                redefinirSenhaUsuario

            }}

        >

            {children}

        </AuthContext.Provider>

    );

}

/* HOOK PERSONALIZADO */

export function useAuth() {

    const contexto = useContext(AuthContext);

    if (!contexto) {

        throw new Error(
            "useAuth deve ser utilizado dentro de AuthProvider."
        );

    }

    return contexto;

}

export default AuthContext;
