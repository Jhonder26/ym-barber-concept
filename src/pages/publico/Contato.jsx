import { useState } from 'react';

import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle,
  Camera as Instagram,
  Globe as Facebook
} from 'lucide-react';

const formularioInicial = {
  nome: '',
  email: '',
  telefone: '',
  assunto: '',
  mensagem: ''
};

function Contato() {

  const [formulario, setFormulario] = useState(formularioInicial);
  const [erros, setErros] = useState({});
  const [enviado, setEnviado] = useState(false);
  const [erroEnvio, setErroEnvio] = useState('');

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

    setEnviado(false);
    setErroEnvio('');

  }

  function validarFormulario() {

    const novosErros = {};

    if (formulario.nome.trim().length < 3) {
      novosErros.nome = 'Informe seu nome completo.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim())) {
      novosErros.email = 'Informe um e-mail válido.';
    }

    const telefoneLimpo = formulario.telefone.replace(/\D/g, '');

    if (
      telefoneLimpo.length !== 10 &&
      telefoneLimpo.length !== 11
    ) {
      novosErros.telefone = 'Informe um telefone válido com DDD.';
    }

    if (!formulario.assunto) {
      novosErros.assunto = 'Selecione um assunto.';
    }

    if (formulario.mensagem.trim().length < 10) {
      novosErros.mensagem = 'Escreva uma mensagem com pelo menos 10 caracteres.';
    }

    setErros(novosErros);

    return Object.keys(novosErros).length === 0;

  }

  function enviarMensagem(evento) {

    evento.preventDefault();

    setEnviado(false);
    setErroEnvio('');

    if (!validarFormulario()) {
      return;
    }

    const novaMensagem = {
      ...formulario,
      id: crypto.randomUUID(),
      data: new Date().toISOString(),
      status: 'Pendente'
    };

    try {

      const mensagens = JSON.parse(
        localStorage.getItem('ym_mensagens') || '[]'
      );

      localStorage.setItem(
        'ym_mensagens',
        JSON.stringify([...mensagens, novaMensagem])
      );

      setFormulario(formularioInicial);
      setErros({});
      setEnviado(true);

    } catch {

      setErroEnvio(
        'Não foi possível registrar sua mensagem. Tente novamente.'
      );

    }

  }

  return (
    <div className="pagina-contato">

      <section className="banner-pagina">

        <span>ESTAMOS AQUI PARA VOCÊ</span>

        <h1>Fale conosco</h1>

        <p>
          Entre em contato com nossa equipe.
          Será um prazer atender você.
        </p>

      </section>

      <section className="secao-contato">

        <div className="informacoes-contato">

          <h2>Informações de contato</h2>

          <p>
            Nossa equipe está à disposição para
            esclarecer suas dúvidas.
          </p>

          <article className="card-contato">

            <MapPin size={28} />

            <div>
              <h3>Localização</h3>
              <p>Rio de Janeiro - RJ, Brasil</p>
            </div>

          </article>

          <article className="card-contato">

            <Phone size={28} />

            <div>
              <h3>Telefone</h3>
              <p>(21) 00000-0000</p>
            </div>

          </article>

          <article className="card-contato">

            <Mail size={28} />

            <div>
              <h3>E-mail</h3>
              <p>contato@ymbarber.example</p>
            </div>

          </article>

          <article className="card-contato">

            <Clock size={28} />

            <div>

              <h3>Horário de funcionamento</h3>

              <p>Segunda a sexta: 09h às 20h</p>
              <p>Sábado: 09h às 18h</p>
              <p>Domingo: Fechado</p>

            </div>

          </article>

          <div className="contato-redes">

            <h3>Acompanhe nossas redes sociais</h3>

            <div className="redes-sociais">

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={24} />
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <Facebook size={24} />
              </a>

            </div>

          </div>

        </div>

        <div className="formulario-contato">

          <h2>Envie sua mensagem</h2>

          <p>
            Preencha os campos abaixo para
            registrar sua solicitação.
          </p>

          {enviado && (

            <div className="mensagem-sucesso" role="status">

              <CheckCircle size={25} />

              <div>
                <strong>Mensagem registrada com sucesso!</strong>

                <p>
                  Sua solicitação foi salva no sistema
                  demonstrativo.
                </p>
              </div>

            </div>

          )}

          {erroEnvio && (
            <p className="mensagem-erro" role="alert">
              {erroEnvio}
            </p>
          )}

          <form onSubmit={enviarMensagem} noValidate>

            <div className="campo-formulario">

              <label htmlFor="nome">Nome completo *</label>

              <input
                id="nome"
                name="nome"
                type="text"
                autoComplete="name"
                placeholder="Digite seu nome"
                value={formulario.nome}
                onChange={atualizarCampo}
                required
                aria-invalid={Boolean(erros.nome)}
              />

              {erros.nome && (
                <span className="erro-campo" role="alert">
                  {erros.nome}
                </span>
              )}

            </div>

            <div className="campo-formulario">

              <label htmlFor="email">E-mail *</label>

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

              {erros.email && (
                <span className="erro-campo" role="alert">
                  {erros.email}
                </span>
              )}

            </div>

            <div className="campo-formulario">

              <label htmlFor="telefone">Telefone *</label>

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

              {erros.telefone && (
                <span className="erro-campo" role="alert">
                  {erros.telefone}
                </span>
              )}

            </div>

            <div className="campo-formulario">

              <label htmlFor="assunto">Assunto *</label>

              <select
                id="assunto"
                name="assunto"
                value={formulario.assunto}
                onChange={atualizarCampo}
                required
                aria-invalid={Boolean(erros.assunto)}
              >

                <option value="">Selecione um assunto</option>
                <option value="Informações">Informações</option>
                <option value="Agendamento">Agendamento</option>
                <option value="Serviços">Serviços</option>
                <option value="Sugestões">Sugestões</option>
                <option value="Reclamações">Reclamações</option>
                <option value="Parcerias">Parcerias</option>
                <option value="Outros">Outros</option>

              </select>

              {erros.assunto && (
                <span className="erro-campo" role="alert">
                  {erros.assunto}
                </span>
              )}

            </div>

            <div className="campo-formulario">

              <label htmlFor="mensagem">Mensagem *</label>

              <textarea
                id="mensagem"
                name="mensagem"
                rows={5}
                maxLength={500}
                placeholder="Como podemos ajudar você?"
                value={formulario.mensagem}
                onChange={atualizarCampo}
                required
                aria-invalid={Boolean(erros.mensagem)}
              />

              <span className="contador-caracteres">
                {formulario.mensagem.length}/500 caracteres
              </span>

              {erros.mensagem && (
                <span className="erro-campo" role="alert">
                  {erros.mensagem}
                </span>
              )}

            </div>

            <button
              type="submit"
              className="botao-primario"
            >
              <Send size={19} />
              Enviar mensagem
            </button>

            <p className="aviso-formulario">
              Ambiente demonstrativo. Utilize apenas
              dados fictícios neste formulário.
            </p>

          </form>

        </div>

      </section>

    </div>
  );
}

export default Contato;
