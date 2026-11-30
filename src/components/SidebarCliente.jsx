
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Scissors,
  History,
  Receipt,
  Coffee,
  UserRound,
  Globe,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Logo from './Logo';

const menuCliente = [
  { id: 1, titulo: 'Visão geral', rota: '/cliente', icone: LayoutDashboard, exato: true },
  { id: 2, titulo: 'Meus agendamentos', rota: '/cliente/agendamentos', icone: CalendarDays },
  { id: 7, titulo: 'Nossos barbeiros', rota: '/cliente/barbeiros', icone: Scissors },
  { id: 3, titulo: 'Histórico de serviços', rota: '/cliente/historico', icone: History },
  { id: 4, titulo: 'Minha comanda', rota: '/cliente/comanda', icone: Receipt },
  { id: 5, titulo: 'Autoatendimento', rota: '/cliente/autoatendimento', icone: Coffee },
  { id: 6, titulo: 'Meu perfil', rota: '/cliente/perfil', icone: UserRound }
];

function SidebarCliente({ menuAberto = false, fecharMenu = () => {} }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function sairDaConta() {
    logout();
    fecharMenu();
    navigate('/login', { replace: true });
  }

  return (
    <aside
      id="sidebar-cliente"
      className={`sidebar-cliente ${menuAberto ? 'aberta' : ''}`}
    >
      <div className="sidebar-cliente-marca">
        <Logo />

        <span className="sidebar-marca-legenda">
          EXPERIÊNCIA DO CLIENTE
        </span>

        <button
          type="button"
          className="sidebar-fechar"
          aria-label="Fechar menu"
          onClick={fecharMenu}
        >
          <X size={24} />
        </button>
      </div>

      <div className="sidebar-cliente-menu">
        <span className="sidebar-etiqueta">
          ÁREA DO CLIENTE
        </span>

        <nav aria-label="Menu do cliente">
          {menuCliente.map(item => {
            const Icone = item.icone;

            return (
              <NavLink
                key={item.id}
                to={item.rota}
                end={item.exato}
                onClick={fecharMenu}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'ativo' : ''}`
                }
              >
                <Icone size={21} />
                <span>{item.titulo}</span>
                <ChevronRight
                  size={16}
                  className="sidebar-seta"
                />
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-cliente-acoes">
        <Link
          to="/"
          className="sidebar-link"
          onClick={fecharMenu}
        >
          <Globe size={21} />
          <span>Voltar ao site</span>
        </Link>

        <button
          type="button"
          className="sidebar-link sidebar-sair"
          onClick={sairDaConta}
        >
          <LogOut size={21} />
          <span>Sair da conta</span>
        </button>
      </div>

      <div className="sidebar-cliente-rodape">
        <p>Estilo, tecnologia e excelência.</p>
        <span>
          YM Barber Concept © {new Date().getFullYear()}
        </span>
      </div>
    </aside>
  );
}

export default SidebarCliente;
