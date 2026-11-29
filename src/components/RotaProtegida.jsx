import {
  Navigate,
  Outlet,
  useLocation
} from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';

const rotasPorPerfil = {
  cliente: '/cliente',
  barbeiro: '/barbeiro',
  funcionario: '/funcionario',
  admin: '/admin'
};

function RotaProtegida({ perfis = [] }) {

  const {
    usuario,
    autenticado,
    possuiPerfil
  } = useAuth();

  const location = useLocation();

  // Verifica se existe uma sessão ativa

  if (!autenticado || !usuario) {

    return (
      <Navigate
        to="/login"
        state={{ origem: location.pathname }}
        replace
      />
    );

  }

  // Verifica se o perfil possui permissão

  if (
    perfis.length > 0 &&
    !possuiPerfil(...perfis)
  ) {

    const rotaPermitida =
      rotasPorPerfil[usuario.perfil] || '/';

    return (
      <Navigate
        to={rotaPermitida}
        replace
      />
    );

  }

  // Permite o acesso ao conteúdo autorizado

  return <Outlet />;

}

export default RotaProtegida;
