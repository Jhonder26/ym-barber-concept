/* ========================================
   YM BARBER CONCEPT
   Layout principal da área do cliente
======================================== */

import { useState, useEffect } from 'react';

import {
  Outlet,
  useLocation
} from 'react-router-dom';

import SidebarCliente from '../components/SidebarCliente';

import HeaderCliente from '../components/HeaderCliente';

function LayoutCliente() {

  // Estado do menu lateral

  const [menuAberto, setMenuAberto] =
    useState(false);

  const location = useLocation();

  // Abrir menu lateral

  function abrirMenu() {
    setMenuAberto(true);
  }

  // Fechar menu lateral

  function fecharMenu() {
    setMenuAberto(false);
  }

  // Posicionar a página ao navegar

  useEffect(() => {

    window.scrollTo({
      top: 0,
      behavior: 'auto'
    });

  }, [location.pathname]);

  // Fechar menu com a tecla Escape

  useEffect(() => {

    function tratarTecla(event) {

      if (event.key === 'Escape') {
        setMenuAberto(false);
      }

    }

    window.addEventListener(
      'keydown',
      tratarTecla
    );

    return () => {

      window.removeEventListener(
        'keydown',
        tratarTecla
      );

    };

  }, []);

  return (
    <div className="layout-cliente">

      {/* Fundo do menu em dispositivos móveis */}

      {menuAberto && (

        <button
          type="button"
          className="overlay-cliente"
          aria-label="Fechar menu lateral"
          onClick={fecharMenu}
        />

      )}

      {/* Menu lateral */}

      <SidebarCliente
        menuAberto={menuAberto}
        fecharMenu={fecharMenu}
      />

      {/* Área principal */}

      <div className="cliente-area-principal">

        {/* Cabeçalho */}

        <HeaderCliente
          abrirMenu={abrirMenu}
          menuAberto={menuAberto}
        />

        {/* Conteúdo dinâmico */}

        <main
          className="cliente-conteudo"
          id="conteudo-cliente"
        >

          <Outlet />

        </main>

        {/* Rodapé do painel */}

        <footer className="cliente-rodape">

          <p>
            © {new Date().getFullYear()}
            {' '}YM Barber Concept.
            Todos os direitos reservados.
          </p>

          <span>
            Estilo, tecnologia e excelência.
          </span>

        </footer>

      </div>

    </div>
  );
}

export default LayoutCliente;
