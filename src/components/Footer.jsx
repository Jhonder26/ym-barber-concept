import { Link } from 'react-router-dom';
import {
  Camera as Instagram,
  Globe as Facebook,
  MapPin,
  Phone,
  Mail,
  Clock
} from 'lucide-react';

import Logo from './Logo';

function Footer() {
  return (
    <footer className="rodape">

      <div className="rodape-container">

        <div className="rodape-marca">

          <Logo />

          <p>
            Estilo, tecnologia e excelência.
            Uma experiência exclusiva de cuidado,
            conforto e inovação.
          </p>

          <div className="redes-sociais">

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={20} />
            </a>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <Facebook size={20} />
            </a>

          </div>

        </div>

        <div className="rodape-links">

          <h3>Navegação</h3>

          <Link to="/">Início</Link>
          <Link to="/servicos">Serviços</Link>
          <Link to="/barbeiros">Nossos barbeiros</Link>
          <Link to="/sobre">Sobre nós</Link>
          <Link to="/contato">Contato</Link>
          <Link to="/agendamento">Agendamento</Link>

        </div>

        <div className="rodape-contato">

          <h3>Contato</h3>

          <p>
            <MapPin size={18} />
            Rio de Janeiro - RJ, Brasil
          </p>

          <p>
            <Phone size={18} />
            (21) 00000-0000
          </p>

          <p>
            <Mail size={18} />
            contato@ymbarber.example
          </p>

        </div>

        <div className="rodape-horarios">

          <h3>Horário de funcionamento</h3>

          <p>
            <Clock size={18} />
            Segunda a sexta
          </p>

          <span>09h às 20h</span>

          <p>Sábado</p>

          <span>09h às 18h</span>

          <p>Domingo</p>

          <span>Fechado</span>

        </div>

      </div>

      <div className="rodape-inferior">

        <p>
          © {new Date().getFullYear()} YM Barber Concept.
          Todos os direitos reservados.
        </p>

        <p>
          Projeto acadêmico — SENAI
        </p>

      </div>

    </footer>
  );
}

export default Footer;
