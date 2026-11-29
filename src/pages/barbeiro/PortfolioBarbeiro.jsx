
import { useState } from "react";

import {
    Images,
    Camera,
    Upload,
    Plus,
    Trash2,
    Award,
    Scissors,
    CheckCircle,
    AlertCircle,
    X,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

import barbeiros from "../../data/barbeiros";

const categorias = [
    "Corte clássico",
    "Degradê",
    "Barba",
    "Penteado",
    "Sobrancelhas",
    "Tratamento capilar",
    "Corte infantil",
    "Outros"
];

const formularioInicial = {
    titulo: "",
    categoria: "",
    descricao: "",
    imagem: ""
};

function PortfolioBarbeiro() {

    const { usuario } = useAuth();

    const profissional = barbeiros.find(
        (item) => item.id === usuario.barbeiroId
    );

    const chavePortfolio =
        `ym_portfolio_${usuario.id}`;

    const [trabalhos, setTrabalhos] = useState(() => {

        try {

            const dados = JSON.parse(
                localStorage.getItem(chavePortfolio) || "[]"
            );

            return Array.isArray(dados) ? dados : [];

        } catch {

            return [];

        }

    });

    const [formulario, setFormulario] = useState(
        formularioInicial
    );

    const [mostrarFormulario, setMostrarFormulario] =
        useState(false);

    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [excluirId, setExcluirId] = useState(null);
    const [carregandoImagem, setCarregandoImagem] =
        useState(false);

    function alterarCampo(evento) {

        const { name, value } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));

    }

    function selecionarImagem(evento) {

        const arquivo = evento.target.files?.[0];

        if (!arquivo) return;

        setErro("");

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

        setCarregandoImagem(true);

        const leitor = new FileReader();

        leitor.onload = () => {

            setFormulario((anterior) => ({
                ...anterior,
                imagem: String(leitor.result)
            }));

            setCarregandoImagem(false);

        };

        leitor.onerror = () => {

            setErro("Não foi possível carregar a imagem.");
            setCarregandoImagem(false);

        };

        leitor.readAsDataURL(arquivo);

    }

    function salvarTrabalhos(novosTrabalhos) {

        try {

            localStorage.setItem(
                chavePortfolio,
                JSON.stringify(novosTrabalhos)
            );

            setTrabalhos(novosTrabalhos);

            return true;

        } catch {

            setErro(
                "Não foi possível salvar. Verifique o espaço de armazenamento."
            );

            return false;

        }

    }

    function adicionarTrabalho(evento) {

        evento.preventDefault();

        setMensagem("");
        setErro("");

        if (
            formulario.titulo.trim().length < 3 ||
            !formulario.categoria ||
            formulario.descricao.trim().length < 10 ||
            !formulario.imagem
        ) {

            setErro(
                "Preencha todos os campos e selecione uma fotografia."
            );

            return;

        }

        const novoTrabalho = {
            id: crypto.randomUUID(),
            titulo: formulario.titulo.trim(),
            categoria: formulario.categoria,
            descricao: formulario.descricao.trim(),
            imagem: formulario.imagem,
            criadoEm: new Date().toISOString()
        };

        if (salvarTrabalhos([novoTrabalho, ...trabalhos])) {

            setFormulario(formularioInicial);
            setMostrarFormulario(false);
            setMensagem("Trabalho adicionado ao portfólio!");

        }

    }

    function excluirTrabalho(id) {

        setMensagem("");
        setErro("");

        const novosTrabalhos = trabalhos.filter(
            (item) => item.id !== id
        );

        if (salvarTrabalhos(novosTrabalhos)) {

            setExcluirId(null);
            setMensagem("Trabalho removido com sucesso.");

        }

    }

    return (
        <div className="pagina-portfolio-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        IDENTIDADE PROFISSIONAL
                    </span>

                    <h1>Meu portfólio</h1>

                    <p>
                        Apresente seus talentos, técnicas
                        e trabalhos profissionais.
                    </p>

                </div>

                <button
                    type="button"
                    className="botao-primario"
                    onClick={() =>
                        setMostrarFormulario(!mostrarFormulario)
                    }
                >

                    {mostrarFormulario
                        ? <X size={19} />
                        : <Plus size={19} />}

                    {mostrarFormulario
                        ? "Fechar formulário"
                        : "Adicionar trabalho"}

                </button>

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

            <section className="banner-profissional">

                <div className="banner-profissional-icone">
                    <Award size={42} />
                </div>

                <div className="banner-profissional-conteudo">

                    <span>TRAJETÓRIA E EXPERIÊNCIA</span>

                    <h2>{usuario.nome}</h2>

                    <p>
                        {profissional?.cargo || "Barbeiro profissional"}
                    </p>

                    <small>
                        {profissional?.biografia ||
                            "Profissional da YM Barber Concept."}
                    </small>

                </div>

            </section>

            <section className="card-agenda-barbeiro">

                <div className="barbeiro-secao-cabecalho">

                    <h2>Minhas especialidades</h2>

                </div>

                <div className="portfolio-especialidades">

                    {(profissional?.portfolio || []).map(
                        (especialidade) => (

                            <span key={especialidade}>
                                <Scissors size={17} />
                                {especialidade}
                            </span>

                        )
                    )}

                </div>

            </section>

            {mostrarFormulario && (

                <section className="card-agenda-barbeiro">

                    <div className="barbeiro-secao-cabecalho">

                        <h2>Novo trabalho</h2>

                    </div>

                    <form
                        className="formulario-portfolio"
                        onSubmit={adicionarTrabalho}
                    >

                        <div className="campo-formulario">

                            <label htmlFor="portfolio-titulo">
                                Título do trabalho
                            </label>

                            <input
                                id="portfolio-titulo"
                                name="titulo"
                                maxLength={80}
                                value={formulario.titulo}
                                onChange={alterarCampo}
                                required
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="portfolio-categoria">
                                Categoria
                            </label>

                            <select
                                id="portfolio-categoria"
                                name="categoria"
                                value={formulario.categoria}
                                onChange={alterarCampo}
                                required
                            >

                                <option value="">
                                    Selecione uma categoria
                                </option>

                                {categorias.map((categoria) => (

                                    <option
                                        key={categoria}
                                        value={categoria}
                                    >
                                        {categoria}
                                    </option>

                                ))}

                            </select>

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="portfolio-descricao">
                                Descrição do trabalho
                            </label>

                            <textarea
                                id="portfolio-descricao"
                                name="descricao"
                                rows={4}
                                maxLength={500}
                                value={formulario.descricao}
                                onChange={alterarCampo}
                                required
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="portfolio-imagem">
                                Fotografia do trabalho
                            </label>

                            <div className="portfolio-upload">

                                {formulario.imagem ? (

                                    <img
                                        src={formulario.imagem}
                                        alt="Prévia do trabalho"
                                    />

                                ) : (

                                    <Camera size={45} />

                                )}

                                <input
                                    id="portfolio-imagem"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={selecionarImagem}
                                />

                                <small>
                                    JPG, PNG ou WEBP · Máximo de 1 MB
                                </small>

                            </div>

                        </div>

                        <button
                            type="submit"
                            className="botao-primario"
                            disabled={carregandoImagem}
                        >
                            <Upload size={19} />

                            {carregandoImagem
                                ? "Carregando imagem..."
                                : "Salvar trabalho"}

                        </button>

                    </form>

                </section>

            )}

            <section className="barbeiro-acesso-rapido">

                <div className="barbeiro-secao-cabecalho">

                    <div>

                        <span className="etiqueta-secao">
                            GALERIA PROFISSIONAL
                        </span>

                        <h2>Meus trabalhos</h2>

                    </div>

                    <span>
                        {trabalhos.length} trabalho(s)
                    </span>

                </div>

                {trabalhos.length > 0 ? (

                    <div className="grade-portfolio-barbeiro">

                        {trabalhos.map((item) => (

                            <article
                                className="card-portfolio-barbeiro"
                                key={item.id}
                            >

                                <img
                                    src={item.imagem}
                                    alt={item.titulo}
                                    loading="lazy"
                                />

                                <div className="portfolio-card-conteudo">

                                    <span>{item.categoria}</span>

                                    <h3>{item.titulo}</h3>

                                    <p>{item.descricao}</p>

                                    <small>
                                        {new Date(
                                            item.criadoEm
                                        ).toLocaleDateString("pt-BR")}
                                    </small>

                                    {excluirId === item.id ? (

                                        <div className="confirmacao-atendimento">

                                            <p>Remover este trabalho?</p>

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    setExcluirId(null)
                                                }
                                            >
                                                Cancelar
                                            </button>

                                            <button
                                                type="button"
                                                className="botao-cancelar"
                                                onClick={() =>
                                                    excluirTrabalho(item.id)
                                                }
                                            >
                                                Confirmar exclusão
                                            </button>

                                        </div>

                                    ) : (

                                        <button
                                            type="button"
                                            className="botao-cancelar"
                                            onClick={() =>
                                                setExcluirId(item.id)
                                            }
                                        >
                                            <Trash2 size={17} />
                                            Remover trabalho
                                        </button>

                                    )}

                                </div>

                            </article>

                        ))}

                    </div>

                ) : (

                    <div className="barbeiro-estado-vazio">

                        <Images size={48} />

                        <h3>Seu portfólio está vazio</h3>

                        <p>
                            Adicione fotografias para construir
                            sua galeria profissional.
                        </p>

                        <button
                            type="button"
                            className="botao-primario"
                            onClick={() => setMostrarFormulario(true)}
                        >
                            <Plus size={18} />
                            Adicionar primeiro trabalho
                        </button>

                    </div>

                )}

            </section>

            <div className="barbeiro-aviso-academico">

                <ShieldCheck size={20} />

                <p>
                    Utilize apenas imagens próprias, autorizadas
                    ou fictícias. O portfólio é armazenado localmente
                    neste navegador.
                </p>

            </div>

        </div>
    );
}

export default PortfolioBarbeiro;
