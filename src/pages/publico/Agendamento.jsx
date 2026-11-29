/* ========================================
   YM BARBER CONCEPT
   Página de agendamento inteligente
======================================== */

import { useState, useEffect } from 'react';

import {
  Link,
  useSearchParams
} from 'react-router-dom';

import {
  Scissors,
  UserRound,
  CalendarDays,
  Clock,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Wallet,
  CreditCard,
  Smartphone,
  ShieldCheck,
  Copy,
  LogIn
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';

import {
  useAgendamento
} from '../../contexts/AgendamentoContext';

import EtapasAgendamento from '../../components/EtapasAgendamento';

import ResumoAgendamento from '../../components/ResumoAgendamento';

import servicos from '../../data/servicos';

import { useBarbeiros } from '../../hooks/useBarbeiros';

import {
  formasPagamento
} from '../../data/horarios';

import {
  obterDataHoje,
  obterDataLimite,
  dataValida,
  formatarDataBrasileira,
  formatarMoeda,
  calcularPagamento
} from '../../utils/agendamentoUtils';

function Agendamento() {

  const barbeiros = useBarbeiros();

  const [searchParams] = useSearchParams();

  const { usuario, autenticado } = useAuth();

  const {
    consultarHorarios,
    criarAgendamento,
    erroArmazenamento
  } = useAgendamento();

  // Estados do agendamento

  const [etapaAtual, setEtapaAtual] = useState(1);

  const [servicoId, setServicoId] = useState(
    () => Number(searchParams.get('servico')) || null
  );

  const [barbeiroId, setBarbeiroId] = useState(
    () => Number(searchParams.get('barbeiro')) || null
  );

  const [data, setData] = useState('');

  const [horario, setHorario] = useState('');

  const [observacoes, setObservacoes] = useState('');

  const [formaPagamento, setFormaPagamento] =
    useState('');

  const [pagamentoConfirmado, setPagamentoConfirmado] =
    useState(false);

  const [erro, setErro] = useState('');

  const [reserva, setReserva] = useState(null);

  const [codigoCopiado, setCodigoCopiado] =
    useState(false);

  // Dados selecionados

  const servicoSelecionado = servicos.find(
    item => item.id === servicoId
  );

  const barbeiroSelecionado = barbeiros.find(
    item => item.id === barbeiroId
  );

  const valores = servicoSelecionado
    ? calcularPagamento(servicoSelecionado.preco)
    : null;

  const horarios = consultarHorarios({
    data,
    servicoId,
    barbeiroId
  });

  // Invalidar a seleção quando o profissional ficar indisponível
  useEffect(() => {
    if (reserva || !barbeiroId || barbeiroSelecionado?.disponivel) return;
    setBarbeiroId(null);
    setHorario('');
    setPagamentoConfirmado(false);
    if (etapaAtual >= 2) {
      setEtapaAtual(2);
      setErro('O profissional selecionado está indisponível. Escolha outro.');
    }
  }, [barbeiroId, barbeiroSelecionado?.disponivel, etapaAtual, reserva]);

  // Posicionar a página ao mudar de etapa

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, [etapaAtual]);

  // Selecionar serviço

  function selecionarServico(id) {
    setServicoId(id);
    setHorario('');
    setPagamentoConfirmado(false);
    setErro('');
  }

  // Selecionar profissional

  function selecionarBarbeiro(id) {
    setBarbeiroId(id);
    setHorario('');
    setPagamentoConfirmado(false);
    setErro('');
  }

  // Selecionar data

  function selecionarData(valor) {
    setData(valor);
    setHorario('');
    setPagamentoConfirmado(false);
    setErro('');
  }

  // Selecionar horário

  function selecionarHorario(valor) {
    setHorario(valor);
    setPagamentoConfirmado(false);
    setErro('');
  }

  // Avançar para a próxima etapa

  function avancarEtapa() {

    setErro('');

    if (etapaAtual === 1 && !servicoSelecionado) {
      setErro('Selecione um serviço para continuar.');
      return;
    }

    if (
      etapaAtual === 2 &&
      !barbeiroSelecionado?.disponivel
    ) {
      setErro('Selecione um profissional disponível.');
      return;
    }

    if (etapaAtual === 3) {

      if (!dataValida(data)) {
        setErro('Selecione uma data válida.');
        return;
      }

      const horarioDisponivel = horarios.some(
        item =>
          item.horario === horario &&
          item.disponivel
      );

      if (!horarioDisponivel) {
        setErro('Selecione um horário disponível.');
        return;
      }
    }

    if (etapaAtual === 4) {

      if (!autenticado) {
        setErro(
          'Faça login como cliente para continuar.'
        );
        return;
      }

      if (usuario?.perfil !== 'cliente') {
        setErro(
          'Utilize uma conta de cliente para realizar o agendamento.'
        );
        return;
      }
    }

    setEtapaAtual(anterior =>
      Math.min(anterior + 1, 5)
    );
  }

  // Voltar para a etapa anterior

  function voltarEtapa() {
    setErro('');

    setEtapaAtual(anterior =>
      Math.max(anterior - 1, 1)
    );
  }

  // Confirmar agendamento

  function confirmarAgendamento() {

    setErro('');

    if (reserva) return;

    if (!formaPagamento) {
      setErro('Selecione uma forma de pagamento.');
      return;
    }

    if (!pagamentoConfirmado) {
      setErro('Confirme o pagamento antecipado simulado.');
      return;
    }

    const resultado = criarAgendamento({
      servicoId,
      barbeiroId,
      data,
      horario,
      observacoes,
      formaPagamento,
      pagamentoConfirmado
    });

    if (!resultado.sucesso) {
      setErro(resultado.mensagem);
      return;
    }

    setReserva(resultado.agendamento);
    setEtapaAtual(6);
  }

  // Copiar código da reserva

  async function copiarCodigo() {

    if (!reserva) return;

    try {

      await navigator.clipboard.writeText(
        reserva.codigo
      );

      setCodigoCopiado(true);

    } catch {

      setErro(
        'Não foi possível copiar. Selecione o código manualmente.'
      );
    }
  }

  // Iniciar novo agendamento

  function novoAgendamento() {
    setEtapaAtual(1);
    setServicoId(null);
    setBarbeiroId(null);
    setData('');
    setHorario('');
    setObservacoes('');
    setFormaPagamento('');
    setPagamentoConfirmado(false);
    setReserva(null);
    setCodigoCopiado(false);
    setErro('');
  }

  return (
    <div className="pagina-agendamento">

      <section className="banner-pagina">

        <span>SUA EXPERIÊNCIA COMEÇA AQUI</span>

        <h1>Agende seu horário</h1>

        <p>
          Escolha seu serviço, seu profissional
          e o melhor horário para você.
        </p>

      </section>

      <section className="agendamento-container">

        <EtapasAgendamento
          etapaAtual={etapaAtual}
        />

        {erroArmazenamento && (
          <div className="mensagem-erro" role="alert">
            <AlertCircle size={22} />
            {erroArmazenamento}
          </div>
        )}

        <div className={
          etapaAtual === 6
            ? 'agendamento-grade finalizado'
            : 'agendamento-grade'
        }>

          <div className="agendamento-conteudo">

            {/* Mensagens de erro */}

            {erro && (
              <div
                className="mensagem-erro"
                role="alert"
              >
                <AlertCircle size={22} />
                {erro}
              </div>
            )}

            {/* ETAPA 1 - SERVIÇOS */}

            {etapaAtual === 1 && (

              <section className="agendamento-etapa">

                <h2>Escolha seu serviço</h2>

                <p>
                  Selecione a experiência que deseja.
                </p>

                <div className="opcoes-servicos">

                  {servicos.map(item => (

                    <button
                      key={item.id}
                      type="button"
                      className={
                        `opcao-servico ${
                          servicoId === item.id
                            ? 'selecionada'
                            : ''
                        }`
                      }
                      aria-pressed={
                        servicoId === item.id
                      }
                      onClick={() =>
                        selecionarServico(item.id)
                      }
                    >

                      <Scissors size={25} />

                      <div className="opcao-informacoes">

                        <h3>{item.nome}</h3>

                        <p>{item.descricao}</p>

                        <span>
                          <Clock size={15} />
                          {item.duracao} minutos
                        </span>

                      </div>

                      <strong>
                        {formatarMoeda(item.preco)}
                      </strong>

                      {servicoId === item.id && (
                        <CheckCircle size={22} />
                      )}

                    </button>

                  ))}

                </div>

              </section>

            )}

            {/* ETAPA 2 - BARBEIROS */}

            {etapaAtual === 2 && (

              <section className="agendamento-etapa">

                <h2>Escolha seu barbeiro</h2>

                <p>
                  Selecione um dos nossos profissionais.
                </p>

                {!barbeiros.some(item => item.disponivel) && (
                  <p className="aviso-horarios">Nenhum profissional disponível no momento.</p>
                )}
                <div className="opcoes-barbeiros">

                  {barbeiros.map(item => (

                    <button
                      key={item.id}
                      type="button"
                      disabled={!item.disponivel}
                      aria-pressed={
                        barbeiroId === item.id
                      }
                      className={
                        `opcao-barbeiro ${
                          barbeiroId === item.id
                            ? 'selecionada'
                            : ''
                        }`
                      }
                      onClick={() =>
                        selecionarBarbeiro(item.id)
                      }
                    >

                      <UserRound size={32} />

                      <div className="opcao-informacoes">

                        <h3>{item.nome}</h3>

                        <p>{item.cargo}</p>

                        <span>{item.especialidade}</span>

                        <span className={
                          item.disponivel
                            ? 'texto-disponivel'
                            : 'texto-indisponivel'
                        }>
                          {item.disponivel
                            ? 'Disponível'
                            : 'Indisponível'}
                        </span>

                      </div>

                      {barbeiroId === item.id && (
                        <CheckCircle size={22} />
                      )}

                    </button>

                  ))}

                </div>

              </section>

            )}

            {/* ETAPA 3 - DATA E HORÁRIO */}

            {etapaAtual === 3 && (

              <section className="agendamento-etapa">

                <h2>Escolha a data e o horário</h2>

                <p>
                  Consulte os horários disponíveis
                  para o serviço selecionado.
                </p>

                <div className="campo-formulario">

                  <label htmlFor="data-agendamento">
                    Data do atendimento
                  </label>

                  <input
                    id="data-agendamento"
                    type="date"
                    min={obterDataHoje()}
                    max={obterDataLimite()}
                    value={data}
                    onChange={event =>
                      selecionarData(event.target.value)
                    }
                  />

                </div>

                {data && !dataValida(data) && (

                  <div className="mensagem-erro">

                    <AlertCircle size={22} />

                    A barbearia está fechada nesta data
                    ou a data está fora do período permitido.

                  </div>

                )}

                {dataValida(data) && (

                  <div className="selecao-horarios">

                    <h3>Horários disponíveis</h3>

                    {horarios.some(
                      item => item.disponivel
                    ) ? (

                      <div className="grade-horarios">

                        {horarios.map(item => (

                          <button
                            key={item.horario}
                            type="button"
                            disabled={!item.disponivel}
                            aria-pressed={
                              horario === item.horario
                            }
                            className={
                              `opcao-horario ${
                                horario === item.horario
                                  ? 'selecionada'
                                  : ''
                              }`
                            }
                            onClick={() =>
                              selecionarHorario(
                                item.horario
                              )
                            }
                          >

                            <Clock size={16} />

                            {item.horario}

                          </button>

                        ))}

                      </div>

                    ) : (

                      <p className="aviso-horarios">
                        Não existem horários disponíveis
                        nesta data. Escolha outro dia.
                      </p>

                    )}

                  </div>

                )}

                <div className="campo-formulario">

                  <label htmlFor="observacoes-agendamento">
                    Observações (opcional)
                  </label>

                  <textarea
                    id="observacoes-agendamento"
                    rows={4}
                    maxLength={500}
                    placeholder="Informe alguma preferência para o atendimento..."
                    value={observacoes}
                    onChange={event =>
                      setObservacoes(event.target.value)
                    }
                  />

                  <span className="contador-caracteres">
                    {observacoes.length}/500
                  </span>

                </div>

              </section>

            )}

            {/* ETAPA 4 - REVISÃO */}

            {etapaAtual === 4 && (

              <section className="agendamento-etapa">

                <h2>Revise seu agendamento</h2>

                <p>
                  Confira as informações antes
                  de continuar para o pagamento.
                </p>

                {autenticado &&
                 usuario?.perfil === 'cliente' ? (

                  <div className="dados-cliente-agendamento">

                    <UserRound size={32} />

                    <h3>Dados do cliente</h3>

                    <p>
                      <strong>Nome:</strong> {usuario.nome}
                    </p>

                    <p>
                      <strong>E-mail:</strong> {usuario.email}
                    </p>

                    <p>
                      <strong>Telefone:</strong>{' '}
                      {usuario.telefone || 'Não informado'}
                    </p>

                  </div>

                ) : (

                  <div className="aviso-login-agendamento">

                    <LogIn size={32} />

                    <h3>
                      {autenticado
                        ? 'Acesso exclusivo para clientes'
                        : 'Acesse sua conta'}
                    </h3>

                    <p>
                      É necessário utilizar uma conta
                      de cliente para confirmar a reserva.
                    </p>

                    {!autenticado && (

                      <div className="acoes-login-agendamento">

                        <Link
                          to="/login"
                          className="botao-primario"
                        >
                          Entrar
                        </Link>

                        <Link
                          to="/cadastro"
                          className="botao-secundario"
                        >
                          Criar conta
                        </Link>

                      </div>

                    )}

                    {autenticado && (
                      <Link
                        to="/login"
                        className="botao-primario"
                      >
                        Acessar meu painel
                      </Link>
                    )}

                    <p>
                      Após acessar sua conta, retorne
                      ao agendamento e selecione os dados
                      novamente.
                    </p>

                  </div>

                )}

                <div className="aviso-pagamento-agendamento">

                  <ShieldCheck size={26} />

                  <p>
                    A confirmação exige o pagamento
                    antecipado simulado de 50% do valor
                    do serviço.
                  </p>

                </div>

              </section>

            )}

            {/* ETAPA 5 - PAGAMENTO */}

            {etapaAtual === 5 && (

              <section className="agendamento-etapa">

                <h2>Pagamento antecipado</h2>

                <p>
                  Escolha uma forma de pagamento
                  para confirmar sua reserva.
                </p>

                <div className="valor-pagamento-agendamento">

                  <Wallet size={30} />

                  <span>Valor a pagar agora</span>

                  <strong>
                    {formatarMoeda(
                      valores?.valorAntecipado || 0
                    )}
                  </strong>

                </div>

                <div className="opcoes-pagamento">

                  {formasPagamento.map(item => (

                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={
                        formaPagamento === item.id
                      }
                      className={
                        `opcao-pagamento ${
                          formaPagamento === item.id
                            ? 'selecionada'
                            : ''
                        }`
                      }
                      onClick={() => {
                        setFormaPagamento(item.id);
                        setPagamentoConfirmado(false);
                        setErro('');
                      }}
                    >

                      {item.id === 'pix' ? (
                        <Smartphone size={28} />
                      ) : (
                        <CreditCard size={28} />
                      )}

                      <div className="opcao-informacoes">

                        <h3>{item.nome}</h3>

                        <p>{item.descricao}</p>

                      </div>

                      {formaPagamento === item.id && (
                        <CheckCircle size={22} />
                      )}

                    </button>

                  ))}

                </div>

                <div className="aviso-pagamento-agendamento">

                  <ShieldCheck size={26} />

                  <p>
                    Este pagamento é exclusivamente
                    simulado. Não informe dados bancários
                    ou informações reais de cartão.
                  </p>

                </div>

                <label className="confirmacao-pagamento">

                  <input
                    type="checkbox"
                    checked={pagamentoConfirmado}
                    disabled={!formaPagamento}
                    onChange={event => {
                      setPagamentoConfirmado(
                        event.target.checked
                      );
                      setErro('');
                    }}
                  />

                  Confirmo a simulação do pagamento
                  antecipado de 50% do serviço.

                </label>

              </section>

            )}

            {/* ETAPA 6 - CONFIRMAÇÃO */}

            {etapaAtual === 6 && reserva && (

              <section className="agendamento-confirmado">

                <CheckCircle
                  size={75}
                  className="icone-confirmacao"
                />

                <h2>Agendamento realizado com sucesso!</h2>

                <p>
                  Sua experiência na YM Barber Concept
                  está confirmada.
                </p>

                <div className="codigo-agendamento">

                  <span>Código da reserva</span>

                  <strong>{reserva.codigo}</strong>

                  <button
                    type="button"
                    className="botao-secundario"
                    onClick={copiarCodigo}
                  >

                    <Copy size={18} />

                    {codigoCopiado
                      ? 'Código copiado!'
                      : 'Copiar código'}

                  </button>

                </div>

                <div className="comprovante-agendamento">

                  <h3>Comprovante de agendamento</h3>

                  <p>
                    <strong>Cliente:</strong>{' '}
                    {reserva.clienteNome}
                  </p>

                  <p>
                    <strong>Serviço:</strong>{' '}
                    {reserva.servicoNome}
                  </p>

                  <p>
                    <strong>Barbeiro:</strong>{' '}
                    {reserva.barbeiroNome}
                  </p>

                  <p>
                    <strong>Data:</strong>{' '}
                    {formatarDataBrasileira(reserva.data)}
                  </p>

                  <p>
                    <strong>Horário:</strong>{' '}
                    {reserva.horario} - {reserva.horarioFinal}
                  </p>

                  <p>
                    <strong>Valor total:</strong>{' '}
                    {formatarMoeda(reserva.valorTotal)}
                  </p>

                  <p>
                    <strong>Pagamento antecipado:</strong>{' '}
                    {formatarMoeda(reserva.valorAntecipado)}
                  </p>

                  <p>
                    <strong>Valor restante:</strong>{' '}
                    {formatarMoeda(reserva.valorRestante)}
                  </p>

                  <p>
                    <strong>Status:</strong>{' '}
                    {reserva.status}
                  </p>

                </div>

                <p className="aviso-formulario">
                  Comprovante demonstrativo.
                  Nenhum pagamento real foi realizado.
                </p>

                <div className="acoes-confirmacao">

                  <Link
                    to="/cliente"
                    className="botao-primario"
                  >
                    Acessar meu painel
                  </Link>

                  <button
                    type="button"
                    className="botao-secundario"
                    onClick={novoAgendamento}
                  >
                    Novo agendamento
                  </button>

                </div>

              </section>

            )}

            {/* Navegação entre etapas */}

            {etapaAtual < 6 && (

              <div className="agendamento-navegacao">

                {etapaAtual > 1 && (

                  <button
                    type="button"
                    className="botao-secundario"
                    onClick={voltarEtapa}
                  >

                    <ArrowLeft size={18} />
                    Voltar

                  </button>

                )}

                {etapaAtual < 5 ? (

                  <button
                    type="button"
                    className="botao-primario"
                    onClick={avancarEtapa}
                  >

                    Continuar
                    <ArrowRight size={18} />

                  </button>

                ) : (

                  <button
                    type="button"
                    className="botao-primario"
                    onClick={confirmarAgendamento}
                  >

                    <CheckCircle size={20} />
                    Confirmar agendamento

                  </button>

                )}

              </div>

            )}

          </div>

          {/* Resumo lateral */}

          {etapaAtual < 6 && (

            <ResumoAgendamento
              servico={servicoSelecionado}
              barbeiro={barbeiroSelecionado}
              data={data}
              horario={horario}
              observacoes={observacoes}
            />

          )}

        </div>

      </section>

    </div>
  );
}

export default Agendamento;
