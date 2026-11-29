
import { useState } from "react";

import {
    Package,
    AlertTriangle,
    Wallet,
    Search,
    Plus,
    ArrowDownLeft,
    ArrowUpRight,
    History,
    Boxes
} from "lucide-react";

import {
    useComanda
} from "../../contexts/ComandaContext";

import {
    categoriasProdutos
} from "../../data/produtos";

import {
    obterSituacaoEstoque
} from "../../utils/comandaUtils";

import {
    formatarMoeda,
    formatarData
} from "../../utils/financeiroUtils";

const formularioInicial = {
    produtoId: "",
    tipo: "Entrada",
    quantidade: "",
    motivo: ""
};

function EstoqueAdmin() {

    const {
        produtos,
        movimentacoes,
        registrarMovimentacao,
        erroArmazenamento
    } = useComanda();

    const [busca, setBusca] = useState("");

    const [categoria, setCategoria] =
        useState("Todos");

    const [finalidade, setFinalidade] =
        useState("Todos");

    const [situacao, setSituacao] =
        useState("Todos");

    const [tipoMovimento, setTipoMovimento] =
        useState("Todos");

    const [mostrarFormulario, setMostrarFormulario] =
        useState(false);

    const [formulario, setFormulario] =
        useState(formularioInicial);

    const [mensagem, setMensagem] =
        useState(null);

    const produtosAtivos = produtos.filter(
        (item) => item.ativo
    );

    const estoqueBaixo = produtosAtivos.filter(
        (item) =>
            item.estoque > 0 &&
            item.estoque <= item.estoqueMinimo
    );

    const esgotados = produtosAtivos.filter(
        (item) => item.estoque === 0
    );

    const valorEstoque = produtosAtivos.reduce(
        (total, item) =>
            total +
            Number(item.estoque) *
            Number(item.custo),
        0
    );

    const indicadores = [
        {
            titulo: "Produtos cadastrados",
            valor: produtos.length,
            icone: Package
        },
        {
            titulo: "Unidades em estoque",
            valor: produtosAtivos.reduce(
                (total, item) =>
                    total + Number(item.estoque),
                0
            ),
            icone: Boxes
        },
        {
            titulo: "Estoque baixo",
            valor: estoqueBaixo.length,
            icone: AlertTriangle
        },
        {
            titulo: "Produtos esgotados",
            valor: esgotados.length,
            icone: AlertTriangle
        },
        {
            titulo: "Valor estimado do estoque",
            valor: formatarMoeda(valorEstoque),
            icone: Wallet
        }
    ];

    const registros = produtos.filter((item) => {

        const texto = [
            item.nome,
            item.codigo,
            item.categoria
        ].join(" ").toLowerCase();

        const estado = obterSituacaoEstoque(item);

        return (

            texto.includes(busca.toLowerCase()) &&

            (
                categoria === "Todos" ||
                item.categoria === categoria
            ) &&

            (
                finalidade === "Todos" ||
                item.finalidade === finalidade
            ) &&

            (
                situacao === "Todos" ||
                estado.status === situacao
            )

        );

    }).sort(
        (a, b) => a.nome.localeCompare(b.nome, "pt-BR")
    );

    const historico = movimentacoes.filter(
        (item) =>
            tipoMovimento === "Todos" ||
            item.tipo === tipoMovimento
    ).sort(
        (a, b) =>
            new Date(b.data) - new Date(a.data)
    );

    const produtoSelecionado = produtos.find(
        (item) =>
            String(item.id) === formulario.produtoId
    );

    function alterarCampo(evento) {

        const { name, value } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));

    }

    function registrar(evento) {

        evento.preventDefault();

        if (!window.confirm(
            "Confirmar esta movimentação de estoque?"
        )) return;

        const resultado = registrarMovimentacao({

            produtoId: Number(formulario.produtoId),

            quantidade: Number(formulario.quantidade),

            tipo: formulario.tipo,

            motivo: formulario.motivo

        });

        setMensagem(resultado);

        if (resultado.sucesso) {

            setFormulario(formularioInicial);

            setMostrarFormulario(false);

        }

    }

    function prepararMovimentacao(produto, tipo) {

        setFormulario({

            produtoId: String(produto.id),

            tipo,

            quantidade: "",

            motivo: ""

        });

        setMostrarFormulario(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }

    function nomeFinalidade(valor) {

        const nomes = {
            venda: "Venda ao cliente",
            profissional: "Uso profissional",
            interno: "Consumo interno"
        };

        return nomes[valor] || valor;

    }

    return (

        <div className="pagina-admin estoque-admin">

            <section className="admin-boas-vindas">

                <div>

                    <span className="admin-etiqueta">
                        GESTÃO DE INVENTÁRIO
                    </span>

                    <h1>Controle de estoque</h1>

                    <p>
                        Gerencie produtos, materiais
                        profissionais e recursos internos.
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

                    <Plus size={19} />

                    {mostrarFormulario
                        ? "Fechar formulário"
                        : "Nova movimentação"}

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

                            <h2>Registrar movimentação</h2>

                            <p>
                                Controle manual de entradas
                                e saídas de produtos.
                            </p>

                        </div>

                        <Package size={24} />

                    </div>

                    <form
                        className="admin-formulario"
                        onSubmit={registrar}
                    >

                        <div className="admin-grade-formulario">

                            <div className="campo-formulario">

                                <label htmlFor="estoque-produto">
                                    Produto
                                </label>

                                <select
                                    id="estoque-produto"
                                    name="produtoId"
                                    value={formulario.produtoId}
                                    onChange={alterarCampo}
                                    required
                                >

                                    <option value="">
                                        Selecione um produto
                                    </option>

                                    {produtosAtivos.map(
                                        (item) => (

                                            <option
                                                key={item.id}
                                                value={item.id}
                                            >

                                                {item.nome}
                                                {" — "}
                                                {item.estoque} un.

                                            </option>

                                        )
                                    )}

                                </select>

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="estoque-tipo">
                                    Tipo de movimentação
                                </label>

                                <select
                                    id="estoque-tipo"
                                    name="tipo"
                                    value={formulario.tipo}
                                    onChange={alterarCampo}
                                >

                                    <option>Entrada</option>

                                    <option>Saída</option>

                                </select>

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="estoque-quantidade">
                                    Quantidade
                                </label>

                                <input
                                    id="estoque-quantidade"
                                    name="quantidade"
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={formulario.quantidade}
                                    onChange={alterarCampo}
                                    required
                                />

                            </div>

                            <div className="campo-formulario">

                                <label htmlFor="estoque-motivo">
                                    Motivo
                                </label>

                                <input
                                    id="estoque-motivo"
                                    name="motivo"
                                    value={formulario.motivo}
                                    onChange={alterarCampo}
                                    placeholder="Ex.: Reposição de estoque"
                                    minLength={3}
                                    maxLength={150}
                                    required
                                />

                            </div>

                        </div>

                        {produtoSelecionado && (

                            <div className="admin-aviso-academico">

                                <Package size={22} />

                                <div>

                                    <strong>
                                        {produtoSelecionado.nome}
                                    </strong>

                                    <p>
                                        Estoque atual:
                                        {" "}
                                        {produtoSelecionado.estoque}
                                        {" "}
                                        unidades.
                                    </p>

                                    <p>
                                        Custo unitário:
                                        {" "}
                                        {formatarMoeda(
                                            produtoSelecionado.custo
                                        )}
                                    </p>

                                </div>

                            </div>

                        )}

                        <div className="admin-acoes">

                            <button
                                type="submit"
                                className="botao-primario"
                            >

                                Confirmar movimentação

                            </button>

                            <button
                                type="button"
                                className="botao-secundario"
                                onClick={() =>
                                    setMostrarFormulario(false)
                                }
                            >

                                Cancelar

                            </button>

                        </div>

                    </form>

                </section>

            )}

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

                            <strong>{item.valor}</strong>

                        </article>

                    );

                })}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Inventário de produtos</h2>

                        <p>
                            {registros.length} produto(s)
                            encontrado(s).
                        </p>

                    </div>

                    <Boxes size={24} />

                </div>

                <div className="admin-filtros">

                    <div className="admin-busca">

                        <Search size={19} />

                        <input
                            aria-label="Buscar produtos"
                            placeholder="Nome ou código..."
                            value={busca}
                            onChange={(e) =>
                                setBusca(e.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Categoria"
                        value={categoria}
                        onChange={(e) =>
                            setCategoria(e.target.value)
                        }
                    >

                        <option value="Todos">
                            Todas as categorias
                        </option>

                        {categoriasProdutos.map(
                            (item) => (

                                <option key={item}>
                                    {item}
                                </option>

                            )
                        )}

                    </select>

                    <select
                        aria-label="Finalidade"
                        value={finalidade}
                        onChange={(e) =>
                            setFinalidade(e.target.value)
                        }
                    >

                        <option value="Todos">
                            Todas as finalidades
                        </option>

                        <option value="venda">
                            Venda ao cliente
                        </option>

                        <option value="profissional">
                            Uso profissional
                        </option>

                        <option value="interno">
                            Consumo interno
                        </option>

                    </select>

                    <select
                        aria-label="Situação do estoque"
                        value={situacao}
                        onChange={(e) =>
                            setSituacao(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Disponível</option>

                        <option>Estoque baixo</option>

                        <option>Sem estoque</option>

                        <option>Inativo</option>

                    </select>

                </div>

                <div className="admin-tabela-container">

                    <table className="admin-tabela">

                        <thead>

                            <tr>

                                <th>Produto</th>

                                <th>Finalidade</th>

                                <th>Estoque</th>

                                <th>Mínimo</th>

                                <th>Custo unitário</th>

                                <th>Valor em estoque</th>

                                <th>Situação</th>

                                <th>Ações</th>

                            </tr>

                        </thead>

                        <tbody>

                            {registros.map((item) => {

                                const estado =
                                    obterSituacaoEstoque(item);

                                return (

                                    <tr key={item.id}>

                                        <td>

                                            <strong>
                                                {item.nome}
                                            </strong>

                                            <small>
                                                {item.codigo}
                                            </small>

                                        </td>

                                        <td>
                                            {nomeFinalidade(
                                                item.finalidade
                                            )}
                                        </td>

                                        <td>{item.estoque}</td>

                                        <td>{item.estoqueMinimo}</td>

                                        <td>
                                            {formatarMoeda(item.custo)}
                                        </td>

                                        <td>
                                            {formatarMoeda(
                                                item.estoque *
                                                item.custo
                                            )}
                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    `admin-status-estoque ${
                                                        estado.classe
                                                    }`
                                                }
                                            >

                                                {estado.status}

                                            </span>

                                        </td>

                                        <td>

                                            <div className="admin-acoes">

                                                <button
                                                    type="button"
                                                    className="botao-secundario"
                                                    disabled={!item.ativo}
                                                    onClick={() =>
                                                        prepararMovimentacao(
                                                            item,
                                                            "Entrada"
                                                        )
                                                    }
                                                >

                                                    <ArrowDownLeft size={16} />

                                                    Entrada

                                                </button>

                                                <button
                                                    type="button"
                                                    className="botao-secundario"
                                                    disabled={
                                                        !item.ativo ||
                                                        item.estoque <= 0
                                                    }
                                                    onClick={() =>
                                                        prepararMovimentacao(
                                                            item,
                                                            "Saída"
                                                        )
                                                    }
                                                >

                                                    <ArrowUpRight size={16} />

                                                    Saída

                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                );

                            })}

                        </tbody>

                    </table>

                </div>

                {registros.length === 0 && (

                    <div className="admin-estado-vazio">

                        <Package size={40} />

                        <p>Nenhum produto encontrado.</p>

                    </div>

                )}

            </section>

            <section className="admin-card">

                <div className="admin-card-cabecalho">

                    <div>

                        <h2>Histórico de movimentações</h2>

                        <p>
                            Registro de entradas e saídas.
                        </p>

                    </div>

                    <History size={24} />

                </div>

                <div className="admin-filtros">

                    <select
                        aria-label="Tipo de movimentação"
                        value={tipoMovimento}
                        onChange={(e) =>
                            setTipoMovimento(e.target.value)
                        }
                    >

                        <option>Todos</option>

                        <option>Entrada</option>

                        <option>Saída</option>

                    </select>

                </div>

                <div className="admin-tabela-container">

                    <table className="admin-tabela">

                        <thead>

                            <tr>

                                <th>Data</th>

                                <th>Produto</th>

                                <th>Tipo</th>

                                <th>Quantidade</th>

                                <th>Motivo</th>

                                <th>Responsável</th>

                                <th>Valor de custo</th>

                            </tr>

                        </thead>

                        <tbody>

                            {historico.map((item) => (

                                <tr key={item.id}>

                                    <td>
                                        {formatarData(item.data)}
                                    </td>

                                    <td>{item.produtoNome}</td>

                                    <td
                                        className={
                                            item.tipo === "Entrada"
                                                ? "valor-positivo"
                                                : "valor-negativo"
                                        }
                                    >

                                        {item.tipo}

                                    </td>

                                    <td>{item.quantidade}</td>

                                    <td>{item.motivo}</td>

                                    <td>
                                        {item.responsavelNome ||
                                            item.responsavelId}
                                    </td>

                                    <td>
                                        {formatarMoeda(
                                            item.quantidade *
                                            item.custoUnitario
                                        )}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {historico.length === 0 && (

                    <div className="admin-estado-vazio">

                        <History size={36} />

                        <p>Nenhuma movimentação encontrada.</p>

                    </div>

                )}

            </section>

            <div className="admin-aviso-academico">

                <Package size={22} />

                <p>
                    As movimentações atualizam o estoque
                    compartilhado. As entradas representam
                    reposições físicas e não registram
                    automaticamente pagamentos a fornecedores.
                </p>

            </div>

        </div>

    );

}

export default EstoqueAdmin;
