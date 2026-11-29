import { NavLink, Link, useNavigate } from "react-router-dom";
import {
    LayoutDashboard, Wallet, CalendarDays, Users, Scissors, Briefcase,
    Receipt, Package, Coffee, Clock, ChartNoAxesCombined, Mail, Settings,
    UserRound, Globe, LogOut, ChevronRight, ShieldCheck, X,
    ConciergeBell, ShoppingBag, KeyRound, ClipboardList, Bell
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Logo from "./Logo";

const gruposMenu = [
    {
        titulo: "GESTÃO GERAL",
        itens: [
            { nome: "Visão geral", caminho: "/admin", icone: LayoutDashboard, exato: true },
            { nome: "Financeiro", caminho: "/admin/financeiro", icone: Wallet },
            { nome: "Relatórios", caminho: "/admin/relatorios", icone: ChartNoAxesCombined },
            { nome: "Central de alertas", caminho: "/admin/alertas", icone: Bell }
        ]
    },
    {
        titulo: "OPERAÇÕES",
        itens: [
            { nome: "Recepção", caminho: "/admin/recepcao", icone: ConciergeBell },
            { nome: "Agendamentos", caminho: "/admin/agendamentos", icone: CalendarDays },
            { nome: "Comandas", caminho: "/admin/comandas", icone: Receipt },
            { nome: "Pedidos", caminho: "/admin/pedidos", icone: ShoppingBag },
            { nome: "Estoque", caminho: "/admin/estoque", icone: Package },
            { nome: "Consumo interno", caminho: "/admin/consumo-interno", icone: Coffee }
        ]
    },
    {
        titulo: "PESSOAS E EQUIPE",
        itens: [
            { nome: "Clientes", caminho: "/admin/clientes", icone: Users },
            { nome: "Barbeiros", caminho: "/admin/barbeiros", icone: Scissors },
            { nome: "Funcionários", caminho: "/admin/funcionarios", icone: Briefcase },
            { nome: "Controle de jornada", caminho: "/admin/jornadas", icone: Clock },
            { nome: "Gestão de acessos", caminho: "/admin/acessos", icone: KeyRound }
        ]
    },
    {
        titulo: "SISTEMA",
        itens: [
            { nome: "Auditoria", caminho: "/admin/auditoria", icone: ClipboardList },
            { nome: "Mensagens", caminho: "/admin/mensagens", icone: Mail },
            { nome: "Configurações", caminho: "/admin/configuracoes", icone: Settings },
            { nome: "Meu perfil", caminho: "/admin/perfil", icone: UserRound }
        ]
    }
];

function SidebarAdmin({ menuAberto = false, fecharMenu = () => {} }) {
    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    function sairDaConta() {
        logout();
        fecharMenu();
        navigate("/login", { replace: true });
    }

    return (
        <aside id="menu-admin" className={`sidebar-admin ${menuAberto ? "aberta" : ""}`}>
            <div className="sidebar-admin-marca">
                <Logo />
                <span className="sidebar-admin-marca-legenda">GESTÃO INTELIGENTE</span>
                <button type="button" className="sidebar-admin-fechar" aria-label="Fechar menu administrativo" onClick={fecharMenu}>
                    <X size={24} />
                </button>
            </div>
            <div className="sidebar-admin-identificacao">
                <div className="sidebar-admin-simbolo"><ShieldCheck size={27} /></div>
                <div>
                    <strong>Central Administrativa</strong>
                    <span>{usuario?.nome || "Administrador"}</span>
                    <small>Acesso administrativo</small>
                </div>
            </div>
            <nav className="sidebar-admin-menu" aria-label="Navegação administrativa">
                {gruposMenu.map((grupo) => (
                    <div className="sidebar-admin-grupo" key={grupo.titulo}>
                        <span className="sidebar-admin-etiqueta">{grupo.titulo}</span>
                        {grupo.itens.map((item) => {
                            const Icone = item.icone;
                            return (
                                <NavLink key={item.caminho} to={item.caminho} end={Boolean(item.exato)} onClick={fecharMenu}
                                    className={({ isActive }) => `sidebar-admin-link ${isActive ? "ativo" : ""}`}>
                                    <Icone size={19} />
                                    <span>{item.nome}</span>
                                    <ChevronRight size={15} className="sidebar-admin-seta" />
                                </NavLink>
                            );
                        })}
                    </div>
                ))}
            </nav>
            <div className="sidebar-admin-acoes">
                <span className="sidebar-admin-etiqueta">ACESSO E SEGURANÇA</span>
                <Link to="/" className="sidebar-admin-link" onClick={fecharMenu}>
                    <Globe size={19} /><span>Visitar site</span><ChevronRight size={15} />
                </Link>
                <button type="button" className="sidebar-admin-link sidebar-admin-sair" onClick={sairDaConta}>
                    <LogOut size={19} /><span>Sair da conta</span>
                </button>
            </div>
            <div className="sidebar-admin-rodape">
                <strong>YM BARBER CONCEPT</strong>
                <span>Estilo, tecnologia e excelência.</span>
                <small>Sistema de gestão inteligente</small>
                <small>Versão 1.0 · Projeto acadêmico SENAI</small>
            </div>
        </aside>
    );
}

export default SidebarAdmin;
