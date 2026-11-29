import { useState } from 'react';

import {
  Link,
  useNavigate,
  Navigate
} from 'react-router-dom';

import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  ShieldCheck,
  ArrowLeft
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';

const rotasPorPerfil = {
  cliente: '/cliente',
  barbeiro: '/barbeiro',
  funcionario: '/funcionario',
  admin: '/admin'
};

const caminhoImagens = `${import.meta.env.BASE_URL}imagens/`;

function Login() {

  const navigate = useNavigate();

  const { login, usuario, autenticado } = useAuth();

  const [identificador, setIdentificador] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');

  function realizarLogin(evento) {

    evento.preventDefault();

    setErro('');

    if (!identificador.trim() || !senha) {

      setErro('Preencha todos os campos obrigatórios.');

      return;

    }

    const resultado = login(identificador, senha);

    if (!resultado.sucesso) {

      setErro(resultado.mensagem);

      return;

    }

    const rota = rotasPorPerfil[resultado.usuario.perfil] || '/';

    navigate(rota, { replace: true });

  }

  if (autenticado && usuario) {

    return (
      <Navigate
        to={rotasPorPerfil[usuario.perfil] || '/'}
        replace
      />
    );

  }

  return (
    <div className="pagina-login">

      <section className="login-apresentacao">

        <img
          className="auth-imagem-fundo"
          src={`${caminhoImagens}ambientes/barbearia-principal.webp`}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />

        <div className="auth-overlay" />

        <div className="login-marca">

          <img
            className="auth-logo"
            src={`${caminhoImagens}identidade/logo-oficial.webp`}
            alt="YM Barber Concept"
          />

          <h1>YM Barber Concept</h1>

          <p>Estilo, tecnologia e excelência.</p>

        </div>

        <div className="login-apresentacao-texto">

          <span className="etiqueta-secao">
            YM EXPERIENCE
          </span>

          <h2>Bem-vindo à sua experiência digital.</h2>

          <p>
            Uma plataforma integrada para clientes,
            barbeiros, colaboradores e administração.
          </p>

          <div className="login-seguranca">

            <ShieldCheck size={24} />

            <span>
              Ambiente acadêmico demonstrativo
            </span>

          </div>

        </div>

      </section>

      <section className="login-area-formulario">

        <div className="login-container">

          <Link to="/" className="voltar-inicio">

            <ArrowLeft size={18} />

            Voltar ao início

          </Link>

          <div className="login-titulo">

            <div className="login-icone">
              <UserRound size={30} />
            </div>

            <span className="etiqueta-secao">
              ACESSO À PLATAFORMA
            </span>

            <h2>Acesse sua conta</h2>

            <p>
              Informe suas credenciais para continuar.
            </p>

          </div>

          {erro && (

            <div className="mensagem-erro" role="alert">

              <AlertCircle size={22} />

              <span>{erro}</span>

            </div>

          )}

          <form onSubmit={realizarLogin} noValidate>

            <div className="campo-formulario">

              <label htmlFor="identificador">
                E-mail ou código de acesso
              </label>

              <div className="campo-com-icone">

                <UserRound size={20} />

                <input
                  id="identificador"
                  type="text"
                  autoComplete="username"
                  placeholder="Digite seu e-mail ou código"
                  value={identificador}
                  onChange={evento => {
                    setIdentificador(evento.target.value);
                    setErro('');
                  }}
                  required
                />

              </div>

            </div>

            <div className="campo-formulario">

              <label htmlFor="senha">Senha</label>

              <div className="campo-com-icone">

                <LockKeyhole size={20} />

                <input
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={evento => {
                    setSenha(evento.target.value);
                    setErro('');
                  }}
                  required
                />

                <button
                  type="button"
                  className="botao-mostrar-senha"
                  aria-label={
                    mostrarSenha
                      ? 'Ocultar senha'
                      : 'Mostrar senha'
                  }
                  aria-pressed={mostrarSenha}
                  onClick={() =>
                    setMostrarSenha(!mostrarSenha)
                  }
                >

                  {mostrarSenha
                    ? <EyeOff size={20} />
                    : <Eye size={20} />}

                </button>

              </div>

            </div>

            <button
              type="submit"
              className="botao-primario botao-login"
            >

              <LogIn size={20} />

              Entrar no sistema

            </button>

          </form>

          <div className="login-cadastro">

            <p>Ainda não possui uma conta?</p>

            <Link to="/cadastro">
              Criar conta de cliente
            </Link>

          </div>

          <div className="login-aviso">

            <ShieldCheck size={20} />

            <p>
              Sistema desenvolvido para fins acadêmicos.
              Utilize somente credenciais demonstrativas.
            </p>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Login;