import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ShieldCheck, CalendarDays, Bell, ChevronDown } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

function contarMensagensPendentes() {
    try {
        const mensagens = JSON.parse(localStorage.getItem("ym_mensagens") || "[]");
        return Array.isArray(mensagens)
            ? mensagens.filter((mensagem) => mensagem.status === "Pendente").length
            : 0;
    } catch {
        return 0;
    }
}

const titulosPaginas = {
    "/admin": "Visão geral",
    "/admin/financeiro": "Financeiro",
    "/admin/agendamentos": "Agendamentos",
    "/admin/clientes": "Clientes",
    "/admin/barbeiros": "Barbeiros",
    "/admin/funcionarios": "Funcionários",
    "/admin/comandas": "Comandas",
    "/admin/estoque": "Estoque",
    "/admin/consumo-interno": "Consumo interno",
    "/admin/jornadas": "Controle de jornada",
    "/admin/relatorios": "Relatórios",
    "/admin/mensagens": "Mensagens",
    "/admin/configuracoes": "Configurações",
    "/admin/perfil": "Meu perfil",
    "/admin/recepcao": "Recepção",
    "/admin/pedidos": "Gestão de pedidos",
    "/admin/acessos": "Gestão de acessos",
    "/admin/auditoria": "Auditoria",
    "/admin/alertas": "Central de alertas"
};

function HeaderAdmin({ abrirMenu, menuAberto = false }) {
    const { usuario } = useAuth();
    const location = useLocation();
    const [agora, setAgora] = useState(new Date());
    const [mensagensPendentes, setMensagensPendentes] = useState(contarMensagensPendentes);

    useEffect(() => {
        function atualizarMensagens() {
            setMensagensPendentes(contarMensagensPendentes());
        }
        const intervalo = setInterval(() => {
            setAgora(new Date());
            atualizarMensagens();
        }, 1000);
        window.addEventListener("storage", atualizarMensagens);
        return () => {
            clearInterval(intervalo);
            window.removeEventListener("storage", atualizarMensagens);
        };
    }, []);

    const tituloAtual = titulosPaginas[location.pathname.replace(/\/$/, "")] || "Central Administrativa";
    const iniciais = (usuario?.nome || "Administrador").split(" ").filter(Boolean)
        .slice(0, 2).map((parte) => parte[0].toUpperCase()).join("");
    const dataAtual = agora.toLocaleDateString("pt-BR", {
        weekday: "long", day: "2-digit", month: "long", year: "numeric"
    });

    return (
        <header className="header-admin">
            <div className="header-admin-esquerda">
                <button type="button" className="botao-menu-admin" onClick={abrirMenu}
                    aria-label="Abrir menu administrativo" aria-expanded={menuAberto} aria-controls="menu-admin">
                    <Menu size={26} />
                </button>
                <div className="header-admin-titulo">
                    <ShieldCheck size={29} />
                    <div><strong>{tituloAtual}</strong><span>Central de Administração</span></div>
                </div>
            </div>
            <div className="header-admin-direita">
                <div className="header-admin-data">
                    <CalendarDays size={20} />
                    <div><span>{dataAtual}</span><small>{agora.toLocaleTimeString("pt-BR")}</small></div>
                </div>
                <Link to="/admin/alertas" className="header-admin-notificacoes"
                    aria-label={`Central de alertas. Mensagens pendentes: ${mensagensPendentes}`}
                    title={`Central de alertas · ${mensagensPendentes} mensagem(ns) pendente(s)`}>
                    <Bell size={23} />
                    {mensagensPendentes > 0 && (
                        <span className="contador-notificacoes-admin">
                            {mensagensPendentes > 99 ? "99+" : mensagensPendentes}
                        </span>
                    )}
                </Link>
                <Link to="/admin/perfil" className="header-admin-perfil" aria-label="Acessar perfil administrativo">
                    <div className="avatar-admin">{iniciais}</div>
                    <div className="header-admin-usuario">
                        <strong>{usuario?.nome || "Administrador"}</strong><span>Administrador</span>
                    </div>
                    <ChevronDown size={17} className="header-admin-seta" />
                </Link>
            </div>
        </header>
    );
}

export default HeaderAdmin;
