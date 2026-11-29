import { NavLink, Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, ConciergeBell, CalendarDays, Receipt, ShoppingBag, Package, Coffee, Clock, UserRound, Globe, LogOut, ChevronRight, Briefcase, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Logo from "./Logo";

const menuFuncionario = [
    { nome: "Visão geral", caminho: "/funcionario", icone: LayoutDashboard, exato: true },
    { nome: "Recepção", caminho: "/funcionario/recepcao", icone: ConciergeBell },
    { nome: "Agendamentos", caminho: "/funcionario/agendamentos", icone: CalendarDays },
    { nome: "Comandas", caminho: "/funcionario/comandas", icone: Receipt },
    { nome: "Pedidos", caminho: "/funcionario/pedidos", icone: ShoppingBag },
    { nome: "Estoque", caminho: "/funcionario/estoque", icone: Package },
    { nome: "Consumo interno", caminho: "/funcionario/consumo-interno", icone: Coffee },
    { nome: "Minha jornada", caminho: "/funcionario/jornada", icone: Clock },
    { nome: "Meu perfil", caminho: "/funcionario/perfil", icone: UserRound }
];

function SidebarFuncionario({ menuAberto = false, fecharMenu = () => {} }) {
    const { usuario, logout } = useAuth();
    const navigate = useNavigate();
    function sairDaConta() {
        logout();
        fecharMenu();
        navigate("/login", { replace: true });
    }
    return (
        <aside id="menu-funcionario" className={`sidebar-funcionario ${menuAberto ? "aberta" : ""}`}>
            <div className="sidebar-funcionario-marca">
                <Logo />
                <span className="sidebar-marca-legenda">ÁREA OPERACIONAL</span>
                <button type="button" className="sidebar-funcionario-fechar" aria-label="Fechar menu" onClick={fecharMenu}><X size={24} /></button>
            </div>
            <div className="sidebar-funcionario-identificacao">
                <div className="sidebar-funcionario-simbolo"><Briefcase size={24} /></div>
                <div><strong>{usuario?.nome}</strong><span>{usuario?.cargo || "Colaborador"}</span></div>
            </div>
            <nav className="sidebar-funcionario-menu" aria-label="Menu operacional">
                <span className="sidebar-funcionario-etiqueta">GESTÃO OPERACIONAL</span>
                {menuFuncionario.map((item) => {
                    const Icone = item.icone;
                    return (
                        <NavLink key={item.caminho} to={item.caminho} end={item.exato} onClick={fecharMenu} className={({ isActive }) => `sidebar-funcionario-link ${isActive ? "ativo" : ""}`}>
                            <Icone size={20} /><span>{item.nome}</span><ChevronRight size={15} className="sidebar-funcionario-seta" />
                        </NavLink>
                    );
                })}
            </nav>
            <div className="sidebar-funcionario-acoes">
                <span className="sidebar-funcionario-etiqueta">ACESSO E SEGURANÇA</span>
                <Link to="/" className="sidebar-funcionario-link" onClick={fecharMenu}><Globe size={20} /><span>Voltar ao site</span></Link>
                <button type="button" className="sidebar-funcionario-link sidebar-funcionario-sair" onClick={sairDaConta}><LogOut size={20} /><span>Sair da conta</span></button>
            </div>
            <div className="sidebar-funcionario-rodape"><strong>YM BARBER CONCEPT</strong><span>Estilo, tecnologia e excelência.</span><small>Área operacional · SENAI</small></div>
        </aside>
    );
}
export default SidebarFuncionario;
