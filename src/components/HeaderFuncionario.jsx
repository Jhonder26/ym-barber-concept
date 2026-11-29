import { Link } from "react-router-dom";
import { Menu, CalendarDays, Briefcase, ChevronDown } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

function HeaderFuncionario({ abrirMenu, menuAberto = false }) {
    const { usuario } = useAuth();
    const iniciais = (usuario?.nome || "YM").split(" ").filter(Boolean).slice(0, 2).map((parte) => parte[0].toUpperCase()).join("");
    const dataAtual = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return (
        <header className="header-funcionario">
            <div className="header-funcionario-esquerda">
                <button type="button" className="botao-menu-funcionario" onClick={abrirMenu} aria-label="Abrir menu operacional" aria-expanded={menuAberto} aria-controls="menu-funcionario"><Menu size={26} /></button>
                <div className="header-funcionario-titulo"><Briefcase size={27} /><div><strong>Área operacional</strong><span>Gestão e atendimento</span></div></div>
            </div>
            <div className="header-funcionario-direita">
                <div className="header-funcionario-data"><CalendarDays size={19} /><span>{dataAtual}</span></div>
                <Link to="/funcionario/perfil" className="header-funcionario-perfil" aria-label="Acessar meu perfil">
                    <div className="avatar-funcionario">{iniciais}</div>
                    <div className="header-funcionario-usuario"><strong>{usuario?.nome}</strong><span>{usuario?.cargo || "Colaborador"}</span></div>
                    <ChevronDown size={17} className="header-funcionario-seta" />
                </Link>
            </div>
        </header>
    );
}
export default HeaderFuncionario;
