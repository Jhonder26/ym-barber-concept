/* ========================================
   YM BARBER CONCEPT
   Gerenciamento do perfil do cliente
======================================== */

import { useState } from 'react';

import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  CalendarDays,
  Fingerprint,
  RotateCcw
} from 'lucide-react';

import {
  useAuth
} from '../../contexts/AuthContext';

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

function obterIniciais(nome) {

  const partes = String(nome || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) {
    return 'YM';
  }

  if (partes.length === 1) {
    return partes[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    partes[0][0] +
    partes[partes.length - 1][0]
  ).toUpperCase();

}

function formatarDataCadastro(valor) {

  if (!valor) {
    return 'Não informado';
  }

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return 'Não informado';
  }

  return data.toLocaleDateString('pt-BR');

}

function formatarTelefone(valor) {

  const numeros = valor
    .replace(/\D/g, '')
    .slice(0, 11);

  if (numeros.length <= 2) {
    return numeros;
  }

  if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  }

  const tamanhoPrefixo =
    numeros.length === 11 ? 5 : 4;

  return (
    `(${numeros.slice(0, 2)}) ` +
    `${numeros.slice(2, 2 + tamanhoPrefixo)}-` +
    numeros.slice(2 + tamanhoPrefixo)
  );

}

// ========================================
// COMPONENTE DE SENHA REUTILIZÁVEL
// ========================================

function CampoSenha({
  id,
  titulo,
  valor,
  aoAlterar,
  erro,
  autoComplete
}) {

  const [visivel, setVisivel] =
    useState(false);

  return (
    <div className="campo-formulario">

      <label htmlFor={id}>

        {titulo}

      </label>

      <div className="campo-com-icone">

        <LockKeyhole size={19} />

        <input
          id={id}
          type={visivel ? 'text' : 'password'}
          value={valor}
          autoComplete={autoComplete}
          placeholder="Digite sua senha"
          aria-invalid={Boolean(erro)}
          aria-describedby={
            erro ? `${id}-erro` : undefined
          }
          onChange={event =>
            aoAlterar(event.target.value)
          }
        />

        <button
          type="button"
          className="botao-mostrar-senha"
          aria-label={
            `${visivel ? 'Ocultar' : 'Mostrar'} ${titulo.toLowerCase()}`
          }
          aria-pressed={visivel}
          onClick={() =>
            setVisivel(anterior => !anterior)
          }
        >

          {visivel
            ? <EyeOff size={20} />
            : <Eye size={20} />}

        </button>

      </div>

      {erro && (

        <span
          id={`${id}-erro`}
          className="erro-campo"
        >

          {erro}

        </span>

      )}

    </div>
  );

}

// ========================================
// PÁGINA DO PERFIL
// ========================================

