import { Link } from "react-router-dom";
import { Menu, CalendarDays, ChevronDown, Scissors } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

function HeaderBarbeiro({ abrirMenu, menuAberto = false }) {
    const { usuario } = useAuth();
    const iniciais = (usuario?.nome || "Barbeiro").split(" ").filter(Boolean).slice(0, 2).map((nome) => nome[0].toUpperCase()).join("");
    const dataAtual = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return (
        <header className="header-barbeiro">
            <div className="header-barbeiro-esquerda">
                <button type="button" className="botao-menu-barbeiro" onClick={abrirMenu} aria-label="Abrir menu profissional" aria-expanded={menuAberto} aria-controls="sidebar-barbeiro"><Menu size={24} /></button>
                <div className="header-barbeiro-titulo">
                    <Scissors size={23} />
                    <div><strong>Área profissional</strong><span>Gestão de atendimentos</span></div>
                </div>
            </div>
            <div className="header-barbeiro-direita">
                <div className="header-barbeiro-data"><CalendarDays size={18} /><span>{dataAtual}</span></div>
                <Link to="/barbeiro/perfil" className="header-barbeiro-perfil" aria-label="Acessar meu perfil profissional">
                    <div className="avatar-barbeiro">{iniciais}</div>
                    <div className="header-barbeiro-usuario"><strong>{usuario?.nome || "Barbeiro"}</strong><span>Profissional YM</span></div>
                    <ChevronDown size={17} className="header-barbeiro-seta" aria-hidden="true" />
                </Link>
            </div>
        </header>
    );
}
export default HeaderBarbeiro;
