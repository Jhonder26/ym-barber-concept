import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, UserRound, CalendarDays } from 'lucide-react';
import Logo from './Logo';

function Header() {
  const [menuAberto, setMenuAberto] = useState(false);

  function fecharMenu() {
    setMenuAberto(false);
  }

  return (
    <header className="cabecalho">
      <div className="cabecalho-container">

        <Logo />

        <button
          type="button"
          className="botao-menu"
          onClick={() => setMenuAberto(!menuAberto)}
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          aria-controls="menu-principal"
        >
          {menuAberto ? <X /> : <Menu />}
        </button>

        <nav
          id="menu-principal"
          aria-label="Navegação principal"
          className={`navegacao ${menuAberto ? 'aberta' : ''}`}
        >
          <NavLink to="/" end onClick={fecharMenu}>
            Início
          </NavLink>

          <NavLink to="/servicos" onClick={fecharMenu}>
            Serviços
          </NavLink>

          <NavLink to="/barbeiros" onClick={fecharMenu}>
            Barbeiros
          </NavLink>

          <NavLink to="/sobre" onClick={fecharMenu}>
            Sobre nós
          </NavLink>

          <NavLink to="/contato" onClick={fecharMenu}>
            Contato
          </NavLink>

          <NavLink
            to="/login"
            className="botao-entrar"
            onClick={fecharMenu}
          >
            <UserRound size={17} />
            Entrar
          </NavLink>

          <NavLink
            to="/agendamento"
            className="botao-agendar"
            onClick={fecharMenu}
          >
            <CalendarDays size={17} />
            Agendar
          </NavLink>
        </nav>

      </div>
    </header>
  );
}

export default Header;