function PerfilCliente() {

  const {
    usuario,
    atualizarPerfil,
    alterarSenha
  } = useAuth();

  // Dados pessoais

  const [formulario, setFormulario] =
    useState({

      nome: usuario?.nome || '',

      email: usuario?.email || '',

      telefone: usuario?.telefone || ''

    });

  // Dados da senha

  const [senhas, setSenhas] =
    useState({

      senhaAtual: '',

      novaSenha: '',

      confirmarSenha: ''

    });

  // Mensagens e validações

  const [errosPerfil, setErrosPerfil] =
    useState({});

  const [errosSenha, setErrosSenha] =
    useState({});

  const [mensagemPerfil,
    setMensagemPerfil] = useState('');

  const [erroPerfil,
    setErroPerfil] = useState('');

  const [mensagemSenha,
    setMensagemSenha] = useState('');

  const [erroSenha,
    setErroSenha] = useState('');

  // Verificar alterações nos dados

  const dadosAlterados =

    formulario.nome !== usuario?.nome ||

    formulario.email !== usuario?.email ||

    formulario.telefone !==
      (usuario?.telefone || '');

  // ======================================
  // ALTERAR CAMPOS DO PERFIL
  // ======================================

  function alterarCampo(campo, valor) {

    setFormulario(anterior => ({

      ...anterior,

      [campo]: campo === 'telefone'
        ? formatarTelefone(valor)
        : valor

    }));

    setErrosPerfil(anterior => ({

      ...anterior,

      [campo]: ''

    }));

    setMensagemPerfil('');
    setErroPerfil('');

  }

  // ======================================
  // VALIDAR DADOS PESSOAIS
  // ======================================

  function validarPerfil() {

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

    const telefoneNumerico =
      formulario.telefone.replace(/\D/g, '');

    if (
      ![10, 11].includes(
        telefoneNumerico.length
      )
    ) {

      novosErros.telefone =
        'Informe um telefone válido com DDD.';

    }

    setErrosPerfil(novosErros);

    return Object.keys(novosErros).length === 0;

  }

  // ======================================
  // SALVAR DADOS PESSOAIS
  // ======================================

  function salvarPerfil(event) {

    event.preventDefault();

    setMensagemPerfil('');
    setErroPerfil('');

    if (!validarPerfil()) {
      return;
    }

    const dados = {

      nome: formulario.nome.trim(),

      email: formulario.email
        .trim()
        .toLowerCase(),

      telefone: formulario.telefone.trim()

    };

    const resultado = atualizarPerfil(dados);

    if (!resultado.sucesso) {

      setErroPerfil(resultado.mensagem);

      return;

    }

    setFormulario(dados);

    setMensagemPerfil(resultado.mensagem);

  }

  // Restaurar dados cadastrados

  function restaurarPerfil() {

    setFormulario({

      nome: usuario?.nome || '',

      email: usuario?.email || '',

      telefone: usuario?.telefone || ''

    });

    setErrosPerfil({});
    setMensagemPerfil('');
    setErroPerfil('');

  }

  // ======================================
  // ALTERAR CAMPOS DE SENHA
  // ======================================

  function alterarCampoSenha(campo, valor) {

    setSenhas(anterior => ({

      ...anterior,

      [campo]: valor

    }));

    setErrosSenha(anterior => ({

      ...anterior,

      [campo]: ''

    }));

    setMensagemSenha('');
    setErroSenha('');

  }

  // ======================================
  // VALIDAR NOVA SENHA
  // ======================================

  function validarSenhas() {

    const novosErros = {};

    if (!senhas.senhaAtual) {

      novosErros.senhaAtual =
        'Informe sua senha atual.';

    }

    if (senhas.novaSenha.length < 8) {

      novosErros.novaSenha =
        'A senha deve possuir pelo menos 8 caracteres.';

    } else if (
      senhas.novaSenha === senhas.senhaAtual
    ) {

      novosErros.novaSenha =
        'A nova senha deve ser diferente da atual.';

    }

    if (!senhas.confirmarSenha) {

      novosErros.confirmarSenha =
        'Confirme sua nova senha.';

    } else if (
      senhas.novaSenha !== senhas.confirmarSenha
    ) {

      novosErros.confirmarSenha =
        'As senhas não coincidem.';

    }

    setErrosSenha(novosErros);

    return Object.keys(novosErros).length === 0;

  }

  // ======================================
  // SALVAR NOVA SENHA
  // ======================================

  function salvarSenha(event) {

    event.preventDefault();

    setMensagemSenha('');
    setErroSenha('');

    if (!validarSenhas()) {
      return;
    }

    const resultado = alterarSenha(

      senhas.senhaAtual,

      senhas.novaSenha,

      senhas.confirmarSenha

    );

    if (!resultado.sucesso) {

      setErroSenha(resultado.mensagem);

      return;

    }

    setSenhas({

      senhaAtual: '',

      novaSenha: '',

      confirmarSenha: ''

    });

    setErrosSenha({});

    setMensagemSenha(resultado.mensagem);

  }

  // ======================================
  // INTERFACE DO PERFIL
  // ======================================

  return (
    <div className="pagina-perfil-cliente">

      {/* Cabeçalho */}

      <section className="cliente-boas-vindas">

        <div>

          <span className="etiqueta-secao">

            MINHA CONTA

          </span>

          <h1>Meu perfil</h1>

          <p>
            Gerencie suas informações pessoais
            e a segurança da sua conta.
          </p>

        </div>

      </section>

      <div className="grade-perfil-cliente">

        {/* Identificação do cliente */}

        <aside className="perfil-identificacao">

          <div className="perfil-avatar">

            {obterIniciais(usuario?.nome)}

          </div>

          <h2>{usuario?.nome}</h2>

          <p>Cliente YM Barber Concept</p>

          <span className={
            `perfil-status ${
              usuario?.ativo ? 'ativo' : 'inativo'
            }`
          }>

            {usuario?.ativo
              ? <CheckCircle size={17} />
              : <AlertCircle size={17} />}

            {usuario?.ativo
              ? 'Conta ativa'
              : 'Conta inativa'}

          </span>

          <div className="perfil-informacoes">

            <div className="perfil-informacao">

              <Fingerprint size={21} />

              <div>

                <span>Código do cliente</span>

                <strong>{usuario?.id}</strong>

              </div>

            </div>

            <div className="perfil-informacao">

              <Mail size={21} />

              <div>

                <span>E-mail cadastrado</span>

                <strong>{usuario?.email}</strong>

              </div>

            </div>

            <div className="perfil-informacao">

              <Phone size={21} />

              <div>

                <span>Telefone</span>

                <strong>

                  {usuario?.telefone ||
                    'Não informado'}

                </strong>

              </div>

            </div>

            <div className="perfil-informacao">

              <CalendarDays size={21} />

              <div>

                <span>Data de cadastro</span>

                <strong>

                  {formatarDataCadastro(
                    usuario?.dataCadastro
                  )}

                </strong>

              </div>

            </div>

          </div>

          <div className="perfil-marca">

            <ShieldCheck size={25} />

            <p>

              Estilo, tecnologia e excelência.

            </p>

          </div>

        </aside>

        {/* Área de gerenciamento */}

        <div className="perfil-formularios">

          {/* Dados pessoais */}

          <section className="card-perfil">

            <div className="card-perfil-cabecalho">

              <div className="card-perfil-icone">

                <UserRound size={27} />

              </div>

              <div>

                <h2>Dados pessoais</h2>

                <p>
                  Mantenha suas informações
                  atualizadas.
                </p>

              </div>

            </div>

            {mensagemPerfil && (

              <div
                className="mensagem-sucesso"
                role="status"
              >

                <CheckCircle size={21} />

                {mensagemPerfil}

              </div>

            )}

            {erroPerfil && (

              <div
                className="mensagem-erro"
                role="alert"
              >

                <AlertCircle size={21} />

                {erroPerfil}

              </div>

            )}

            <form
              className="formulario-perfil"
              onSubmit={salvarPerfil}
              noValidate
            >

              {/* Nome completo */}

              <div className="campo-formulario">

                <label htmlFor="perfil-nome">

                  Nome completo

                </label>

                <div className="campo-com-icone">

                  <UserRound size={19} />

                  <input
                    id="perfil-nome"
                    type="text"
                    autoComplete="name"
                    value={formulario.nome}
                    maxLength={100}
                    aria-invalid={
                      Boolean(errosPerfil.nome)
                    }
                    aria-describedby={
                      errosPerfil.nome
                        ? 'perfil-nome-erro'
                        : undefined
                    }
                    onChange={event =>
                      alterarCampo(
                        'nome',
                        event.target.value
                      )
                    }
                  />

                </div>

                {errosPerfil.nome && (

                  <span
                    id="perfil-nome-erro"
                    className="erro-campo"
                  >

                    {errosPerfil.nome}

                  </span>

                )}

              </div>

              {/* E-mail */}

              <div className="campo-formulario">

                <label htmlFor="perfil-email">

                  E-mail

                </label>

                <div className="campo-com-icone">

                  <Mail size={19} />

                  <input
                    id="perfil-email"
                    type="email"
                    autoComplete="email"
                    value={formulario.email}
                    maxLength={150}
                    aria-invalid={
                      Boolean(errosPerfil.email)
                    }
                    aria-describedby={
                      errosPerfil.email
                        ? 'perfil-email-erro'
                        : undefined
                    }
                    onChange={event =>
                      alterarCampo(
                        'email',
                        event.target.value
                      )
                    }
                  />

                </div>

                {errosPerfil.email && (

                  <span
                    id="perfil-email-erro"
                    className="erro-campo"
                  >

                    {errosPerfil.email}

                  </span>

                )}

                <small className="perfil-campo-ajuda">

                  Este e-mail será utilizado
                  para acessar sua conta.

                </small>

              </div>

              {/* Telefone */}

              <div className="campo-formulario">

                <label htmlFor="perfil-telefone">

                  Telefone

                </label>

                <div className="campo-com-icone">

                  <Phone size={19} />

                  <input
                    id="perfil-telefone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="(21) 99999-9999"
                    value={formulario.telefone}
                    aria-invalid={
                      Boolean(errosPerfil.telefone)
                    }
                    aria-describedby={
                      errosPerfil.telefone
                        ? 'perfil-telefone-erro'
                        : undefined
                    }
                    onChange={event =>
                      alterarCampo(
                        'telefone',
                        event.target.value
                      )
                    }
                  />

                </div>

                {errosPerfil.telefone && (

                  <span
                    id="perfil-telefone-erro"
                    className="erro-campo"
                  >

                    {errosPerfil.telefone}

                  </span>

                )}

              </div>

              {/* Botões do formulário */}

              <div className="perfil-acoes">

                <button
                  type="submit"
                  className="botao-primario"
                  disabled={!dadosAlterados}
                >

                  <Save size={19} />

                  Salvar alterações

                </button>

                <button
                  type="button"
                  className="botao-secundario"
                  disabled={!dadosAlterados}
                  onClick={restaurarPerfil}
                >

                  <RotateCcw size={19} />

                  Descartar alterações

                </button>

              </div>

            </form>

          </section>

          {/* Segurança da conta */}

          <section className="card-perfil">

            <div className="card-perfil-cabecalho">

              <div className="card-perfil-icone">

                <LockKeyhole size={27} />

              </div>

              <div>

                <h2>Segurança da conta</h2>

                <p>Altere sua senha de acesso.</p>

              </div>

            </div>

            {mensagemSenha && (

              <div
                className="mensagem-sucesso"
                role="status"
              >

                <CheckCircle size={21} />

                {mensagemSenha}

              </div>

            )}

            {erroSenha && (

              <div
                className="mensagem-erro"
                role="alert"
              >

                <AlertCircle size={21} />

                {erroSenha}

              </div>

            )}

            <form
              className="formulario-perfil"
              onSubmit={salvarSenha}
              noValidate
            >

              <CampoSenha
                id="senha-atual"
                titulo="Senha atual"
                valor={senhas.senhaAtual}
                erro={errosSenha.senhaAtual}
                autoComplete="current-password"
                aoAlterar={valor =>
                  alterarCampoSenha(
                    'senhaAtual',
                    valor
                  )
                }
              />

              <CampoSenha
                id="nova-senha"
                titulo="Nova senha"
                valor={senhas.novaSenha}
                erro={errosSenha.novaSenha}
                autoComplete="new-password"
                aoAlterar={valor =>
                  alterarCampoSenha(
                    'novaSenha',
                    valor
                  )
                }
              />

              <CampoSenha
                id="confirmar-nova-senha"
                titulo="Confirmar nova senha"
                valor={senhas.confirmarSenha}
                erro={errosSenha.confirmarSenha}
                autoComplete="new-password"
                aoAlterar={valor =>
                  alterarCampoSenha(
                    'confirmarSenha',
                    valor
                  )
                }
              />

              {/* Requisitos da senha */}

              <div className="perfil-requisitos-senha">

                <h3>Requisitos da nova senha</h3>

                <div className={
                  senhas.novaSenha.length >= 8
                    ? 'requisito atendido'
                    : 'requisito'
                }>

                  <CheckCircle size={17} />

                  Pelo menos 8 caracteres.

                </div>

                <div className={
                  senhas.novaSenha &&
                  senhas.senhaAtual &&
                  senhas.novaSenha !==
                    senhas.senhaAtual
                    ? 'requisito atendido'
                    : 'requisito'
                }>

                  <CheckCircle size={17} />

                  Diferente da senha atual.

                </div>

                <div className={
                  senhas.novaSenha &&
                  senhas.novaSenha ===
                    senhas.confirmarSenha
                    ? 'requisito atendido'
                    : 'requisito'
                }>

                  <CheckCircle size={17} />

                  Confirmação correspondente.

                </div>

              </div>

              <div className="perfil-acoes">

                <button
                  type="submit"
                  className="botao-primario"
                >

                  <LockKeyhole size={19} />

                  Alterar senha

                </button>

              </div>

            </form>

          </section>

          {/* Aviso acadêmico */}

          <section className="perfil-aviso-seguranca">

            <ShieldCheck size={28} />

            <div>

              <h3>Ambiente demonstrativo</h3>

              <p>
                Este sistema faz parte de um
                projeto acadêmico. Os dados são
                armazenados localmente no navegador.
                Não utilize informações sensíveis
                ou senhas pessoais reais.
              </p>

            </div>

          </section>

        </div>

      </div>

    </div>
  );

}

export default PerfilCliente;
