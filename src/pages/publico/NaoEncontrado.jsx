import { Link } from 'react-router-dom';

import {
  Scissors,
  Home,
  ArrowLeft
} from 'lucide-react';

function NaoEncontrado() {

  return (
    <section className="pagina-404">

      <div className="conteudo-404">

        <div className="icone-404">
          <Scissors size={65} strokeWidth={1.3} />
        </div>

        <span className="codigo-404">404</span>

        <h1>Página não encontrada</h1>

        <p>
          A página que você está procurando
          não existe ou foi removida.
        </p>

        <p>
          Continue navegando e descubra
          a experiência YM Barber Concept.
        </p>

        <div className="botoes-404">

          <Link
            to="/"
            className="botao-primario"
          >
            <Home size={20} />
            Voltar ao início
          </Link>

          <Link
            to="/servicos"
            className="botao-secundario"
          >
            <ArrowLeft size={20} />
            Conhecer serviços
          </Link>

        </div>

      </div>

    </section>
  );
}

export default NaoEncontrado;
