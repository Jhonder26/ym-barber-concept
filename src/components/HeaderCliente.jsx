import { Link } from 'react-router-dom';
import { Menu, CalendarDays, ChevronDown, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

function HeaderCliente({ abrirMenu, menuAberto = false }) {
  const { usuario } = useAuth();

  function obterIniciais(nome) {
    if (!nome?.trim()) return '';
    const partes = nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  const iniciais = obterIniciais(usuario?.nome);
  const dataAtual = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <header className="header-cliente">
      <div className="header-cliente-esquerda">
        <button type="button" className="botao-menu-cliente" onClick={abrirMenu}
          aria-label="Abrir menu do cliente" aria-expanded={menuAberto} aria-controls="sidebar-cliente">
          <Menu size={26} />
        </button>
        <div className="header-cliente-titulo">
          <h2>Área do Cliente</h2>
          <p>Bem-vindo à YM Barber Concept</p>
        </div>
      </div>
      <div className="header-cliente-direita">
        <div className="header-cliente-data">
          <CalendarDays size={19} /><span>{dataAtual}</span>
        </div>
        <Link to="/cliente/perfil" className="header-cliente-perfil" aria-label="Acessar meu perfil">
          <div className="avatar-cliente">
            {iniciais ? <span>{iniciais}</span> : <UserRound size={23} />}
          </div>
          <div className="header-cliente-usuario">
            <strong>{usuario?.nome || 'Cliente'}</strong>
            <span>Cliente</span>
          </div>
          <ChevronDown size={18} className="header-perfil-seta" />
        </Link>
      </div>
    </header>
  );
}
export default HeaderCliente;
