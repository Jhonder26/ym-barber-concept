
import { useState } from "react";

import {
    UserRound,
    Mail,
    Fingerprint,
    Award,
    Scissors,
    ShieldCheck,
    CalendarDays,
    Save,
    CheckCircle,
    AlertCircle,
    Briefcase,
    Phone,
    Camera,
    RotateCcw
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

import barbeiros from "../../data/barbeiros";

function PerfilBarbeiro() {

    const { usuario } = useAuth();

    const profissional = barbeiros.find(
        (item) => item.id === usuario.barbeiroId
    );

    const chave = `ym_perfil_profissional_${usuario.id}`;

    const dadosIniciais = {
        telefone: usuario.telefone || "",
        apresentacao: profissional?.biografia || "",
        foto: "",
        notificacoes: true
    };

    const [formulario, setFormulario] = useState(() => {

        try {

            return {
                ...dadosIniciais,
                ...JSON.parse(localStorage.getItem(chave) || "{}")
            };

        } catch {

            return dadosIniciais;

        }

    });

    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [carregandoFoto, setCarregandoFoto] = useState(false);

    const iniciais = usuario.nome
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0].toUpperCase())
        .join("");

    function alterarCampo(evento) {

        const { name, value, checked, type } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: type === "checkbox" ? checked : value
        }));

        setMensagem("");
        setErro("");

    }

    function selecionarFoto(evento) {

        const arquivo = evento.target.files?.[0];

        if (!arquivo) return;

        setErro("");
        setMensagem("");

        if (
            !["image/jpeg", "image/png", "image/webp"]
                .includes(arquivo.type)
        ) {
            setErro("Selecione uma imagem JPG, PNG ou WEBP.");
            return;
        }

        if (arquivo.size > 1024 * 1024) {
            setErro("A imagem deve possuir no máximo 1 MB.");
            return;
        }

        setCarregandoFoto(true);

        const leitor = new FileReader();

        leitor.onload = () => {

            setFormulario((anterior) => ({
                ...anterior,
                foto: String(leitor.result)
            }));

            setCarregandoFoto(false);

        };

        leitor.onerror = () => {

            setErro("Não foi possível carregar a imagem.");
            setCarregandoFoto(false);

        };

        leitor.readAsDataURL(arquivo);

    }

    function salvarPerfil(evento) {

        evento.preventDefault();

        setMensagem("");
        setErro("");

        const telefone = formulario.telefone.replace(/\D/g, "");

        if (
            telefone &&
            ![10, 11].includes(telefone.length)
        ) {
            setErro("Informe um telefone válido com DDD.");
            return;
        }

        if (formulario.apresentacao.trim().length < 10) {
            setErro("A apresentação deve possuir pelo menos 10 caracteres.");
            return;
        }

        try {

            localStorage.setItem(
                chave,
                JSON.stringify({
                    ...formulario,
                    atualizadoEm: new Date().toISOString()
                })
            );

            setMensagem(
                "Perfil profissional atualizado com sucesso!"
            );

        } catch {

            setErro("Não foi possível salvar as alterações.");

        }

    }

    function restaurarPerfil() {

        try {

            const dados = JSON.parse(
                localStorage.getItem(chave) || "{}"
            );

            setFormulario({
                ...dadosIniciais,
                ...dados
            });

            setMensagem("");
            setErro("");

        } catch {

            setErro("Não foi possível restaurar os dados.");

        }

    }

    return (
        <div className="pagina-perfil-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        IDENTIDADE E CONFIGURAÇÕES
                    </span>

                    <h1>Meu perfil</h1>

                    <p>
                        Consulte suas informações profissionais
                        e personalize sua apresentação.
                    </p>

                </div>

            </section>

            {mensagem && (

                <div className="mensagem-sucesso" role="status">
                    <CheckCircle size={20} />
                    {mensagem}
                </div>

            )}

            {erro && (

                <div className="mensagem-erro" role="alert">
                    <AlertCircle size={20} />
                    {erro}
                </div>

            )}

            <section className="grade-perfil-barbeiro">

                <article className="card-perfil-barbeiro">

                    <div className="perfil-barbeiro-avatar">

                        {formulario.foto ? (

                            <img
                                src={formulario.foto}
                                alt={usuario.nome}
                            />

                        ) : (

                            <span>{iniciais}</span>

                        )}

                    </div>

                    <h2>{usuario.nome}</h2>

                    <p>
                        {profissional?.cargo || "Barbeiro profissional"}
                    </p>

                    <span className="profissional-status">

                        <ShieldCheck size={17} />
                        Conta profissional ativa

                    </span>

                    <div className="perfil-barbeiro-dados">

                        <div>

                            <Fingerprint size={21} />

                            <div>

                                <span>Código profissional</span>

                                <strong>{usuario.codigo}</strong>

                            </div>

                        </div>

                        <div>

                            <Mail size={21} />

                            <div>

                                <span>E-mail institucional</span>

                                <strong>{usuario.email}</strong>

                            </div>

                        </div>

                        <div>

                            <Briefcase size={21} />

                            <div>

                                <span>Cargo</span>

                                <strong>
                                    {profissional?.cargo || "Barbeiro"}
                                </strong>

                            </div>

                        </div>

                        <div>

                            <CalendarDays size={21} />

                            <div>

                                <span>Experiência profissional</span>

                                <strong>
                                    {profissional?.experiencia ?? 0} anos
                                </strong>

                            </div>

                        </div>

                        <div>

                            <Award size={21} />

                            <div>

                                <span>Especialidade</span>

                                <strong>
                                    {profissional?.especialidade ||
                                        "Não informada"}
                                </strong>

                            </div>

                        </div>

                    </div>

                </article>

                <div className="perfil-barbeiro-formularios">

                    <article className="card-agenda-barbeiro">

                        <div className="barbeiro-secao-cabecalho">

                            <h2>
                                <UserRound size={22} />
                                Informações profissionais
                            </h2>

                        </div>

                        <form
                            className="formulario-perfil-barbeiro"
                            onSubmit={salvarPerfil}
                        >

                            <div className="campo-formulario">

                                <label htmlFor="perfil-barbeiro-nome">
                                    Nome completo
                                </label>

                                <input
                                    id="perfil-barbeiro-nome"
                                    value={usuario.nome}
                                    readOnly
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="perfil-barbeiro-email">
                                    E-mail institucional
                                </label>

                                <input
                                    id="perfil-barbeiro-email"
                                    type="email"
                                    value={usuario.email}
                                    readOnly
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="perfil-barbeiro-telefone">
                                    <Phone size={16} />
                                    Telefone profissional
                                </label>

                                <input
                                    id="perfil-barbeiro-telefone"
                                    name="telefone"
                                    type="tel"
                                    maxLength={16}
                                    placeholder="(21) 99999-9999"
                                    value={formulario.telefone}
                                    onChange={alterarCampo}
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="perfil-barbeiro-apresentacao">
                                    Apresentação profissional
                                </label>

                                <textarea
                                    id="perfil-barbeiro-apresentacao"
                                    name="apresentacao"
                                    rows={5}
                                    maxLength={1000}
                                    value={formulario.apresentacao}
                                    onChange={alterarCampo}
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="perfil-barbeiro-foto">
                                    <Camera size={17} />
                                    Fotografia profissional
                                </label>

                                <input
                                    id="perfil-barbeiro-foto"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={selecionarFoto}
                                />

                                <small>
                                    JPG, PNG ou WEBP · Até 1 MB
                                </small>

                                {formulario.foto && (

                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        onClick={() =>
                                            setFormulario((anterior) => ({
                                                ...anterior,
                                                foto: ""
                                            }))
                                        }
                                    >
                                        Remover fotografia
                                    </button>

                                )}

                            </div>

                            <label className="preferencia-barbeiro">

                                <input
                                    type="checkbox"
                                    name="notificacoes"
                                    checked={formulario.notificacoes}
                                    onChange={alterarCampo}
                                />

                                Desejo receber avisos sobre agendamentos.

                            </label>

                            <small>
                                Preferência demonstrativa armazenada localmente.
                            </small>

                            <div className="acoes-agendamento-barbeiro">

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    onClick={restaurarPerfil}
                                >
                                    <RotateCcw size={18} />
                                    Restaurar dados
                                </button>

                                <button
                                    type="submit"
                                    className="botao-primario"
                                    disabled={carregandoFoto}
                                >
                                    <Save size={18} />
                                    Salvar alterações
                                </button>

                            </div>

                        </form>

                    </article>

                    <article className="card-agenda-barbeiro">

                        <h2>Especialidades profissionais</h2>

                        <div className="portfolio-especialidades">

                            {(profissional?.portfolio || []).map(
                                (especialidade) => (

                                    <span key={especialidade}>

                                        <Scissors size={18} />

                                        {especialidade}

                                    </span>

                                )
                            )}

                        </div>

                    </article>

                </div>

            </section>

            <div className="barbeiro-aviso-academico">

                <ShieldCheck size={20} />

                <p>
                    Os dados institucionais são administrados
                    pela gestão da barbearia. As preferências
                    e informações complementares são armazenadas
                    localmente neste ambiente acadêmico.
                </p>

            </div>

        </div>
    );
}

export default PerfilBarbeiro;
