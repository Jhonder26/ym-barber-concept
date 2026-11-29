
import { useState } from "react";

import {
    Mail,
    MailOpen,
    MessageSquare,
    Archive,
    Search,
    Clock,
    UserRound,
    Phone,
    ChevronDown,
    ChevronUp,
    RefreshCw,
    Save
} from "lucide-react";

import {
    useAuth
} from "../../contexts/AuthContext";

import {
    formatarData
} from "../../utils/financeiroUtils";

const CHAVE = "ym_mensagens";

function carregarMensagens() {

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE) || "[]"
        );

        return Array.isArray(dados) ? dados : [];

    } catch {

        return [];

    }

}

function MensagensAdmin() {

    const { usuario } = useAuth();

    const [mensagens, setMensagens] =
        useState(carregarMensagens);

    const [busca, setBusca] = useState("");

    const [filtro, setFiltro] =
        useState("Todos");

    const [selecionada, setSelecionada] =
        useState(null);

    const [observacao, setObservacao] =
        useState("");

    const [aviso, setAviso] =
        useState(null);

    const pendentes = mensagens.filter(
        (item) => item.status === "Pendente"
    );

    const lidas = mensagens.filter(
        (item) => item.status === "Lida"
    );

    const arquivadas = mensagens.filter(
        (item) => item.status === "Arquivada"
    );

    const indicadores = [

        {
            titulo: "Mensagens recebidas",
            valor: mensagens.length,
            icone: Mail
        },

        {
            titulo: "Mensagens pendentes",
            valor: pendentes.length,
            icone: Clock
        },

        {
            titulo: "Mensagens lidas",
            valor: lidas.length,
            icone: MailOpen
        },

        {
            titulo: "Mensagens arquivadas",
            valor: arquivadas.length,
            icone: Archive
        }

    ];

    const registros = mensagens.filter((item) => {

        const texto = [

            item.nome,

            item.email,

            item.assunto,

            item.mensagem

        ].join(" ").toLowerCase();

        return (

            texto.includes(busca.toLowerCase()) &&

            (
                filtro === "Todos" ||
                item.status === filtro
            )

        );

    }).sort(
        (a, b) =>
            new Date(b.data) - new Date(a.data)
    );

    function salvarMensagens(dados) {

        try {

            localStorage.setItem(
                CHAVE,
                JSON.stringify(dados)
            );

            setMensagens(dados);

            return true;

        } catch {

            setAviso({

                sucesso: false,

                mensagem:
                    "Não foi possível salvar os registros."

            });

            return false;

        }

    }

    function atualizarStatus(id, status) {

        const dados = carregarMensagens().map(
            (item) =>

                item.id === id

                    ? {

                        ...item,

                        status,

                        atualizadoEm:
                            new Date().toISOString(),

                        atualizadoPor: usuario?.id

                    }

                    : item

        );

        if (salvarMensagens(dados)) {

            setAviso({

                sucesso: true,

                mensagem:
                    "Situação da mensagem atualizada."

            });

        }

    }

    function abrirMensagem(item) {

        if (selecionada === item.id) {

            setSelecionada(null);

            return;

        }

        setSelecionada(item.id);

        setObservacao(
            item.observacaoInterna || ""
        );

        if (item.status === "Pendente") {

            atualizarStatus(item.id, "Lida");

        }

    }

    function salvarObservacao(id) {

        const dados = carregarMensagens().map(
            (item) =>

                item.id === id

                    ? {

                        ...item,

                        observacaoInterna:
                            observacao.trim(),

                        observacaoAtualizadaEm:
                            new Date().toISOString(),

                        observacaoPor: usuario?.nome

                    }

                    : item

        );

        if (salvarMensagens(dados)) {

            setAviso({

                sucesso: true,

                mensagem:
                    "Observação interna salva com sucesso."

            });

        }

    }

    function atualizarCaixa() {

        setMensagens(carregarMensagens());

        setAviso({

            sucesso: true,

            mensagem: "Caixa de mensagens atualizada."

        });

    }

    function classeStatus(status) {

        if (status === "Pendente") {
            return "em-atendimento";
        }

        if (status === "Lida") {
            return "confirmado";
        }

        return "concluido";

    }

    return (

        <div className="pagina-admin mensagens-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        CENTRAL DE COMUNICAÇÃO
                    </span>

                    <h1>Mensagens recebidas</h1>

                    <p>
                        Gerencie os contatos enviados
                        pelo site da YM Barber Concept.
                    </p>

                </div>

                <button
                    type="button"
                    className="botao-secundario"
                    onClick={atualizarCaixa}
                >

                    <RefreshCw size={19} />

                    Atualizar mensagens

                </button>

            </section>

            {aviso && (

                <div
                    role="status"
                    className={
                        aviso.sucesso
                            ? "mensagem-sucesso"
                            : "mensagem-erro"
                    }
                >

                    {aviso.mensagem}

                </div>

            )}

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

                        <h2>Caixa de mensagens</h2>

                        <p>
                            {registros.length}
                            {" "}mensagem(ns) encontrada(s).
                        </p>

                    </div>

                    <MessageSquare size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar mensagens"
                            placeholder="Nome, e-mail ou assunto..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Situação da mensagem"
                        value={filtro}
                        onChange={(e) =>
                            setFiltro(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Pendente</option>

                        <option>Lida</option>

                        <option>Arquivada</option>

                    </select>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Mail size={40} />

                        <h3>Nenhuma mensagem encontrada</h3>

                        <p>
                            Os contatos enviados pelo
                            formulário do site aparecerão aqui.
                        </p>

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

                                        {item.status === "Pendente"

                                            ? <Mail size={24} />

                                            : <MailOpen size={24} />

                                        }

                                    </div>

                                    <div>

                                        <strong>{item.nome}</strong>

                                        <small>{item.email}</small>

                                    </div>

                                </div>

                                <div>

                                    <small>Assunto</small>

                                    <p>{item.assunto}</p>

                                </div>

                                <div>

                                    <small>Recebida em</small>

                                    <p>
                                        {formatarData(item.data)}
                                    </p>

                                </div>

                                <span
                                    className={
                                        `status-cliente ${
                                            classeStatus(item.status)
                                        }`
                                    }
                                >

                                    {item.status}

                                </span>

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    aria-expanded={
                                        selecionada === item.id
                                    }
                                    onClick={() =>
                                        abrirMensagem(item)
                                    }
                                >

                                    {selecionada === item.id
                                        ? "Fechar"
                                        : "Abrir mensagem"}

                                    {selecionada === item.id

                                        ? <ChevronUp size={17} />

                                        : <ChevronDown size={17} />

                                    }

                                </button>

                            </div>

                            {selecionada === item.id && (

                                <div className="admin-registro-detalhes">

                                    <div className="admin-grade-formulario">

                                        <div>

                                            <UserRound size={19} />

                                            <small>Remetente</small>

                                            <p>{item.nome}</p>

                                        </div>

                                        <div>

                                            <Mail size={19} />

                                            <small>E-mail</small>

                                            <p>{item.email}</p>

                                        </div>

                                        <div>

                                            <Phone size={19} />

                                            <small>Telefone</small>

                                            <p>
                                                {item.telefone ||
                                                    "Não informado"}
                                            </p>

                                        </div>

                                    </div>

                                    <h3>Mensagem original</h3>

                                    <div
                                        className="admin-mensagem-texto"
                                        style={{
                                            whiteSpace: "pre-wrap",
                                            overflowWrap: "anywhere"
                                        }}
                                    >

                                        {item.mensagem}

                                    </div>

                                    <div className="campo-formulario">

                                        <label
                                            htmlFor={`observacao-${item.id}`}
                                        >

                                            Observação interna

                                        </label>

                                        <textarea
                                            id={`observacao-${item.id}`}
                                            rows={5}
                                            maxLength={1500}
                                            value={observacao}
                                            onChange={(e) =>
                                                setObservacao(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Registre informações sobre este contato..."
                                        />

                                        <small>
                                            {observacao.length}/1500
                                        </small>

                                    </div>

                                    {item.observacaoPor && (

                                        <small>

                                            Última atualização por:
                                            {" "}
                                            {item.observacaoPor}

                                        </small>

                                    )}

                                    <div className="admin-acoes">

                                        <button
                                            type="button"
                                            className="botao-primario"
                                            onClick={() =>
                                                salvarObservacao(item.id)
                                            }
                                        >

                                            <Save size={18} />

                                            Salvar observação

                                        </button>

                                        {item.status !== "Arquivada" && (

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    atualizarStatus(
                                                        item.id,
                                                        "Arquivada"
                                                    )
                                                }
                                            >

                                                <Archive size={18} />

                                                Arquivar

                                            </button>

                                        )}

                                        {item.status !== "Pendente" && (

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() =>
                                                    atualizarStatus(
                                                        item.id,
                                                        "Pendente"
                                                    )
                                                }
                                            >

                                                <Mail size={18} />

                                                Marcar como pendente

                                            </button>

                                        )}

                                    </div>

                                </div>

                            )}

                        </article>

                    ))}

                </div>

            </section>

            <div className="admin-aviso-academico">

                <Mail size={22} />

                <p>
                    As mensagens são armazenadas
                    localmente para demonstração acadêmica.
                    As observações internas não são
                    enviadas ao remetente.
                </p>

            </div>

        </div>

    );

}

export default MensagensAdmin;
