import { NavLink, Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, CalendarDays, Users, Scissors, History, Images, ChartNoAxesCombined, Clock, UserRound, Globe, LogOut, ChevronRight, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Logo from "./Logo";

const itensMenu = [
    { nome: "Visão geral", caminho: "/barbeiro", icone: LayoutDashboard, end: true },
    { nome: "Minha agenda", caminho: "/barbeiro/agenda", icone: CalendarDays },
    { nome: "Meus clientes", caminho: "/barbeiro/clientes", icone: Users },
    { nome: "Atendimentos", caminho: "/barbeiro/atendimentos", icone: Scissors },
    { nome: "Histórico", caminho: "/barbeiro/historico", icone: History },
    { nome: "Meu portfólio", caminho: "/barbeiro/portfolio", icone: Images },
    { nome: "Desempenho", caminho: "/barbeiro/desempenho", icone: ChartNoAxesCombined },
    { nome: "Minha jornada", caminho: "/barbeiro/jornada", icone: Clock },
    { nome: "Meu perfil", caminho: "/barbeiro/perfil", icone: UserRound }
];

function SidebarBarbeiro({ menuAberto = false, fecharMenu = () => {} }) {
    const { logout } = useAuth();
    const navigate = useNavigate();
    function encerrarSessao() {
        logout();
        fecharMenu();
        navigate("/login", { replace: true });
    }
    return (
        <aside id="sidebar-barbeiro" className={`sidebar-barbeiro ${menuAberto ? "aberta" : ""}`}>
            <div className="sidebar-barbeiro-marca">
                <Logo />
                <button type="button" className="sidebar-barbeiro-fechar" onClick={fecharMenu} aria-label="Fechar menu"><X size={22} /></button>
            </div>
            <div className="sidebar-barbeiro-identificacao">
                <div className="sidebar-barbeiro-simbolo"><Scissors size={22} /></div>
                <div><strong>Área profissional</strong><span>Painel do barbeiro</span></div>
            </div>
            <nav className="sidebar-barbeiro-menu" aria-label="Menu do barbeiro">
                <span className="sidebar-barbeiro-etiqueta">ESPAÇO PROFISSIONAL</span>
                {itensMenu.map((item) => {
                    const Icone = item.icone;
                    return (
                        <NavLink key={item.caminho} to={item.caminho} end={item.end} onClick={fecharMenu} className={({ isActive }) => `sidebar-barbeiro-link ${isActive ? "ativo" : ""}`}>
                            <Icone size={20} strokeWidth={1.7} />
                            <span>{item.nome}</span>
                            <ChevronRight size={16} className="sidebar-barbeiro-seta" aria-hidden="true" />
                        </NavLink>
                    );
                })}
            </nav>
            <div className="sidebar-barbeiro-acoes">
                <span className="sidebar-barbeiro-etiqueta">SISTEMA</span>
                <Link to="/" className="sidebar-barbeiro-link" onClick={fecharMenu}><Globe size={20} strokeWidth={1.7} /><span>Site institucional</span></Link>
                <button type="button" className="sidebar-barbeiro-link sidebar-barbeiro-sair" onClick={encerrarSessao}><LogOut size={20} strokeWidth={1.7} /><span>Sair da conta</span></button>
            </div>
            <div className="sidebar-barbeiro-rodape">
                <strong>YM BARBER CONCEPT</strong>
                <span>Estilo, tecnologia e excelência.</span>
                <small>© {new Date().getFullYear()} · SENAI</small>
            </div>
        </aside>
    );
}
export default SidebarBarbeiro;
