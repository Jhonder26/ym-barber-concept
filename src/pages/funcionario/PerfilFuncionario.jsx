
import { useState } from "react";

import {
    UserRound,
    Briefcase,
    Mail,
    Phone,
    KeyRound,
    Camera,
    Save,
    RotateCcw,
    ShieldCheck,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

function PerfilFuncionario() {

    const { usuario } = useAuth();

    const chave = `ym_perfil_profissional_${usuario.id}`;

    const dadosIniciais = {
        telefone: usuario.telefone || "",
        apresentacao: "",
        foto: "",
        notificacoes: true,
        atualizadoEm: null
    };

    function carregarPerfil() {

        try {

            const salvo = JSON.parse(
                localStorage.getItem(chave) || "{}"
            );

            return {
                ...dadosIniciais,
                ...salvo
            };

        } catch {

            return dadosIniciais;

        }

    }

    const [perfil, setPerfil] = useState(carregarPerfil);
    const [mensagem, setMensagem] = useState(null);

    const iniciais = usuario.nome
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0].toUpperCase())
        .join("");

    function atualizarCampo(campo, valor) {

        setPerfil((anterior) => ({
            ...anterior,
            [campo]: valor
        }));

        setMensagem(null);

    }

    function carregarFoto(evento) {

        const arquivo = evento.target.files?.[0];

        if (!arquivo) return;

        if (
            !["image/jpeg", "image/png", "image/webp"]
                .includes(arquivo.type) ||
            arquivo.size > 1024 * 1024
        ) {

            setMensagem({
                tipo: "erro",
                texto: "Selecione uma imagem JPG, PNG ou WEBP de até 1 MB."
            });

            return;

        }

        const leitor = new FileReader();

        leitor.onload = () => {

            atualizarCampo(
                "foto",
                String(leitor.result)
            );

        };

        leitor.onerror = () => {

            setMensagem({
                tipo: "erro",
                texto: "Não foi possível carregar a fotografia."
            });

        };

        leitor.readAsDataURL(arquivo);

    }

    function salvarPerfil(evento) {

        evento.preventDefault();

        const telefone = perfil.telefone.replace(/\D/g, "");

        if (
            telefone &&
            ![10, 11].includes(telefone.length)
        ) {

            setMensagem({
                tipo: "erro",
                texto: "Informe um telefone válido com DDD."
            });

            return;

        }

        const novosDados = {
            ...perfil,
            telefone: perfil.telefone.trim(),
            apresentacao: perfil.apresentacao.trim(),
            atualizadoEm: new Date().toISOString()
        };

        try {

            localStorage.setItem(
                chave,
                JSON.stringify(novosDados)
            );

            setPerfil(novosDados);

            setMensagem({
                tipo: "sucesso",
                texto: "Perfil atualizado com sucesso!"
            });

        } catch {

            setMensagem({
                tipo: "erro",
                texto: "Não foi possível salvar o perfil."
            });

        }

    }

    function restaurarPerfil() {

        setPerfil(carregarPerfil());
        setMensagem(null);

    }

    return (
        <section className="pagina-perfil-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        IDENTIDADE PROFISSIONAL
                    </span>

                    <h1>Meu perfil</h1>

                    <p>
                        Consulte seus dados profissionais
                        e personalize suas informações.
                    </p>

                </div>

            </div>

            {mensagem && (

                <div
                    role="status"
                    className={
                        mensagem.tipo === "sucesso"
                            ? "mensagem-sucesso"
                            : "mensagem-erro"
                    }
                >

                    {mensagem.tipo === "sucesso" ? (
                        <CheckCircle2 size={22} />
                    ) : (
                        <AlertCircle size={22} />
                    )}

                    {mensagem.texto}

                </div>

            )}

            <div className="grade-perfil-funcionario">

                <article className="card-perfil-funcionario">

                    <div className="perfil-funcionario-avatar">

                        {perfil.foto ? (

                            <img
                                src={perfil.foto}
                                alt="Fotografia do colaborador"
                            />

                        ) : (

                            <span>{iniciais}</span>

                        )}

                    </div>

                    <h2>{usuario.nome}</h2>

                    <p>{usuario.cargo || "Colaborador"}</p>

                    <span className="funcionario-status">

                        <ShieldCheck size={17} />

                        Colaborador ativo

                    </span>

                    <div className="perfil-funcionario-dados">

                        <div>

                            <UserRound size={20} />

                            <span>Nome institucional</span>

                            <strong>{usuario.nome}</strong>

                        </div>

                        <div>

                            <Briefcase size={20} />

                            <span>Cargo</span>

                            <strong>{usuario.cargo}</strong>

                        </div>

                        <div>

                            <Mail size={20} />

                            <span>E-mail institucional</span>

                            <strong>{usuario.email}</strong>

                        </div>

                        <div>

                            <KeyRound size={20} />

                            <span>Código profissional</span>

                            <strong>{usuario.codigo}</strong>

                        </div>

                    </div>

                    <small>
                        Dados institucionais de demonstração.
                    </small>

                </article>

                <form
                    className="card-operacional formulario-perfil-funcionario"
                    onSubmit={salvarPerfil}
                >

                    <div className="funcionario-secao-cabecalho">

                        <h2>Informações pessoais</h2>

                        <UserRound size={24} />

                    </div>

                    <label className="upload-funcionario">

                        <Camera size={32} />

                        <strong>Alterar fotografia</strong>

                        <small>JPG, PNG ou WEBP · Até 1 MB</small>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={carregarFoto}
                        />

                    </label>

                    {perfil.foto && (

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={() =>
                                atualizarCampo("foto", "")
                            }
                        >
                            Remover fotografia
                        </button>

                    )}

                    <div className="campo-formulario">

                        <label htmlFor="telefoneFuncionario">

                            <Phone size={17} />

                            Telefone

                        </label>

                        <input
                            id="telefoneFuncionario"
                            type="tel"
                            placeholder="(21) 99999-9999"
                            value={perfil.telefone}
                            maxLength={20}
                            onChange={(evento) =>
                                atualizarCampo(
                                    "telefone",
                                    evento.target.value
                                )
                            }
                        />

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="apresentacaoFuncionario">
                            Apresentação profissional
                        </label>

                        <textarea
                            id="apresentacaoFuncionario"
                            rows={5}
                            maxLength={500}
                            placeholder="Conte um pouco sobre sua trajetória profissional..."
                            value={perfil.apresentacao}
                            onChange={(evento) =>
                                atualizarCampo(
                                    "apresentacao",
                                    evento.target.value
                                )
                            }
                        />

                        <small className="contador-caracteres">

                            {perfil.apresentacao.length}/500

                        </small>

                    </div>

                    <h3>Preferências</h3>

                    <label className="preferencia-funcionario">

                        <input
                            type="checkbox"
                            checked={perfil.notificacoes}
                            onChange={(evento) =>
                                atualizarCampo(
                                    "notificacoes",
                                    evento.target.checked
                                )
                            }
                        />

                        Receber notificações operacionais
                        (preferência demonstrativa)

                    </label>

                    <div className="acoes-funcionario">

                        <button
                            type="submit"
                            className="botao-primario"
                        >

                            <Save size={19} />

                            Salvar alterações

                        </button>

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={restaurarPerfil}
                        >

                            <RotateCcw size={18} />

                            Descartar alterações

                        </button>

                    </div>

                    {perfil.atualizadoEm && (

                        <small>

                            Última atualização:
                            {" "}
                            {new Date(
                                perfil.atualizadoEm
                            ).toLocaleString("pt-BR")}

                        </small>

                    )}

                </form>

            </div>

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    As informações complementares são
                    armazenadas localmente. Este ambiente
                    acadêmico não utiliza serviços reais
                    de autenticação ou notificações.
                </p>

            </div>

        </section>
    );
}

export default PerfilFuncionario;
