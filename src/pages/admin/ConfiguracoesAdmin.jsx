
import { useState } from "react";

import {
    Settings,
    Building2,
    Globe,
    Bell,
    ShieldCheck,
    Database,
    Download,
    Save,
    RotateCcw,
    Clock,
    CreditCard,
    CalendarDays
} from "lucide-react";

import {
    configuracoesAgendamento,
    horariosFuncionamento
} from "../../data/horarios";

const CHAVE = "ym_configuracoes";

const configuracoesPadrao = {

    nomeEmpresa: "YM Barber Concept",

    slogan: "Estilo, tecnologia e excelência.",

    email: "contato@ymbarber.example",

    telefone: "(21) 00000-0000",

    cidade: "Rio de Janeiro",

    estado: "RJ",

    endereco: "",

    instagram: "https://www.instagram.com/",

    facebook: "https://www.facebook.com/",

    notificacoesAgendamento: true,

    notificacoesEstoque: true,

    notificacoesMensagens: true,

    notificacoesFinanceiro: true

};

function carregarConfiguracoes() {

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE) || "{}"
        );

        return {

            ...configuracoesPadrao,

            ...dados

        };

    } catch {

        return { ...configuracoesPadrao };

    }

}

function urlValida(valor) {

    if (!valor.trim()) return true;

    try {

        const url = new URL(valor);

        return ["https:", "http:"].includes(
            url.protocol
        );

    } catch {

        return false;

    }

}

