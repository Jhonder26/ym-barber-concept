
import { useState, useEffect } from "react";

import {
    Clock,
    KeyRound,
    LockKeyhole,
    LogIn,
    LogOut,
    Coffee,
    Camera,
    History,
    CheckCircle2,
    AlertCircle,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { registrarEventoAuditoria } from "../../utils/auditoriaUtils";

import { formatarDataHora } from "../../utils/comandaUtils";

function formatarDuracao(milisegundos) {

    const segundos = Math.max(
        0,
        Math.floor(milisegundos / 1000)
    );

    const horas = Math.floor(segundos / 3600);

    const minutos = Math.floor(
        (segundos % 3600) / 60
    );

    const restante = segundos % 60;

    return [horas, minutos, restante]
        .map((valor) => String(valor).padStart(2, "0"))
        .join(":");

}

function calcularJornada(jornada, agora) {

    if (!jornada) return 0;

    const entrada = new Date(jornada.entrada).getTime();

    const saida = jornada.saida
        ? new Date(jornada.saida).getTime()
        : agora;

    const intervalos = jornada.descansos.reduce(
        (total, descanso) => {

            const inicio = new Date(descanso.inicio).getTime();

            const fim = descanso.fim
                ? new Date(descanso.fim).getTime()
                : agora;

            return total + Math.max(0, fim - inicio);

        },
        0
    );

    return Math.max(0, saida - entrada - intervalos);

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

function JornadaFuncionario() {

    const { usuario } = useAuth();

    const chave = `ym_jornadas_${usuario.id}`;

    const armario = obterArmario(usuario);

    const [jornadas, setJornadas] = useState(() => {

        try {

            const registros = JSON.parse(
                localStorage.getItem(chave) || "[]"
            );

            return Array.isArray(registros)
                ? registros
                : [];

        } catch {

            return [];

        }

    });

    const [agora, setAgora] = useState(Date.now());
    const [codigo, setCodigo] = useState("");
    const [foto, setFoto] = useState("");
    const [mensagem, setMensagem] = useState(null);

    const jornadaAtiva = jornadas.find(
        (item) => !item.saida
    );

    const descansoAtivo = jornadaAtiva?.descansos.find(
        (item) => !item.fim
    );

    useEffect(() => {

        const intervalo = setInterval(
            () => setAgora(Date.now()),
            1000
        );

        return () => clearInterval(intervalo);

    }, []);

    function auditar(acao, descricao, referencia = usuario.id, resultado = "Sucesso") {
        registrarEventoAuditoria({ usuario, categoria: "Jornadas", acao, descricao, referencia, resultado });
    }

    function salvarJornadas(novosRegistros) {

        try {

            localStorage.setItem(
                chave,
                JSON.stringify(novosRegistros)
            );

            setJornadas(novosRegistros);

            return true;

        } catch {

            setMensagem({
                tipo: "erro",
                texto: "Não foi possível salvar. Verifique o armazenamento."
            });

            return false;

        }

    }

    function registrarEntrada() {

        if (jornadaAtiva) return;

        if (
            codigo.trim().toUpperCase() !==
            usuario.codigo?.toUpperCase()
        ) {

            auditar("Acesso recusado", "Código profissional incorreto no controle simulado.", usuario.id, "Falha");
            setMensagem({
                tipo: "erro",
                texto: "Código profissional inválido."
            });

            return;

        }

        if (!armario) {
            setMensagem({ tipo: "erro", texto: "Nenhum armário atribuído. Procure a administração." });
            return;
        }

        const novaJornada = {
            id: crypto.randomUUID(),
            usuarioId: usuario.id,
            profissional: usuario.nome,
            codigo: usuario.codigo,
            armario,
            entrada: new Date().toISOString(),
            saida: null,
            descansos: [],
            acessoSimulado: true
        };

        if (salvarJornadas([...jornadas, novaJornada])) {
            auditar("Entrada registrada", `Entrada simulada e armário ${novaJornada.armario} em uso.`, novaJornada.id);

            setCodigo("");

            setMensagem({
                tipo: "sucesso",
                texto: "Entrada registrada. Armário atribuído com sucesso!"
            });

        }

    }

    function carregarFoto(evento) {

        const arquivo = evento.target.files?.[0];

        setFoto("");

        if (!arquivo) return;

        if (
            !["image/jpeg", "image/png", "image/webp"]
                .includes(arquivo.type)
        ) {

            setMensagem({
                tipo: "erro",
                texto: "Utilize uma imagem JPG, PNG ou WEBP."
            });

            return;

        }

        if (arquivo.size > 1024 * 1024) {

            setMensagem({
                tipo: "erro",
                texto: "A imagem deve possuir até 1 MB."
            });

            return;

        }

        const leitor = new FileReader();

        leitor.onload = () => {

            setFoto(String(leitor.result));

            setMensagem(null);

        };

        leitor.onerror = () => {

            setMensagem({
                tipo: "erro",
                texto: "Não foi possível carregar a imagem."
            });

        };

        leitor.readAsDataURL(arquivo);

    }

    function registrarIntervalo() {

        if (!jornadaAtiva) return;

        if (!foto) {

            setMensagem({
                tipo: "erro",
                texto: "Adicione uma fotografia demonstrativa."
            });

            return;

        }

        const momento = new Date().toISOString();

        const novosRegistros = jornadas.map((item) => {

            if (item.id !== jornadaAtiva.id) return item;

            if (descansoAtivo) {

                return {
                    ...item,
                    descansos: item.descansos.map(
                        (descanso) =>
                            descanso.id === descansoAtivo.id
                                ? {
                                    ...descanso,
                                    fim: momento,
                                    fotoFim: foto
                                }
                                : descanso
                    )
                };

            }

            return {
                ...item,
                descansos: [
                    ...item.descansos,
                    {
                        id: crypto.randomUUID(),
                        inicio: momento,
                        fim: null,
                        fotoInicio: foto,
                        fotoFim: null
                    }
                ]
            };

        });

        if (salvarJornadas(novosRegistros)) {
            auditar(descansoAtivo ? "Fim do intervalo" : "Início do intervalo", "Fotografia demonstrativa registrada no intervalo.", jornadaAtiva.id);

            setFoto("");

            setMensagem({
                tipo: "sucesso",
                texto: descansoAtivo
                    ? "Retorno do intervalo registrado."
                    : "Início do intervalo registrado."
            });

        }

    }

    function registrarSaida() {

        if (!jornadaAtiva) return;

        if (descansoAtivo) {

            setMensagem({
                tipo: "erro",
                texto: "Finalize o intervalo antes de registrar a saída."
            });

            return;

        }

        const novosRegistros = jornadas.map(
            (item) =>
                item.id === jornadaAtiva.id
                    ? {
                        ...item,
                        saida: new Date().toISOString()
                    }
                    : item
        );

        if (salvarJornadas(novosRegistros)) {
            const encerrada = novosRegistros.find(item => item.id === jornadaAtiva.id);
            auditar("Saída registrada", `Armário ${encerrada.armario} liberado. Tempo efetivo: ${formatarDuracao(calcularJornada(encerrada, new Date(encerrada.saida).getTime()))}.`, encerrada.id);

            setFoto("");

            setMensagem({
                tipo: "sucesso",
                texto: "Saída registrada. Jornada encerrada."
            });

        }

    }

    const jornadasConcluidas = jornadas.filter(
        (item) => item.saida
    );

    const tempoTotal = jornadasConcluidas.reduce(
        (total, item) =>
            total + calcularJornada(item, agora),
        0
    );

    return (
        <section className="pagina-jornada-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        CONTROLE DE ACESSO
                    </span>

                    <h1>Minha jornada</h1>

                    <p>
                        Gerencie entradas, saídas,
                        intervalos e horários de trabalho.
                    </p>

                </div>

            </div>

            <div className="grade-indicadores-funcionario">

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <Clock size={24} />
                    </div>

                    <span>Jornadas concluídas</span>

                    <strong>{jornadasConcluidas.length}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <History size={24} />
                    </div>

                    <span>Horas acumuladas</span>

                    <strong>{formatarDuracao(tempoTotal)}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <LockKeyhole size={24} />
                    </div>

                    <span>Armário individual</span>

                    <strong>{jornadaAtiva?.armario || armario || "Não atribuído"}</strong>

                </article>

            </div>

            {mensagem && (

                <div
                    role="status"
                    className={
                        mensagem.tipo === "sucesso"
                            ? "mensagem-sucesso"
                            : "mensagem-erro"
                    }
                >

                    {mensagem.tipo === "sucesso" ? (
                        <CheckCircle2 size={22} />
                    ) : (
                        <AlertCircle size={22} />
                    )}

                    {mensagem.texto}

                </div>

            )}

            <div className="grade-jornada-funcionario">

                <article className="card-operacional">

                    <div className="relogio-jornada-funcionario">

                        <Clock size={42} />

                        <strong>

                            {new Date(agora).toLocaleTimeString("pt-BR")}

                        </strong>

                        <span>

                            {new Date(agora).toLocaleDateString(
                                "pt-BR",
                                { dateStyle: "full" }
                            )}

                        </span>

                    </div>

                    <div className="situacao-jornada-funcionario">

                        <span>Situação atual</span>

                        <strong>

                            {!jornadaAtiva
                                ? "Fora da jornada"
                                : descansoAtivo
                                    ? "Em intervalo"
                                    : "Em atividade"}

                        </strong>

                        <span>Tempo líquido de trabalho</span>

                        <strong>

                            {formatarDuracao(
                                calcularJornada(jornadaAtiva, agora)
                            )}

                        </strong>

                    </div>

                    {!jornadaAtiva ? (

                        <form
                            onSubmit={(evento) => {

                                evento.preventDefault();
                                registrarEntrada();

                            }}
                        >

                            <div className="campo-formulario">

                                <label htmlFor="codigoFuncionario">

                                    Código profissional

                                </label>

                                <input
                                    id="codigoFuncionario"
                                    type="text"
                                    placeholder="Informe seu código"
                                    value={codigo}
                                    onChange={(evento) =>
                                        setCodigo(evento.target.value)
                                    }
                                    required
                                />

                            </div>

                            <button
                                type="submit"
                                className="botao-primario"
                            >

                                <LogIn size={19} />

                                Registrar entrada

                            </button>

                        </form>

                    ) : (

                        <>

                            <p>

                                Entrada:
                                {" "}
                                {formatarDataHora(jornadaAtiva.entrada)}

                            </p>

                            <button
                                type="button"
                                className="botao-cancelar"
                                disabled={Boolean(descansoAtivo)}
                                onClick={registrarSaida}
                            >

                                <LogOut size={19} />

                                Registrar saída

                            </button>

                        </>

                    )}

                </article>

                <article className="card-operacional">

                    <div className="funcionario-secao-cabecalho">

                        <h2>Controle de intervalos</h2>

                        <Coffee size={26} />

                    </div>

                    {!jornadaAtiva ? (

                        <div className="funcionario-estado-vazio">

                            <Coffee size={42} />

                            <p>
                                Registre sua entrada para
                                iniciar um intervalo.
                            </p>

                        </div>

                    ) : (

                        <>

                            <p>

                                {descansoAtivo
                                    ? "Registre uma imagem para finalizar o intervalo."
                                    : "Registre uma imagem para iniciar o intervalo."}

                            </p>

                            <label className="upload-funcionario">

                                <Camera size={34} />

                                <strong>
                                    Adicionar fotografia
                                </strong>

                                <small>JPG, PNG ou WEBP · Até 1 MB</small>

                                <input
                                    key={descansoAtivo?.id || "inicio"}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    capture="user"
                                    onChange={carregarFoto}
                                />

                            </label>

                            {foto && (

                                <img
                                    src={foto}
                                    alt="Prévia da fotografia demonstrativa"
                                    className="foto-jornada-funcionario"
                                />

                            )}

                            <button
                                type="button"
                                className="botao-primario"
                                disabled={!foto}
                                onClick={registrarIntervalo}
                            >

                                <Camera size={19} />

                                {descansoAtivo
                                    ? "Finalizar intervalo"
                                    : "Iniciar intervalo"}

                            </button>

                        </>

                    )}

                </article>

            </div>

            <article className="card-operacional">

                <div className="funcionario-secao-cabecalho">

                    <h2>Histórico de jornadas</h2>

                    <History size={24} />

                </div>

                {jornadas.length === 0 ? (

                    <div className="funcionario-estado-vazio">

                        <Clock size={42} />

                        <p>Nenhuma jornada registrada.</p>

                    </div>

                ) : (

                    <div className="lista-jornadas-funcionario">

                        {[...jornadas].reverse().map((item) => (

                            <article
                                key={item.id}
                                className="item-jornada-funcionario"
                            >

                                <h3>
                                    {formatarDataHora(item.entrada)}
                                </h3>

                                <p>

                                    Saída:
                                    {" "}
                                    {item.saida
                                        ? formatarDataHora(item.saida)
                                        : "Em andamento"}

                                </p>

                                <p>Armário: {item.armario}</p>

                                <p>

                                    Tempo líquido:
                                    {" "}
                                    <strong>

                                        {formatarDuracao(
                                            calcularJornada(item, agora)
                                        )}

                                    </strong>

                                </p>

                                <p>
                                    Intervalos: {item.descansos.length}
                                </p>

                                {item.descansos.map(
                                    (descanso, indice) => (

                                        <details
                                            key={descanso.id}
                                            className="detalhes-intervalo"
                                        >

                                            <summary>
                                                Intervalo {indice + 1}
                                            </summary>

                                            <p>

                                                Início:
                                                {" "}
                                                {formatarDataHora(descanso.inicio)}

                                            </p>

                                            <p>

                                                Fim:
                                                {" "}
                                                {descanso.fim
                                                    ? formatarDataHora(descanso.fim)
                                                    : "Em andamento"}

                                            </p>

                                            <div className="fotos-intervalo-funcionario">

                                                {descanso.fotoInicio && (

                                                    <img
                                                        src={descanso.fotoInicio}
                                                        alt="Registro de início do intervalo"
                                                    />

                                                )}

                                                {descanso.fotoFim && (

                                                    <img
                                                        src={descanso.fotoFim}
                                                        alt="Registro de fim do intervalo"
                                                    />

                                                )}

                                            </div>

                                        </details>

                                    )
                                )}

                            </article>

                        ))}

                    </div>

                )}

            </article>

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    Controle de acesso e jornada exclusivamente
                    demonstrativo. Não realiza reconhecimento
                    facial, abertura física de portas ou armários,
                    nem substitui um sistema oficial de ponto.
                </p>

            </div>

        </section>
    );
}

export default JornadaFuncionario;
