import { Link } from 'react-router-dom';

function Logo() {
  return (
    <Link
      to="/"
      className="logo"
      aria-label="YM Barber Concept - Página inicial"
    >
      <img
        src={`${import.meta.env.BASE_URL}imagens/identidade/logo-oficial.webp`}
        alt="YM Barber Concept"
        className="logo-oficial"
        width="100"
        height="100"
      />
    </Link>
  );
}

export default Logo;