function ConfiguracoesAdmin() {

    const [configuracoes, setConfiguracoes] =
        useState(carregarConfiguracoes);

    const [mensagem, setMensagem] =
        useState(null);

    function alterarCampo(evento) {

        const {
            name,
            value,
            type,
            checked
        } = evento.target;

        setConfiguracoes((anterior) => ({

            ...anterior,

            [name]:
                type === "checkbox"
                    ? checked
                    : value

        }));

    }

    function salvar(evento) {

        evento.preventDefault();

        if (
            configuracoes.nomeEmpresa.trim().length < 3
        ) {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Informe um nome válido para a empresa."

            });

            return;

        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            configuracoes.email.trim()
        )) {

            setMensagem({

                sucesso: false,

                mensagem: "Informe um e-mail válido."

            });

            return;

        }

        if (

            !urlValida(configuracoes.instagram) ||

            !urlValida(configuracoes.facebook)

        ) {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Informe endereços válidos para as redes sociais."

            });

            return;

        }

        try {

            const dados = {

                ...configuracoes,

                atualizadoEm:
                    new Date().toISOString()

            };

            localStorage.setItem(
                CHAVE,
                JSON.stringify(dados)
            );

            setConfiguracoes(dados);

            setMensagem({

                sucesso: true,

                mensagem:
                    "Configurações salvas com sucesso."

            });

        } catch {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Não foi possível salvar as configurações."

            });

        }

    }

    function restaurarPadrao() {

        if (!window.confirm(
            "Restaurar as configurações institucionais padrão?"
        )) return;

        try {

            localStorage.setItem(

                CHAVE,

                JSON.stringify(configuracoesPadrao)

            );

            setConfiguracoes({
                ...configuracoesPadrao
            });

            setMensagem({

                sucesso: true,

                mensagem:
                    "Configurações padrão restauradas."

            });

        } catch {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Não foi possível restaurar as configurações."

            });

        }

    }

    function exportarBackup() {

        if (!window.confirm(
            "Exportar uma cópia dos registros operacionais locais?"
        )) return;

        try {

            const chavesPermitidas = [

                "ym_agendamentos",

                "ym_sistema_comandas",

                "ym_mensagens",

                "ym_configuracoes"

            ];

            const registros = {};

            chavesPermitidas.forEach((chave) => {

                const valor =
                    localStorage.getItem(chave);

                if (valor !== null) {

                    registros[chave] =
                        JSON.parse(valor);

                }

            });

            const backup = {

                sistema: "YM Barber Concept",

                versao: "1.0.0",

                tipo: "Backup operacional parcial",

                exportadoEm:
                    new Date().toISOString(),

                registros

            };

            const arquivo = new Blob(

                [JSON.stringify(backup, null, 2)],

                {
                    type: "application/json"
                }

            );

            const url =
                URL.createObjectURL(arquivo);

            const link =
                document.createElement("a");

            link.href = url;

            link.download =
                `YM-Backup-${new Date()
                    .toISOString()
                    .slice(0, 10)}.json`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(
                () => URL.revokeObjectURL(url),
                1000
            );

            setMensagem({

                sucesso: true,

                mensagem:
                    "Exportação do backup iniciada."

            });

        } catch {

            setMensagem({

                sucesso: false,

                mensagem:
                    "Não foi possível exportar o backup."

            });

        }

    }

    const preferencias = [

        {
            nome: "notificacoesAgendamento",
            titulo: "Novos agendamentos",
            descricao:
                "Preferência para avisos de novas reservas."
        },

        {
            nome: "notificacoesEstoque",
            titulo: "Alertas de estoque",
            descricao:
                "Preferência para avisos de estoque baixo."
        },

        {
            nome: "notificacoesMensagens",
            titulo: "Novas mensagens",
            descricao:
                "Preferência para avisos de contatos recebidos."
        },

        {
            nome: "notificacoesFinanceiro",
            titulo: "Informações financeiras",
            descricao:
                "Preferência para avisos financeiros."
        }

    ];

    return (

        <div className="pagina-admin configuracoes-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        PERSONALIZAÇÃO DO SISTEMA
                    </span>

                    <h1>Configurações gerais</h1>

                    <p>
                        Gerencie as informações institucionais
                        e preferências administrativas.
                    </p>

                </div>

                <Settings size={32} />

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

            <form
                className="admin-formulario"
                onSubmit={salvar}
            >

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Informações da empresa</h2>

                            <p>
                                Identidade institucional
                                da YM Barber Concept.
                            </p>

                        </div>

                        <Building2 size={24} />

                    </div>

                    <div className="admin-grade-formulario">

                        {[
                            {
                                nome: "nomeEmpresa",
                                titulo: "Nome da empresa",
                                tipo: "text"
                            },
                            {
                                nome: "slogan",
                                titulo: "Slogan",
                                tipo: "text"
                            },
                            {
                                nome: "email",
                                titulo: "E-mail institucional",
                                tipo: "email"
                            },
                            {
                                nome: "telefone",
                                titulo: "Telefone",
                                tipo: "tel"
                            },
                            {
                                nome: "cidade",
                                titulo: "Cidade",
                                tipo: "text"
                            },
                            {
                                nome: "estado",
                                titulo: "Estado",
                                tipo: "text"
                            },
                            {
                                nome: "endereco",
                                titulo: "Endereço",
                                tipo: "text"
                            }
                        ].map((campo) => (

                            <div
                                key={campo.nome}
                                className="campo-formulario"
                            >

                                <label htmlFor={campo.nome}>
                                    {campo.titulo}
                                </label>

                                <input
                                    id={campo.nome}
                                    name={campo.nome}
                                    type={campo.tipo}
                                    value={
                                        configuracoes[campo.nome]
                                    }
                                    onChange={alterarCampo}
                                    maxLength={150}
                                    required={
                                        campo.nome === "nomeEmpresa" ||
                                        campo.nome === "email"
                                    }
                                />

                            </div>

                        ))}

                    </div>

                </section>

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Redes sociais</h2>

                            <p>
                                Endereços dos canais digitais.
                            </p>

                        </div>

                        <Globe size={24} />

                    </div>

                    <div className="admin-grade-formulario">

                        <div className="campo-formulario">

                            <label htmlFor="instagram">
                                Instagram
                            </label>

                            <input
                                id="instagram"
                                name="instagram"
                                type="url"
                                value={configuracoes.instagram}
                                onChange={alterarCampo}
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="facebook">
                                Facebook
                            </label>

                            <input
                                id="facebook"
                                name="facebook"
                                type="url"
                                value={configuracoes.facebook}
                                onChange={alterarCampo}
                            />

                        </div>

                    </div>

                </section>

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Preferências de notificações</h2>

                            <p>
                                Preferências demonstrativas
                                do painel administrativo.
                            </p>

                        </div>

                        <Bell size={24} />

                    </div>

                    <div className="admin-lista-preferencias">

                        {preferencias.map((item) => (

                            <label
                                key={item.nome}
                                className="admin-preferencia"
                            >

                                <div>

                                    <strong>{item.titulo}</strong>

                                    <p>{item.descricao}</p>

                                </div>

                                <input
                                    type="checkbox"
                                    name={item.nome}
                                    checked={
                                        configuracoes[item.nome]
                                    }
                                    onChange={alterarCampo}
                                />

                            </label>

                        ))}

                    </div>

                </section>

                <div className="admin-acoes">

                    <button
                        type="submit"
                        className="botao-primario"
                    >

                        <Save size={19} />

                        Salvar configurações

                    </button>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={restaurarPadrao}
                    >

                        <RotateCcw size={19} />

                        Restaurar padrão

                    </button>

                </div>

            </form>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Regras de funcionamento</h2>

                        <p>
                            Configurações operacionais atuais.
                        </p>

                    </div>

                    <Clock size={24} />

                </div>

                <div className="admin-grade-resumo">

                    <div>

                        <CreditCard size={24} />

                        <span>Pagamento antecipado</span>

                        <strong>
                            {
                                configuracoesAgendamento
                                    .percentualAntecipado
                            }%
                        </strong>

                    </div>

                    <div>

                        <CalendarDays size={24} />

                        <span>Limite de agendamento</span>

                        <strong>
                            {
                                configuracoesAgendamento
                                    .limiteDiasAgendamento
                            }
                            {" "}dias
                        </strong>

                    </div>

                    <div>

                        <Clock size={24} />

                        <span>Intervalo entre horários</span>

                        <strong>
                            {
                                configuracoesAgendamento
                                    .intervaloMinutos
                            }
                            {" "}min
                        </strong>

                    </div>

                </div>

                <div className="admin-tabela-container">

                    <table className="admin-tabela">

                        <thead>

                            <tr>

                                <th>Dia da semana</th>

                                <th>Funcionamento</th>

                            </tr>

                        </thead>

                        <tbody>

                            {[
                                "Domingo",
                                "Segunda-feira",
                                "Terça-feira",
                                "Quarta-feira",
                                "Quinta-feira",
                                "Sexta-feira",
                                "Sábado"
                            ].map((dia, indice) => (

                                <tr key={dia}>

                                    <td>{dia}</td>

                                    <td>

                                        {indice === 0

                                            ? "Fechado"

                                            : indice === 6

                                                ? "09:00 às 18:00"

                                                : "09:00 às 20:00"

                                        }

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                <p>
                    Horários de referência da versão atual.
                    As regras de agendamento são mantidas
                    no módulo operacional.
                </p>

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Dados e armazenamento</h2>

                        <p>
                            Exportação dos registros operacionais.
                        </p>

                    </div>

                    <Database size={24} />

                </div>

                <div className="admin-grade-resumo">

                    <div>

                        <span>Armazenamento</span>

                        <strong>LocalStorage</strong>

                    </div>

                    <div>

                        <span>Versão do sistema</span>

                        <strong>1.0.0</strong>

                    </div>

                    <div>

                        <span>Ambiente</span>

                        <strong>Acadêmico</strong>

                    </div>

                </div>

                <p>
                    Exporte uma cópia parcial dos agendamentos,
                    comandas, estoque, mensagens e configurações.
                    O arquivo não inclui senhas, sessões,
                    fotografias ou todos os módulos do sistema.
                </p>

                <div className="admin-acoes">

                    <button
                        type="button"
                        className="botao-primario"
                        onClick={exportarBackup}
                    >

                        <Download size={19} />

                        Exportar backup operacional

                    </button>

                </div>

            </section>

            <div className="admin-aviso-academico">

                <ShieldCheck size={24} />

                <p>
                    Projeto acadêmico desenvolvido com React
                    e armazenamento local. As preferências
                    são demonstrativas e não enviam
                    notificações externas.
                    Utilize apenas dados fictícios.
                </p>

            </div>

        </div>

    );

}

export default ConfiguracoesAdmin;
