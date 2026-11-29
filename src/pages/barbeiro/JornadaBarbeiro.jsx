
import { useState, useEffect } from "react";

import {
    Clock,
    LogIn,
    LogOut,
    Coffee,
    Camera,
    LockKeyhole,
    CalendarDays,
    Fingerprint,
    CheckCircle,
    AlertCircle,
    ShieldCheck,
    History,
    Timer
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { registrarEventoAuditoria } from "../../utils/auditoriaUtils";

function carregarJornadas(chave) {
    try {
        const dados = JSON.parse(
            localStorage.getItem(chave) || "[]"
        );

        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

function formatarDataHora(valor) {
    if (!valor) return "Não registrado";

    return new Date(valor).toLocaleString("pt-BR");
}

function formatarDuracao(milissegundos) {

    const segundos = Math.max(
        0,
        Math.floor(milissegundos / 1000)
    );

    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const restante = segundos % 60;

    return [horas, minutos, restante]
        .map((valor) => String(valor).padStart(2, "0"))
        .join(":");
}

function calcularDescansos(jornada, agora) {

    return (jornada?.descansos || []).reduce(
        (total, descanso) => {

            const inicio = new Date(descanso.inicio).getTime();

            const fim = descanso.fim
                ? new Date(descanso.fim).getTime()
                : agora;

            return total + Math.max(0, fim - inicio);

        },
        0
    );
}

function calcularTempoTrabalhado(jornada, agora) {

    if (!jornada?.entrada) return 0;

    const entrada = new Date(jornada.entrada).getTime();

    const saida = jornada.saida
        ? new Date(jornada.saida).getTime()
        : agora;

    return Math.max(
        0,
        saida - entrada - calcularDescansos(jornada, agora)
    );
}

function obterArmario(usuario) {
    if (usuario.armario) return usuario.armario;
    const originais = {
        BAR001: "YM-L01", BAR002: "YM-L02",
        BAR003: "YM-L03", BAR004: "YM-L04",
        FUN001: "YM-L05", FUN002: "YM-L06"
    };
    return originais[usuario.id] || null;
}

function JornadaBarbeiro() {

    const { usuario } = useAuth();

    const chave = `ym_jornadas_${usuario.id}`;

    const [jornadas, setJornadas] = useState(
        () => carregarJornadas(chave)
    );

    const [agora, setAgora] = useState(Date.now());
    const [codigo, setCodigo] = useState("");
    const [foto, setFoto] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [carregandoFoto, setCarregandoFoto] = useState(false);
    const [historicoAberto, setHistoricoAberto] = useState(null);

    useEffect(() => {

        const intervalo = setInterval(
            () => setAgora(Date.now()),
            1000
        );

        return () => clearInterval(intervalo);

    }, []);

    const jornadaAtiva = jornadas.find(
        (item) => !item.saida
    );

    const descansoAtivo = jornadaAtiva?.descansos.find(
        (item) => !item.fim
    );

    const casillero = obterArmario(usuario);

    function auditar(acao, descricao, referencia = usuario.id, resultado = "Sucesso") {
        registrarEventoAuditoria({ usuario, categoria: "Jornadas", acao, descricao, referencia, resultado });
    }

    function salvarJornadas(novasJornadas) {

        try {

            localStorage.setItem(
                chave,
                JSON.stringify(novasJornadas)
            );

            setJornadas(novasJornadas);

            return true;

        } catch {

            setErro(
                "Não foi possível salvar. Verifique o armazenamento."
            );

            return false;

        }
    }

    function selecionarFoto(evento) {

        const arquivo = evento.target.files?.[0];

        setFoto("");
        setErro("");

        if (!arquivo) return;

        if (
            !["image/jpeg", "image/png", "image/webp"]
                .includes(arquivo.type)
        ) {
            setErro("Selecione uma imagem JPG, PNG ou WEBP.");
            return;
        }

        if (arquivo.size > 1024 * 1024) {
            setErro("A fotografia deve possuir no máximo 1 MB.");
            return;
        }

        setCarregandoFoto(true);

        const leitor = new FileReader();

        leitor.onload = () => {
            setFoto(String(leitor.result));
            setCarregandoFoto(false);
        };

        leitor.onerror = () => {
            setErro("Não foi possível carregar a fotografia.");
            setCarregandoFoto(false);
        };

        leitor.readAsDataURL(arquivo);
    }

    function registrarEntrada() {

        setErro("");
        setMensagem("");

        if (jornadaAtiva) {
            setErro("Já existe uma jornada em andamento.");
            return;
        }

        if (
            codigo.trim().toUpperCase() !==
            usuario.codigo?.toUpperCase()
        ) {
            auditar("Acesso recusado", "Código profissional incorreto no controle simulado.", usuario.id, "Falha");
            setErro("Código profissional incorreto.");
            return;
        }

        if (!casillero) {
            setErro("Nenhum armário atribuído. Procure a administração.");
            return;
        }

        const novaJornada = {
            id: crypto.randomUUID(),
            usuarioId: usuario.id,
            profissional: usuario.nome,
            codigo: usuario.codigo,
            armario: casillero,
            entrada: new Date().toISOString(),
            saida: null,
            descansos: [],
            acessoSimulado: true
        };

        if (salvarJornadas([novaJornada, ...jornadas])) {
            auditar("Entrada registrada", `Entrada simulada e armário ${novaJornada.armario} em uso.`, novaJornada.id);

            setCodigo("");

            setMensagem(
                "Entrada registrada e armário atribuído com sucesso!"
            );

        }
    }

    function iniciarDescanso() {

        setErro("");
        setMensagem("");

        if (!jornadaAtiva || descansoAtivo) {
            setErro("Não é possível iniciar o descanso.");
            return;
        }

        if (!foto) {
            setErro("Adicione uma fotografia para iniciar o descanso.");
            return;
        }

        const descanso = {
            id: crypto.randomUUID(),
            inicio: new Date().toISOString(),
            fim: null,
            fotoInicio: foto,
            fotoFim: null
        };

        const novasJornadas = jornadas.map((item) =>
            item.id === jornadaAtiva.id
                ? {
                    ...item,
                    descansos: [...item.descansos, descanso]
                }
                : item
        );

        if (salvarJornadas(novasJornadas)) {
            auditar("Início do intervalo", "Fotografia demonstrativa registrada no início do intervalo.", jornadaAtiva.id);

            setFoto("");
            setMensagem("Descanso iniciado com sucesso.");

        }
    }

    function finalizarDescanso() {

        setErro("");
        setMensagem("");

        if (!jornadaAtiva || !descansoAtivo) return;

        if (!foto) {
            setErro("Adicione uma fotografia para finalizar o descanso.");
            return;
        }

        const novasJornadas = jornadas.map((item) =>
            item.id === jornadaAtiva.id
                ? {
                    ...item,
                    descansos: item.descansos.map((descanso) =>
                        descanso.id === descansoAtivo.id
                            ? {
                                ...descanso,
                                fim: new Date().toISOString(),
                                fotoFim: foto
                            }
                            : descanso
                    )
                }
                : item
        );

        if (salvarJornadas(novasJornadas)) {
            auditar("Fim do intervalo", "Fotografia demonstrativa registrada no fim do intervalo.", jornadaAtiva.id);

            setFoto("");
            setMensagem("Descanso finalizado. Bom trabalho!");

        }
    }

    function registrarSaida() {

        setErro("");
        setMensagem("");

        if (!jornadaAtiva) return;

        if (descansoAtivo) {

            setErro(
                "Finalize o descanso antes de registrar a saída."
            );

            return;
        }

        const novasJornadas = jornadas.map((item) =>
            item.id === jornadaAtiva.id
                ? {
                    ...item,
                    saida: new Date().toISOString()
                }
                : item
        );

        if (salvarJornadas(novasJornadas)) {
            const encerrada = novasJornadas.find(item => item.id === jornadaAtiva.id);
            auditar("Saída registrada", `Armário ${encerrada.armario} liberado. Tempo efetivo: ${formatarDuracao(calcularTempoTrabalhado(encerrada, new Date(encerrada.saida).getTime()))}.`, encerrada.id);

            setFoto("");

            setMensagem(
                "Jornada encerrada e armário liberado."
            );

        }
    }

    const jornadasConcluidas = jornadas.filter(
        (item) => item.saida
    );

    return (
        <div className="pagina-jornada-barbeiro">

            <section className="barbeiro-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        CONTROLE PROFISSIONAL
                    </span>

                    <h1>Minha jornada</h1>

                    <p>
                        Gerencie seus horários, descansos
                        e registros de acesso.
                    </p>

                </div>

            </section>

            {mensagem && (
                <div className="mensagem-sucesso" role="status">
                    <CheckCircle size={20} />
                    {mensagem}
                </div>
            )}

            {erro && (
                <div className="mensagem-erro" role="alert">
                    <AlertCircle size={20} />
                    {erro}
                </div>
            )}

            <section className="grade-indicadores-barbeiro">

                <article className="card-indicador-barbeiro">

                    <div className="indicador-barbeiro-icone">
                        <Clock size={24} />
                    </div>

                    <span>Tempo trabalhado</span>

                    <strong>
                        {formatarDuracao(
                            calcularTempoTrabalhado(
                                jornadaAtiva,
                                agora
                            )
                        )}
                    </strong>

                </article>

                <article className="card-indicador-barbeiro">

                    <div className="indicador-barbeiro-icone">
                        <Coffee size={24} />
                    </div>

                    <span>Tempo de descanso</span>

                    <strong>
                        {formatarDuracao(
                            calcularDescansos(jornadaAtiva, agora)
                        )}
                    </strong>

                </article>

                <article className="card-indicador-barbeiro">

                    <div className="indicador-barbeiro-icone">
                        <LockKeyhole size={24} />
                    </div>

                    <span>Armário atribuído</span>

                    <strong>
                        {jornadaAtiva?.armario || casillero || "Não atribuído"}
                    </strong>

                </article>

                <article className="card-indicador-barbeiro">

                    <div className="indicador-barbeiro-icone">
                        <CalendarDays size={24} />
                    </div>

                    <span>Jornadas concluídas</span>

                    <strong>{jornadasConcluidas.length}</strong>

                </article>

            </section>

            <section className="grade-jornada-barbeiro">

                <article className="card-agenda-barbeiro">

                    <h2>Controle de acesso</h2>

                    <div className="relogio-jornada">

                        <Clock size={32} />

                        <strong>
                            {new Date(agora).toLocaleTimeString("pt-BR")}
                        </strong>

                        <span>
                            {new Date(agora).toLocaleDateString("pt-BR")}
                        </span>

                    </div>

                    <p className="jornada-situacao">

                        <strong>Situação: </strong>

                        {descansoAtivo
                            ? "Em descanso"
                            : jornadaAtiva
                                ? "Em jornada"
                                : "Fora da jornada"}

                    </p>

                    {!jornadaAtiva ? (

                        <div className="campo-formulario">

                            <label htmlFor="codigo-jornada">
                                Código profissional
                            </label>

                            <input
                                id="codigo-jornada"
                                type="text"
                                placeholder="Ex.: YM-B001"
                                value={codigo}
                                onChange={(evento) =>
                                    setCodigo(evento.target.value)
                                }
                            />

                            <button
                                type="button"
                                className="botao-primario"
                                onClick={registrarEntrada}
                            >
                                <Fingerprint size={19} />
                                Registrar entrada
                            </button>

                        </div>

                    ) : (

                        <div className="jornada-informacoes">

                            <p>
                                <LogIn size={18} />
                                Entrada: {formatarDataHora(jornadaAtiva.entrada)}
                            </p>

                            <p>
                                <LockKeyhole size={18} />
                                Armário: {jornadaAtiva.armario}
                            </p>

                            <button
                                type="button"
                                className="botao-secundario"
                                disabled={Boolean(descansoAtivo)}
                                onClick={registrarSaida}
                            >
                                <LogOut size={19} />
                                Registrar saída
                            </button>

                        </div>

                    )}

                </article>

                <article className="card-agenda-barbeiro">

                    <h2>Controle de descanso</h2>

                    <p>
                        Registre o início e o término
                        dos seus intervalos.
                    </p>

                    {jornadaAtiva ? (

                        <>

                            <div className="portfolio-upload">

                                {foto ? (

                                    <img
                                        src={foto}
                                        alt="Fotografia do registro"
                                    />

                                ) : (

                                    <Camera size={45} />

                                )}

                                <input
                                    key={descansoAtivo?.id || "inicio"}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    capture="user"
                                    aria-label="Fotografia do descanso"
                                    onChange={selecionarFoto}
                                />

                                <small>
                                    Fotografia demonstrativa · Até 1 MB
                                </small>

                            </div>

                            <button
                                type="button"
                                className="botao-primario"
                                disabled={!foto || carregandoFoto}
                                onClick={
                                    descansoAtivo
                                        ? finalizarDescanso
                                        : iniciarDescanso
                                }
                            >
                                <Coffee size={19} />

                                {descansoAtivo
                                    ? "Finalizar descanso"
                                    : "Iniciar descanso"}

                            </button>

                        </>

                    ) : (

                        <div className="barbeiro-estado-vazio">

                            <Coffee size={40} />

                            <p>
                                Registre sua entrada para
                                utilizar esta funcionalidade.
                            </p>

                        </div>

                    )}

                </article>

            </section>

            <section className="card-agenda-barbeiro">

                <div className="barbeiro-secao-cabecalho">

                    <h2>Histórico de jornadas</h2>

                    <History size={23} />

                </div>

                {jornadasConcluidas.length > 0 ? (

                    <div className="lista-jornadas">

                        {jornadasConcluidas.map((item) => (

                            <article
                                key={item.id}
                                className="item-jornada"
                            >

                                <p>
                                    <strong>Entrada: </strong>
                                    {formatarDataHora(item.entrada)}
                                </p>

                                <p>
                                    <strong>Saída: </strong>
                                    {formatarDataHora(item.saida)}
                                </p>

                                <p>
                                    <Timer size={18} />

                                    Tempo trabalhado:
                                    {" "}
                                    {formatarDuracao(
                                        calcularTempoTrabalhado(
                                            item,
                                            new Date(item.saida).getTime()
                                        )
                                    )}
                                </p>

                                <p>
                                    Descansos: {item.descansos.length}
                                </p>

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    onClick={() =>
                                        setHistoricoAberto(
                                            historicoAberto === item.id
                                                ? null
                                                : item.id
                                        )
                                    }
                                >
                                    {historicoAberto === item.id
                                        ? "Ocultar descansos"
                                        : "Ver descansos"}
                                </button>

                                {historicoAberto === item.id && (

                                    <div className="historico-descansos">

                                        {item.descansos.map((descanso) => (

                                            <div
                                                className="item-descanso"
                                                key={descanso.id}
                                            >

                                                <p>
                                                    Início:
                                                    {" "}
                                                    {formatarDataHora(
                                                        descanso.inicio
                                                    )}
                                                </p>

                                                <p>
                                                    Término:
                                                    {" "}
                                                    {formatarDataHora(
                                                        descanso.fim
                                                    )}
                                                </p>

                                                <div className="fotos-descanso">

                                                    {descanso.fotoInicio && (
                                                        <img
                                                            src={descanso.fotoInicio}
                                                            alt="Início do descanso"
                                                        />
                                                    )}

                                                    {descanso.fotoFim && (
                                                        <img
                                                            src={descanso.fotoFim}
                                                            alt="Fim do descanso"
                                                        />
                                                    )}

                                                </div>

                                            </div>

                                        ))}

                                        {item.descansos.length === 0 && (
                                            <p>Nenhum descanso registrado.</p>
                                        )}

                                    </div>

                                )}

                            </article>

                        ))}

                    </div>

                ) : (

                    <div className="barbeiro-estado-vazio">

                        <History size={40} />

                        <p>Nenhuma jornada concluída.</p>

                    </div>

                )}

            </section>

            <div className="barbeiro-aviso-academico">

                <ShieldCheck size={20} />

                <p>
                    Controle demonstrativo para fins acadêmicos.
                    Não realiza abertura física de portas ou armários,
                    reconhecimento facial ou registro oficial de ponto.
                    Utilize fotografias fictícias ou autorizadas.
                </p>

            </div>

        </div>
    );
}

export default JornadaBarbeiro;
