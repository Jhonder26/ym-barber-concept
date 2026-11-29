import { useState } from 'react';

import {
  Link,
  Navigate
} from 'react-router-dom';

import {
  UserPlus,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  ShieldCheck
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';

const caminhoImagens = `${import.meta.env.BASE_URL}imagens/`;

const formularioInicial = {
  nome: '',
  email: '',
  telefone: '',
  senha: '',
  confirmarSenha: ''
};

function Cadastro() {

  const { cadastrarCliente, autenticado } = useAuth();

  const [formulario, setFormulario] =
    useState(formularioInicial);

  const [erros, setErros] = useState({});

  const [mostrarSenha, setMostrarSenha] =
    useState(false);

  const [mostrarConfirmacao, setMostrarConfirmacao] =
    useState(false);

  const [aceite, setAceite] = useState(false);

  const [sucesso, setSucesso] = useState(false);

  const [erroGeral, setErroGeral] = useState('');

  function atualizarCampo(evento) {

    const { name, value } = evento.target;

    setFormulario(anterior => ({
      ...anterior,
      [name]: value
    }));

    setErros(anterior => ({
      ...anterior,
      [name]: ''
    }));

    setErroGeral('');

  }

  function validarFormulario() {

    const novosErros = {};

    if (formulario.nome.trim().length < 3) {

      novosErros.nome =
        'Informe seu nome completo.';

    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formulario.email.trim()
      )
    ) {

      novosErros.email =
        'Informe um e-mail válido.';

    }

    const telefone =
      formulario.telefone.replace(/\D/g, '');

    if (![10, 11].includes(telefone.length)) {

      novosErros.telefone =
        'Informe um telefone válido com DDD.';

    }

    if (formulario.senha.length < 8) {

      novosErros.senha =
        'A senha deve possuir pelo menos 8 caracteres.';

    }

    if (
      !formulario.confirmarSenha ||
      formulario.senha !== formulario.confirmarSenha
    ) {

      novosErros.confirmarSenha =
        'As senhas devem ser iguais.';

    }

    if (!aceite) {

      novosErros.aceite =
        'Confirme que compreende o caráter demonstrativo do sistema.';

    }

    setErros(novosErros);

    return Object.keys(novosErros).length === 0;

  }

  function realizarCadastro(evento) {

    evento.preventDefault();

    setErroGeral('');

    if (!validarFormulario()) {

      return;

    }

    const resultado = cadastrarCliente({

      nome: formulario.nome,

      email: formulario.email,

      telefone: formulario.telefone,

      senha: formulario.senha

    });

    if (!resultado.sucesso) {

      setErroGeral(resultado.mensagem);

      return;

    }

    setFormulario(formularioInicial);

    setErros({});

    setAceite(false);

    setSucesso(true);

  }

  if (autenticado) {

    return <Navigate to="/login" replace />;

  }

  return (

    <div className="pagina-cadastro">

      {/* Apresentação da marca */}

      <section className="cadastro-apresentacao">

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

        <div className="cadastro-apresentacao-texto">

          <span className="etiqueta-secao">
            UMA EXPERIÊNCIA EXCLUSIVA
          </span>

          <h2>Faça parte da nossa experiência.</h2>

          <p>
            Crie sua conta e tenha acesso a uma
            nova forma de cuidar do seu estilo.
          </p>

          <div className="cadastro-beneficios">

            <p>
              <CheckCircle size={20} />
              Agendamento digital de serviços
            </p>

            <p>
              <CheckCircle size={20} />
              Histórico de atendimentos
            </p>

            <p>
              <CheckCircle size={20} />
              Escolha do seu barbeiro
            </p>

            <p>
              <CheckCircle size={20} />
              Autoatendimento inteligente
            </p>

          </div>

        </div>

      </section>

      {/* Área do formulário */}

      <section className="cadastro-area-formulario">

        <div className="cadastro-container">

          <Link to="/login" className="voltar-inicio">

            <ArrowLeft size={18} />

            Voltar para o login

          </Link>

          {sucesso ? (

            <div className="cadastro-sucesso" role="status">

              <CheckCircle size={65} />

              <h2>Cadastro realizado com sucesso!</h2>

              <p>
                Sua conta foi criada.
                Agora você pode acessar nossa plataforma.
              </p>

              <Link
                to="/login"
                className="botao-primario"
              >
                Acessar minha conta
              </Link>

            </div>

          ) : (

            <>

              <div className="login-titulo">

                <div className="login-icone">

                  <UserPlus size={30} />

                </div>

                <span className="etiqueta-secao">
                  SEU ESTILO COMEÇA AQUI
                </span>

                <h2>Crie sua conta</h2>

                <p>
                  Preencha seus dados para começar.
                </p>

              </div>

              {erroGeral && (

                <div className="mensagem-erro" role="alert">

                  <AlertCircle size={22} />

                  <span>{erroGeral}</span>

                </div>

              )}

              <form onSubmit={realizarCadastro} noValidate>

                {/* Nome completo */}

                <div className="campo-formulario">

                  <label htmlFor="nome">
                    Nome completo *
                  </label>

                  <div className="campo-com-icone">

                    <UserRound size={20} />

                    <input
                      id="nome"
                      name="nome"
                      type="text"
                      autoComplete="name"
                      placeholder="Digite seu nome completo"
                      value={formulario.nome}
                      onChange={atualizarCampo}
                      required
                      aria-invalid={Boolean(erros.nome)}
                    />

                  </div>

                  {erros.nome && (

                    <span className="erro-campo" role="alert">
                      {erros.nome}
                    </span>

                  )}

                </div>

                {/* E-mail */}

                <div className="campo-formulario">

                  <label htmlFor="email">
                    E-mail *
                  </label>

                  <div className="campo-com-icone">

                    <Mail size={20} />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="seuemail@exemplo.com"
                      value={formulario.email}
                      onChange={atualizarCampo}
                      required
                      aria-invalid={Boolean(erros.email)}
                    />

                  </div>

                  {erros.email && (

                    <span className="erro-campo" role="alert">
                      {erros.email}
                    </span>

                  )}

                </div>

                {/* Telefone */}

                <div className="campo-formulario">

                  <label htmlFor="telefone">
                    Telefone *
                  </label>

                  <div className="campo-com-icone">

                    <Phone size={20} />

                    <input
                      id="telefone"
                      name="telefone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="(21) 99999-9999"
                      value={formulario.telefone}
                      onChange={atualizarCampo}
                      required
                      aria-invalid={Boolean(erros.telefone)}
                    />

                  </div>

                  {erros.telefone && (

                    <span className="erro-campo" role="alert">
                      {erros.telefone}
                    </span>

                  )}

                </div>

                {/* Senha */}

                <div className="campo-formulario">

                  <label htmlFor="senha">
                    Senha *
                  </label>

                  <div className="campo-com-icone">

                    <LockKeyhole size={20} />

                    <input
                      id="senha"
                      name="senha"
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Mínimo de 8 caracteres"
                      value={formulario.senha}
                      onChange={atualizarCampo}
                      required
                      aria-invalid={Boolean(erros.senha)}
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

                  {erros.senha && (

                    <span className="erro-campo" role="alert">
                      {erros.senha}
                    </span>

                  )}

                </div>

                {/* Confirmação da senha */}

                <div className="campo-formulario">

                  <label htmlFor="confirmarSenha">
                    Confirmar senha *
                  </label>

                  <div className="campo-com-icone">

                    <LockKeyhole size={20} />

                    <input
                      id="confirmarSenha"
                      name="confirmarSenha"
                      type={
                        mostrarConfirmacao
                          ? 'text'
                          : 'password'
                      }
                      autoComplete="new-password"
                      placeholder="Digite novamente sua senha"
                      value={formulario.confirmarSenha}
                      onChange={atualizarCampo}
                      required
                      aria-invalid={
                        Boolean(erros.confirmarSenha)
                      }
                    />

                    <button
                      type="button"
                      className="botao-mostrar-senha"
                      aria-label={
                        mostrarConfirmacao
                          ? 'Ocultar confirmação'
                          : 'Mostrar confirmação'
                      }
                      aria-pressed={mostrarConfirmacao}
                      onClick={() =>
                        setMostrarConfirmacao(
                          !mostrarConfirmacao
                        )
                      }
                    >

                      {mostrarConfirmacao
                        ? <EyeOff size={20} />
                        : <Eye size={20} />}

                    </button>

                  </div>

                  {erros.confirmarSenha && (

                    <span className="erro-campo" role="alert">
                      {erros.confirmarSenha}
                    </span>

                  )}

                </div>

                {/* Aceite acadêmico */}

                <div className="cadastro-aceite">

                  <label>

                    <input
                      type="checkbox"
                      checked={aceite}
                      onChange={evento => {

                        setAceite(evento.target.checked);

                        setErros(anterior => ({
                          ...anterior,
                          aceite: ''
                        }));

                      }}
                      required
                    />

                    <span>
                      Compreendo que este é um sistema
                      acadêmico demonstrativo e utilizarei
                      apenas dados fictícios.
                    </span>

                  </label>

                  {erros.aceite && (

                    <span className="erro-campo" role="alert">
                      {erros.aceite}
                    </span>

                  )}

                </div>

                <button
                  type="submit"
                  className="botao-primario botao-cadastro"
                >

                  <UserPlus size={20} />

                  Criar minha conta

                </button>

              </form>

              <div className="login-cadastro">

                <p>Já possui uma conta?</p>

                <Link to="/login">
                  Fazer login
                </Link>

              </div>

              <div className="login-aviso">

                <ShieldCheck size={20} />

                <p>
                  Ambiente acadêmico.
                  Não utilize informações pessoais reais.
                </p>

              </div>

            </>

          )}

        </div>

      </section>

    </div>

  );

}

export default Cadastro;