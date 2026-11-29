
import { useState } from "react";

import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Plus,
    Receipt,
    Search,
    X,
    CalendarDays,
    Download
} from "lucide-react";

import {
    useFinanceiro,
    categoriasDespesas,
    formasPagamentoFinanceiro
} from "../../contexts/FinanceiroContext";

import {
    formatarMoeda,
    formatarData,
    obterDataLocal,
    filtrarPorPeriodo
} from "../../utils/financeiroUtils";

const formularioInicial = () => ({
    descricao: "",
    categoria: "",
    valor: "",
    data: obterDataLocal(),
    formaPagamento: "",
    fornecedor: "",
    observacoes: ""
});

function FinanceiroAdmin() {

    const {
        despesas,
        transacoes,
        registrarDespesa,
        cancelarDespesa,
        consultarPeriodo,
        erroArmazenamento
    } = useFinanceiro();

    const [formulario, setFormulario] =
        useState(formularioInicial);

    const [mostrarFormulario, setMostrarFormulario] =
        useState(false);

    const [busca, setBusca] = useState("");

    const [tipo, setTipo] = useState("Todos");

    const [inicio, setInicio] = useState("");

    const [fim, setFim] = useState("");

    const [mensagem, setMensagem] = useState(null);

    const [cancelamento, setCancelamento] =
        useState(null);

    const [motivo, setMotivo] = useState("");

    const periodoValido =
        !inicio || !fim || inicio <= fim;

    const { resumo } = consultarPeriodo(inicio, fim);

    const registros = filtrarPorPeriodo(
        transacoes,
        inicio,
        fim
    ).filter((item) => {

        const texto = [
            item.descricao,
            item.categoria,
            item.cliente,
            item.referencia
        ].join(" ").toLowerCase();

        return (
            texto.includes(busca.toLowerCase()) &&
            (tipo === "Todos" || item.tipo === tipo)
        );

    });

    const despesasCanceladas = despesas.filter(
        (item) => item.status === "Cancelado"
    );

    function alterarCampo(evento) {

        const { name, value } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));

    }

    function salvarDespesa(evento) {

        evento.preventDefault();

        const resultado = registrarDespesa(formulario);

        setMensagem(resultado);

        if (resultado.sucesso) {

            setFormulario(formularioInicial());

            setMostrarFormulario(false);

        }

    }

    function confirmarCancelamento(evento) {

        evento.preventDefault();

        const resultado = cancelarDespesa(
            cancelamento.id,
            motivo
        );

        setMensagem(resultado);

        if (resultado.sucesso) {

            setCancelamento(null);

            setMotivo("");

        }

    }

    function exportarCSV() {

        function escapar(valor) {

            let texto = String(valor ?? "");

            if (/^[\s]*[=+\-@\t\r]/.test(texto)) {
                texto = "'" + texto;
            }

            return `"${texto.replaceAll('"', '""')}"`;

        }

        const linhas = [
            [
                "Data",
                "Descrição",
                "Tipo",
                "Categoria",
                "Valor",
                "Origem"
            ],

            ...registros.map((item) => [
                formatarData(item.data),
                item.descricao,
                item.tipo,
                item.categoria,
                Number(item.valor).toFixed(2)
                    .replace(".", ","),
                item.origem
            ])
        ];

        const conteudo = linhas.map(
            (linha) => linha.map(escapar).join(";")
        ).join("\n");

        const arquivo = new Blob(
            ["\uFEFF", conteudo],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(arquivo);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `ym-financeiro-${obterDataLocal()}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }

    const indicadores = [
        {
            titulo: "Receitas recebidas",
            valor: resumo.totalReceitas,
            icone: TrendingUp
        },
        {
            titulo: "Despesas registradas",
            valor: resumo.totalDespesas,
            icone: TrendingDown
        },
        {
            titulo: "Custos operacionais",
            valor: resumo.totalCustos,
            icone: Receipt
        },
        {
            titulo: "Saldo de caixa",
            valor: resumo.saldoCaixa,
            icone: Wallet
        },
        {
            titulo: "Resultado operacional estimado",
            valor: resumo.resultadoOperacional,
            icone: TrendingUp
        }
    ];

    return (

        <div className="pagina-admin financeiro-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        GESTÃO FINANCEIRA
                    </span>

                    <h1>Controle financeiro</h1>

                    <p>
                        Acompanhe receitas, despesas,
                        custos e resultados da empresa.
                    </p>

                </div>

                <button
                    type="button"
                    className="botao-primario"
                    onClick={() =>
                        setMostrarFormulario(
                            !mostrarFormulario
                        )
                    }
                >

                    {mostrarFormulario
                        ? <X size={19} />
                        : <Plus size={19} />
                    }

                    {mostrarFormulario
                        ? "Fechar formulário"
                        : "Nova despesa"
                    }

                </button>

            </section>

            {mensagem && (

                <div
                    role="status"
                    className={
                        mensagem.sucesso
                            ? "mensagem-sucesso"
                            : "mensagem-erro"
                    }
                >
                    {mensagem.mensagem}
                </div>

            )}

            {erroArmazenamento && (
                <div className="mensagem-erro">
                    {erroArmazenamento}
                </div>
            )}

            {mostrarFormulario && (

                <section className="admin-card">

                    <div className="admin-card-cabecalho">

                        <div>

                            <h2>Registrar despesa</h2>

                            <p>
                                Informe os dados da despesa
                                administrativa.
                            </p>

                        </div>

                        <Receipt size={24} />

                    </div>

                    <form
                        className="admin-formulario"
                        onSubmit={salvarDespesa}
                    >

                        <div className="admin-grade-formulario">

                            <div className="campo-formulario">

                                <label htmlFor="descricao">
                                    Descrição
                                </label>

                                <input
                                    id="descricao"
                                    name="descricao"
                                    value={formulario.descricao}
                                    onChange={alterarCampo}
                                    placeholder="Ex.: Aluguel mensal"
                                    required
                                    maxLength={150}
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="categoria">
                                    Categoria
                                </label>

                                <select
                                    id="categoria"
                                    name="categoria"
                                    value={formulario.categoria}
                                    onChange={alterarCampo}
                                    required
                                >

                                    <option value="">
                                        Selecione
                                    </option>

                                    {categoriasDespesas.map(
                                        (item) => (
                                            <option key={item}>
                                                {item}
                                            </option>
                                        )
                                    )}

                                </select>

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="valor">
                                    Valor (R$)
                                </label>

                                <input
                                    id="valor"
                                    name="valor"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={formulario.valor}
                                    onChange={alterarCampo}
                                    required
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="data">
                                    Data do pagamento
                                </label>

                                <input
                                    id="data"
                                    name="data"
                                    type="date"
                                    max={obterDataLocal()}
                                    value={formulario.data}
                                    onChange={alterarCampo}
                                    required
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="formaPagamento">
                                    Forma de pagamento
                                </label>

                                <select
                                    id="formaPagamento"
                                    name="formaPagamento"
                                    value={
                                        formulario.formaPagamento
                                    }
                                    onChange={alterarCampo}
                                    required
                                >

                                    <option value="">
                                        Selecione
                                    </option>

                                    {formasPagamentoFinanceiro.map(
                                        (item) => (
                                            <option key={item}>
                                                {item}
                                            </option>
                                        )
                                    )}

                                </select>

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="fornecedor">
                                    Fornecedor
                                </label>

                                <input
                                    id="fornecedor"
                                    name="fornecedor"
                                    value={formulario.fornecedor}
                                    onChange={alterarCampo}
                                    maxLength={150}
                                    placeholder="Opcional"
                                />

                            </div>

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="observacoes">
                                Observações
                            </label>

                            <textarea
                                id="observacoes"
                                name="observacoes"
                                rows={4}
                                maxLength={500}
                                value={formulario.observacoes}
                                onChange={alterarCampo}
                            />

                        </div>

                        <button
                            type="submit"
                            className="botao-primario"
                        >
                            Registrar despesa
                        </button>

                    </form>

                </section>

            )}

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <h2>Período de análise</h2>

                    <CalendarDays size={23} />

                </div>

                <div className="admin-filtros">

                    <div className="campo-formulario">

                        <label htmlFor="financeiro-inicio">
                            Data inicial
                        </label>

                        <input
                            id="financeiro-inicio"
                            type="date"
                            value={inicio}
                            onChange={(e) =>
                                setInicio(e.target.value)
                            }
                        />

                    </div>

                    <div className="campo-formulario">

                        <label htmlFor="financeiro-fim">
                            Data final
                        </label>

                        <input
                            id="financeiro-fim"
                            type="date"
                            value={fim}
                            onChange={(e) =>
                                setFim(e.target.value)
                            }
                        />

                    </div>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={() => {
                            setInicio("");
                            setFim("");
                            setBusca("");
                            setTipo("Todos");
                        }}
                    >
                        Limpar filtros
                    </button>

                </div>

                {!periodoValido && (
                    <p className="mensagem-erro">
                        A data inicial deve ser anterior
                        ou igual à data final.
                    </p>
                )}

            </section>

            <section className="admin-grade-indicadores">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            key={item.titulo}
                            className="admin-card-indicador"
                        >

                            <div className="admin-indicador-icone">
                                <Icone size={23} />
                            </div>

                            <span>{item.titulo}</span>

                            <strong>
                                {periodoValido
                                    ? formatarMoeda(item.valor)
                                    : "—"
                                }
                            </strong>

                        </article>

                    );

                })}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Movimentações financeiras</h2>

                        <p>
                            Receitas automáticas,
                            despesas e custos registrados.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={exportarCSV}
                        disabled={
                            !periodoValido ||
                            registros.length === 0
                        }
                    >

                        <Download size={18} />

                        Exportar CSV

                    </button>

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar movimentações"
                            placeholder="Buscar movimentação..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Tipo de movimentação"
                        value={tipo}
                        onChange={(e) =>
                            setTipo(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Receita</option>

                        <option>Despesa</option>

                        <option>Custo</option>

                    </select>

                </div>

                <div className="admin-tabela-container">

                    <table className="admin-tabela">

                        <thead>

                            <tr>
                                <th>Data</th>
                                <th>Descrição</th>
                                <th>Categoria</th>
                                <th>Tipo</th>
                                <th>Valor</th>
                                <th>Origem</th>
                                <th>Ações</th>
                            </tr>

                        </thead>

                        <tbody>

                            {registros.map((item) => (

                                <tr key={item.id}>

                                    <td>
                                        {formatarData(item.data)}
                                    </td>

                                    <td>{item.descricao}</td>

                                    <td>{item.categoria}</td>

                                    <td>{item.tipo}</td>

                                    <td
                                        className={
                                            item.tipo === "Receita"
                                                ? "valor-positivo"
                                                : "valor-negativo"
                                        }
                                    >
                                        {item.tipo === "Receita"
                                            ? "+ "
                                            : "− "
                                        }

                                        {formatarMoeda(item.valor)}

                                    </td>

                                    <td>{item.origem}</td>

                                    <td>

                                        {item.tipo === "Despesa" ? (

                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                onClick={() => {
                                                    setCancelamento(item);
                                                    setMotivo("");
                                                }}
                                            >
                                                Cancelar
                                            </button>

                                        ) : (

                                            <small>Automático</small>

                                        )}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Wallet size={36} />

                        <p>
                            Nenhuma movimentação encontrada.
                        </p>

                    </div>

                )}

            </section>

            {cancelamento && (

                <section className="admin-card">

                    <h2>Cancelar despesa</h2>

                    <p>
                        {cancelamento.descricao}
                        {" — "}
                        {formatarMoeda(cancelamento.valor)}
                    </p>

                    <form
                        className="admin-formulario"
                        onSubmit={confirmarCancelamento}
                    >

                        <div className="campo-formulario">

                            <label htmlFor="motivo-cancelamento">
                                Motivo do cancelamento
                            </label>

                            <textarea
                                id="motivo-cancelamento"
                                value={motivo}
                                onChange={(e) =>
                                    setMotivo(e.target.value)
                                }
                                required
                                minLength={5}
                                maxLength={500}
                            />

                        </div>

                        <div className="admin-acoes">

                            <button
                                type="submit"
                                className="botao-primario"
                            >
                                Confirmar cancelamento
                            </button>

                            <button
                                type="button"
                                className="botao-secundario"
                                onClick={() =>
                                    setCancelamento(null)
                                }
                            >
                                Voltar
                            </button>

                        </div>

                    </form>

                </section>

            )}

            <section className="admin-card">

                <h2>Histórico de despesas canceladas</h2>

                {despesasCanceladas.length === 0 ? (

                    <p>Nenhuma despesa cancelada.</p>

                ) : (

                    <div className="admin-lista-movimentos">

                        {despesasCanceladas.map((item) => (

                            <div
                                className="admin-movimento"
                                key={item.id}
                            >

                                <div className="admin-movimento-info">

                                    <strong>
                                        {item.descricao}
                                    </strong>

                                    <small>
                                        {item.motivoCancelamento}
                                    </small>

                                    <small>
                                        Cancelado em:
                                        {" "}
                                        {formatarData(item.canceladoEm)}
                                    </small>

                                </div>

                                <strong>
                                    {formatarMoeda(item.valor)}
                                </strong>

                            </div>

                        ))}

                    </div>

                )}

            </section>

            <div className="admin-aviso-academico">

                <Receipt size={22} />

                <p>
                    Controle financeiro demonstrativo.
                    As operações são simuladas e não
                    possuem validade contábil ou fiscal.
                </p>

            </div>

        </div>

    );

}

export default FinanceiroAdmin;
