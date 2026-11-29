
import { useState } from "react";

import {
    UserRound,
    Camera,
    ShieldCheck,
    Mail,
    Phone,
    Save,
    RotateCcw,
    LockKeyhole,
    Bell,
    Eye,
    EyeOff,
    KeyRound
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

import {
    validarSenha
} from "../../utils/acessosUtils";

const perfilPadrao = {
    telefone: "",
    apresentacao: "",
    foto: "",
    notificacoes: true
};

const senhasIniciais = {
    atual: "",
    nova: "",
    confirmar: ""
};

function carregarPerfil(chave) {

    try {

        return {
            ...perfilPadrao,
            ...JSON.parse(
                localStorage.getItem(chave) || "{}"
            )
        };

    } catch {

        return { ...perfilPadrao };

    }

}

function PerfilAdmin() {

    const { usuario, alterarSenha } = useAuth();

    const chave =
        `ym_perfil_profissional_${usuario.id}`;

    const [perfil, setPerfil] = useState(
        () => carregarPerfil(chave)
    );

    const [mensagem, setMensagem] =
        useState(null);

    const [senhas, setSenhas] =
        useState(senhasIniciais);

    const [mostrarSenhas, setMostrarSenhas] =
        useState(false);

    const [mensagemSeguranca, setMensagemSeguranca] =
        useState(null);

    /* ========================================
       INFORMAÇÕES DO PERFIL
    ======================================== */

    function alterarCampo(evento) {

        const {
            name,
            value,
            type,
            checked
        } = evento.target;

        setPerfil((anterior) => ({
            ...anterior,
            [name]: type === "checkbox"
                ? checked
                : value
        }));

    }

    /* ========================================
       FOTOGRAFIA ADMINISTRATIVA
    ======================================== */

    function selecionarFoto(evento) {

        const arquivo = evento.target.files?.[0];

        if (!arquivo) return;

        if (![
            "image/jpeg",
            "image/png",
            "image/webp"
        ].includes(arquivo.type)) {

            setMensagem({
                sucesso: false,
                mensagem:
                    "Selecione uma imagem JPG, PNG ou WEBP."
            });

            return;

        }

        if (arquivo.size > 1024 * 1024) {

            setMensagem({
                sucesso: false,
                mensagem:
                    "A imagem deve possuir até 1 MB."
            });

            return;

        }

        const leitor = new FileReader();

        leitor.onload = () => {

            setPerfil((anterior) => ({
                ...anterior,
                foto: leitor.result
            }));

            setMensagem(null);

        };

        leitor.onerror = () => {

            setMensagem({
                sucesso: false,
                mensagem:
                    "Não foi possível carregar a imagem."
            });

        };

        leitor.readAsDataURL(arquivo);

    }

    /* ========================================
       SALVAR PERFIL
    ======================================== */

    function salvarPerfil(evento) {

        evento.preventDefault();

        const telefone =
            perfil.telefone.replace(/\D/g, "");

        if (
            telefone &&
            ![10, 11].includes(telefone.length)
        ) {

            setMensagem({
                sucesso: false,
                mensagem:
                    "Informe um telefone válido com DDD."
            });

            return;

        }

        if (perfil.apresentacao.length > 500) {

            setMensagem({
                sucesso: false,
                mensagem:
                    "A apresentação deve possuir até 500 caracteres."
            });

            return;

        }

        try {

            const dados = {

                ...perfil,

                apresentacao:
                    perfil.apresentacao.trim(),

                atualizadoEm:
                    new Date().toISOString()

            };

            localStorage.setItem(
                chave,
                JSON.stringify(dados)
            );

            setPerfil(dados);

            setMensagem({

                sucesso: true,

                mensagem:
                    "Perfil administrativo atualizado com sucesso."

            });

        } catch {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Não foi possível salvar o perfil."

            });

        }

    }

    /* ========================================
       RESTAURAR PERFIL
    ======================================== */

    function restaurarPerfil() {

        if (!window.confirm(
            "Descartar alterações não salvas?"
        )) return;

        setPerfil(carregarPerfil(chave));

        setMensagem(null);

    }

    /* ========================================
       SEGURANÇA DA CONTA
    ======================================== */

    function alterarCampoSenha(evento) {

        const { name, value } = evento.target;

        setSenhas((anterior) => ({
            ...anterior,
            [name]: value
        }));

        setMensagemSeguranca(null);

    }

    function limparSenhas() {

        setSenhas({ ...senhasIniciais });

        setMostrarSenhas(false);

        setMensagemSeguranca(null);

    }

    function salvarNovaSenha(evento) {

        evento.preventDefault();

        setMensagemSeguranca(null);

        if (!senhas.atual) {

            setMensagemSeguranca({

                sucesso: false,

                mensagem:
                    "Informe sua senha atual."

            });

            return;

        }

        if (!validarSenha(senhas.nova)) {

            setMensagemSeguranca({

                sucesso: false,

                mensagem:
                    "A nova senha deve conter pelo menos " +
                    "8 caracteres, letras maiúsculas, " +
                    "minúsculas, números e símbolos."

            });

            return;

        }

        if (senhas.nova !== senhas.confirmar) {

            setMensagemSeguranca({

                sucesso: false,

                mensagem:
                    "As senhas não coincidem."

            });

            return;

        }

        if (senhas.atual === senhas.nova) {

            setMensagemSeguranca({

                sucesso: false,

                mensagem:
                    "A nova senha deve ser diferente da senha atual."

            });

            return;

        }

        if (!window.confirm(
            "Confirma a alteração da sua senha administrativa?"
        )) return;

        const resultado = alterarSenha(

            senhas.atual,

            senhas.nova,

            senhas.confirmar

        );

        setMensagemSeguranca(resultado);

        if (resultado.sucesso) {

            setSenhas({ ...senhasIniciais });

            setMostrarSenhas(false);

        }

    }

    /* REQUISITOS DA NOVA SENHA */

    const requisitosSenha = [

        {
            texto: "Mínimo de 8 caracteres",
            valido: senhas.nova.length >= 8
        },

        {
            texto: "Uma letra maiúscula",
            valido: /[A-Z]/.test(senhas.nova)
        },

        {
            texto: "Uma letra minúscula",
            valido: /[a-z]/.test(senhas.nova)
        },

        {
            texto: "Um número",
            valido: /[0-9]/.test(senhas.nova)
        },

        {
            texto: "Um caractere especial",
            valido:
                /[^A-Za-z0-9\s]/.test(senhas.nova)
        },

        {
            texto: "Confirmação correspondente",
            valido:
                Boolean(senhas.nova) &&
                senhas.nova === senhas.confirmar
        }

    ];

    /* ========================================
       INTERFACE ADMINISTRATIVA
    ======================================== */

    return (

        <div className="pagina-admin perfil-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        IDENTIDADE ADMINISTRATIVA
                    </span>

                    <h1>Meu perfil</h1>

                    <p>
                        Gerencie suas informações pessoais,
                        segurança e preferências administrativas.
                    </p>

                </div>

                <ShieldCheck size={32} />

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

            {/* FORMULÁRIO DO PERFIL */}

            <form
                className="admin-formulario"
                onSubmit={salvarPerfil}
            >

                {/* IDENTIDADE ADMINISTRATIVA */}

                <section className="admin-card">

                    <div className="admin-perfil-capa">

                        <div className="admin-perfil-avatar">

                            {perfil.foto ? (

                                <img
                                    src={perfil.foto}
                                    alt="Foto do administrador"
                                />

                            ) : (

                                <UserRound size={55} />

                            )}

                        </div>

                        <div className="admin-perfil-identidade">

                            <span className="admin-etiqueta">
                                PROPRIETÁRIO E ADMINISTRADOR
                            </span>

                            <h2>{usuario.nome}</h2>

                            <p>
                                Fundador e administrador geral
                                da YM Barber Concept
                            </p>

                            <span className="admin-perfil-selo">

                                <ShieldCheck size={16} />

                                Acesso administrativo

                            </span>

                        </div>

                    </div>

                    <div className="admin-acoes">

                        <label
                            className="botao-secundario admin-upload"
                        >

                            <Camera size={18} />

                            Alterar fotografia

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={selecionarFoto}
                            />

                        </label>

                        {perfil.foto && (

                            <button
                                type="button"
                                className="botao-secundario"
                                onClick={() =>
                                    setPerfil((anterior) => ({
                                        ...anterior,
                                        foto: ""
                                    }))
                                }
                            >

                                Remover fotografia

                            </button>

                        )}

                    </div>

                    <small>
                        Formatos JPG, PNG ou WEBP.
                        Tamanho máximo de 1 MB.
                    </small>

                </section>

                {/* INFORMAÇÕES INSTITUCIONAIS */}

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Informações institucionais</h2>

                            <p>
                                Dados vinculados à conta
                                administrativa.
                            </p>

                        </div>

                        <LockKeyhole size={24} />

                    </div>

                    <div className="admin-grade-formulario">

                        <div className="campo-formulario">

                            <label htmlFor="admin-nome">
                                Nome completo
                            </label>

                            <input
                                id="admin-nome"
                                value={usuario.nome}
                                readOnly
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="admin-email">

                                <Mail size={16} />

                                E-mail institucional

                            </label>

                            <input
                                id="admin-email"
                                value={usuario.email}
                                readOnly
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="admin-codigo">
                                Código individual
                            </label>

                            <input
                                id="admin-codigo"
                                value={usuario.codigo || ""}
                                readOnly
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="admin-cargo">
                                Perfil de acesso
                            </label>

                            <input
                                id="admin-cargo"
                                value="Administrador geral"
                                readOnly
                            />

                        </div>

                    </div>

                </section>

                {/* INFORMAÇÕES PESSOAIS */}

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <h2>Informações pessoais</h2>

                        <UserRound size={24} />

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="admin-telefone">

                            <Phone size={16} />

                            Telefone

                        </label>

                        <input
                            id="admin-telefone"
                            name="telefone"
                            type="tel"
                            placeholder="(21) 99999-9999"
                            value={perfil.telefone}
                            onChange={alterarCampo}
                            maxLength={20}
                        />

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="admin-apresentacao">
                            Apresentação profissional
                        </label>

                        <textarea
                            id="admin-apresentacao"
                            name="apresentacao"
                            rows={5}
                            maxLength={500}
                            value={perfil.apresentacao}
                            onChange={alterarCampo}
                            placeholder="Descreva sua atuação profissional..."
                        />

                        <small>
                            {perfil.apresentacao.length}/500
                        </small>

                    </div>

                </section>

                {/* PREFERÊNCIAS PESSOAIS */}

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <h2>Preferências pessoais</h2>

                        <Bell size={24} />

                    </div>

                    <label className="admin-preferencia">

                        <div>

                            <strong>
                                Notificações administrativas
                            </strong>

                            <p>
                                Preferência demonstrativa
                                para avisos do sistema.
                            </p>

                        </div>

                        <input
                            type="checkbox"
                            name="notificacoes"
                            checked={perfil.notificacoes}
                            onChange={alterarCampo}
                        />

                    </label>

                </section>

                {/* AÇÕES DO PERFIL */}

                <div className="admin-acoes">

                    <button
                        type="submit"
                        className="botao-primario"
                    >

                        <Save size={19} />

                        Salvar perfil

                    </button>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={restaurarPerfil}
                    >

                        <RotateCcw size={19} />

                        Descartar alterações

                    </button>

                </div>

            </form>

            {/* ========================================
                SEGURANÇA DO PROPRIETÁRIO
            ======================================== */}

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <span className="admin-etiqueta">
                            SEGURANÇA DO PROPRIETÁRIO
                        </span>

                        <h2>Segurança da conta</h2>

                        <p>
                            Gerencie sua senha de acesso
                            administrativo.
                        </p>

                    </div>

                    <LockKeyhole size={26} />

                </div>

                <div className="proprietario-seguranca">

                    <ShieldCheck size={32} />

                    <div>

                        <h3>
                            Conta administrativa protegida
                        </h3>

                        <p>
                            Sua conta possui acesso administrativo
                            geral e não pode ser desativada
                            pela gestão de acessos.
                        </p>

                    </div>

                </div>

                {mensagemSeguranca && (

                    <div
                        role="status"
                        className={
                            mensagemSeguranca.sucesso
                                ? "mensagem-sucesso"
                                : "mensagem-erro"
                        }
                    >

                        {mensagemSeguranca.mensagem}

                    </div>

                )}

                {/* FORMULÁRIO DE ALTERAÇÃO DE SENHA */}

                <form
                    className="admin-formulario"
                    onSubmit={salvarNovaSenha}
                >

                    <div className="admin-grade-formulario">

                        <div className="campo-formulario">

                            <label htmlFor="senha-admin-atual">
                                Senha atual
                            </label>

                            <input
                                id="senha-admin-atual"
                                name="atual"
                                type={
                                    mostrarSenhas
                                        ? "text"
                                        : "password"
                                }
                                value={senhas.atual}
                                onChange={alterarCampoSenha}
                                autoComplete="current-password"
                                placeholder="Informe sua senha atual"
                                required
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="senha-admin-nova">
                                Nova senha
                            </label>

                            <input
                                id="senha-admin-nova"
                                name="nova"
                                type={
                                    mostrarSenhas
                                        ? "text"
                                        : "password"
                                }
                                value={senhas.nova}
                                onChange={alterarCampoSenha}
                                autoComplete="new-password"
                                placeholder="Crie uma nova senha"
                                minLength={8}
                                required
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="senha-admin-confirmar">
                                Confirmar nova senha
                            </label>

                            <input
                                id="senha-admin-confirmar"
                                name="confirmar"
                                type={
                                    mostrarSenhas
                                        ? "text"
                                        : "password"
                                }
                                value={senhas.confirmar}
                                onChange={alterarCampoSenha}
                                autoComplete="new-password"
                                placeholder="Repita a nova senha"
                                required
                            />

                        </div>

                    </div>

                    <button
                        type="button"
                        className="botao-secundario"
                        aria-pressed={mostrarSenhas}
                        onClick={() =>
                            setMostrarSenhas(!mostrarSenhas)
                        }
                    >

                        {mostrarSenhas
                            ? <EyeOff size={18} />
                            : <Eye size={18} />}

                        {mostrarSenhas
                            ? "Ocultar senhas"
                            : "Mostrar senhas"}

                    </button>

                    {/* VALIDAÇÃO EM TEMPO REAL */}

                    <div className="proprietario-requisitos">

                        <h3>Requisitos da nova senha</h3>

                        {requisitosSenha.map((requisito) => (

                            <div
                                key={requisito.texto}
                                className={
                                    "proprietario-requisito " +
                                    (requisito.valido
                                        ? "valido"
                                        : "pendente")
                                }
                            >

                                <span>

                                    {requisito.valido
                                        ? "✓"
                                        : "○"}

                                </span>

                                {requisito.texto}

                            </div>

                        ))}

                    </div>

                    {requisitosSenha.every(
                        (requisito) => requisito.valido
                    ) && (

                        <div
                            className="mensagem-sucesso"
                            role="status"
                        >

                            Todos os requisitos da nova
                            senha foram atendidos.

                        </div>

                    )}

                    {/* AÇÕES DE SEGURANÇA */}

                    <div className="admin-acoes">

                        <button
                            type="submit"
                            className="botao-primario"
                        >

                            <KeyRound size={19} />

                            Alterar minha senha

                        </button>

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={limparSenhas}
                        >

                            <RotateCcw size={18} />

                            Limpar campos

                        </button>

                    </div>

                </form>

            </section>

            {/* AVISO ACADÊMICO */}

            <div className="admin-aviso-academico">

                <ShieldCheck size={24} />

                <p>
                    Perfil administrativo demonstrativo.
                    As informações e credenciais são
                    armazenadas localmente no navegador.
                    Utilize apenas dados fictícios.
                    Este sistema não substitui uma solução
                    profissional de autenticação e segurança.
                </p>

            </div>

        </div>

    );

}

export default PerfilAdmin;
