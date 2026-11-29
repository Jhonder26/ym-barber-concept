
import { useState } from "react";

import {
    Package,
    Search,
    AlertTriangle,
    PackageX,
    PackageCheck,
    ShoppingBag,
    Scissors,
    Coffee,
    ArrowDownLeft,
    ArrowUpRight,
    History,
    ShieldCheck
} from "lucide-react";

import { useComanda } from "../../contexts/ComandaContext";

import {
    categoriasProdutos,
    finalidadesProdutos
} from "../../data/produtos";

import {
    obterSituacaoEstoque,
    formatarMoeda,
    formatarDataHora
} from "../../utils/comandaUtils";

function EstoqueFuncionario() {

    const {
        produtos,
        movimentacoes
    } = useComanda();

    const [busca, setBusca] = useState("");
    const [categoria, setCategoria] = useState("todos");
    const [finalidade, setFinalidade] = useState("todos");
    const [situacao, setSituacao] = useState("todos");
    const [aba, setAba] = useState("produtos");

    const produtosAtivos = produtos.filter(
        (produto) => produto.ativo
    );

    const estoqueBaixo = produtosAtivos.filter(
        (produto) =>
            produto.estoque > 0 &&
            produto.estoque <= produto.estoqueMinimo
    );

    const semEstoque = produtosAtivos.filter(
        (produto) => produto.estoque <= 0
    );

    const valorEstoque = produtosAtivos.reduce(
        (total, produto) =>
            total + produto.estoque * produto.custo,
        0
    );

    const produtosFiltrados = produtos
        .filter((produto) => {

            const texto = [
                produto.nome,
                produto.codigo,
                produto.categoria
            ].join(" ").toLowerCase();

            const estado = obterSituacaoEstoque(produto);

            return (
                texto.includes(busca.trim().toLowerCase()) &&
                (
                    categoria === "todos" ||
                    produto.categoria === categoria
                ) &&
                (
                    finalidade === "todos" ||
                    produto.finalidade === finalidade
                ) &&
                (
                    situacao === "todos" ||
                    estado.classe === situacao
                )
            );

        })
        .sort(
            (a, b) => a.nome.localeCompare(b.nome, "pt-BR")
        );

    const movimentacoesFiltradas = movimentacoes
        .filter((item) => {

            const produto = produtos.find(
                (registro) => registro.id === item.produtoId
            );

            const texto = [
                item.produtoNome,
                item.motivo,
                item.tipo
            ].join(" ").toLowerCase();

            return (
                texto.includes(busca.trim().toLowerCase()) &&
                (
                    categoria === "todos" ||
                    produto?.categoria === categoria
                ) &&
                (
                    finalidade === "todos" ||
                    produto?.finalidade === finalidade
                )
            );

        })
        .sort(
            (a, b) => b.data.localeCompare(a.data)
        );

    const indicadores = [
        {
            titulo: "Produtos ativos",
            valor: produtosAtivos.length,
            icone: Package
        },
        {
            titulo: "Estoque baixo",
            valor: estoqueBaixo.length,
            icone: AlertTriangle
        },
        {
            titulo: "Sem estoque",
            valor: semEstoque.length,
            icone: PackageX
        },
        {
            titulo: "Valor em estoque",
            valor: formatarMoeda(valorEstoque),
            icone: PackageCheck
        }
    ];

    const grupos = [
        {
            id: finalidadesProdutos.VENDA,
            nome: "Produtos para venda",
            descricao: "Consumo dos clientes",
            icone: ShoppingBag
        },
        {
            id: finalidadesProdutos.PROFISSIONAL,
            nome: "Materiais profissionais",
            descricao: "Utilização nos serviços",
            icone: Scissors
        },
        {
            id: finalidadesProdutos.INTERNO,
            nome: "Consumo interno",
            descricao: "Alimentação dos colaboradores",
            icone: Coffee
        }
    ];

    function limparFiltros() {

        setBusca("");
        setCategoria("todos");
        setFinalidade("todos");
        setSituacao("todos");

    }

    function obterNomeFinalidade(valor) {

        const grupo = grupos.find(
            (item) => item.id === valor
        );

        return grupo?.nome || valor;

    }

    return (
        <section className="pagina-estoque-funcionario">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        CONTROLE DE INVENTÁRIO
                    </span>

                    <h1>Gestão de estoque</h1>

                    <p>
                        Consulte produtos, materiais,
                        disponibilidades e movimentações.
                    </p>

                </div>

            </div>

            <div className="grade-indicadores-funcionario">

                {indicadores.map((item) => {

                    const Icone = item.icone;

                    return (

                        <article
                            className="card-indicador-funcionario"
                            key={item.titulo}
                        >

                            <div className="indicador-funcionario-icone">
                                <Icone size={24} />
                            </div>

                            <span>{item.titulo}</span>

                            <strong>{item.valor}</strong>

                        </article>

                    );

                })}

            </div>

            <div className="grade-grupos-estoque">

                {grupos.map((grupo) => {

                    const Icone = grupo.icone;

                    const quantidade = produtosAtivos.filter(
                        (produto) =>
                            produto.finalidade === grupo.id
                    ).length;

                    return (

                        <button
                            type="button"
                            key={grupo.id}
                            className={`card-grupo-estoque ${
                                finalidade === grupo.id
                                    ? "ativo"
                                    : ""
                            }`}
                            onClick={() => {

                                setFinalidade(
                                    finalidade === grupo.id
                                        ? "todos"
                                        : grupo.id
                                );

                                setCategoria("todos");
                                setAba("produtos");

                            }}
                        >

                            <Icone size={28} />

                            <h3>{grupo.nome}</h3>

                            <strong>{quantidade}</strong>

                            <span>{grupo.descricao}</span>

                        </button>

                    );

                })}

            </div>

            <div className="abas-operacionais">

                <button
                    type="button"
                    className={aba === "produtos" ? "ativo" : ""}
                    onClick={() => setAba("produtos")}
                >

                    <Package size={19} />

                    Produtos

                </button>

                <button
                    type="button"
                    className={aba === "movimentacoes" ? "ativo" : ""}
                    onClick={() => setAba("movimentacoes")}
                >

                    <History size={19} />

                    Movimentações

                </button>

            </div>

            <div className="filtros-funcionario">

                <div className="busca-funcionario">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Buscar produto ou categoria..."
                        aria-label="Buscar no estoque"
                        value={busca}
                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }
                    />

                </div>

                <div className="campo-formulario">

                    <label htmlFor="categoriaEstoque">
                        Categoria
                    </label>

                    <select
                        id="categoriaEstoque"
                        value={categoria}
                        onChange={(evento) =>
                            setCategoria(evento.target.value)
                        }
                    >

                        <option value="todos">
                            Todas
                        </option>

                        {categoriasProdutos.map(
                            (item) => (

                                <option
                                    key={item}
                                    value={item}
                                >
                                    {item}
                                </option>

                            )
                        )}

                    </select>

                </div>

                <div className="campo-formulario">

                    <label htmlFor="finalidadeEstoque">
                        Finalidade
                    </label>

                    <select
                        id="finalidadeEstoque"
                        value={finalidade}
                        onChange={(evento) =>
                            setFinalidade(evento.target.value)
                        }
                    >

                        <option value="todos">
                            Todas
                        </option>

                        {grupos.map((grupo) => (

                            <option
                                key={grupo.id}
                                value={grupo.id}
                            >
                                {grupo.nome}
                            </option>

                        ))}

                    </select>

                </div>

                {aba === "produtos" && (

                    <div className="campo-formulario">

                        <label htmlFor="situacaoEstoque">
                            Situação
                        </label>

                        <select
                            id="situacaoEstoque"
                            value={situacao}
                            onChange={(evento) =>
                                setSituacao(evento.target.value)
                            }
                        >

                            <option value="todos">
                                Todas
                            </option>

                            <option value="disponivel">
                                Disponível
                            </option>

                            <option value="estoque-baixo">
                                Estoque baixo
                            </option>

                            <option value="sem-estoque">
                                Sem estoque
                            </option>

                            <option value="inativo">
                                Inativo
                            </option>

                        </select>

                    </div>

                )}

                <button
                    type="button"
                    className="botao-secundario"
                    onClick={limparFiltros}
                >
                    Limpar filtros
                </button>

            </div>

            {aba === "produtos" ? (

                <>

                    <p className="total-registros-funcionario">

                        {produtosFiltrados.length} produto(s)
                        encontrado(s)

                    </p>

                    {produtosFiltrados.length === 0 ? (

                        <div className="funcionario-estado-vazio">

                            <Package size={48} />

                            <h3>Nenhum produto encontrado</h3>

                            <p>
                                Altere os filtros para consultar
                                outros produtos.
                            </p>

                        </div>

                    ) : (

                        <div className="tabela-operacional-container">

                            <table className="tabela-operacional">

                                <thead>

                                    <tr>

                                        <th>Produto</th>
                                        <th>Finalidade</th>
                                        <th>Estoque</th>
                                        <th>Mínimo</th>
                                        <th>Custo unitário</th>
                                        <th>Preço de venda</th>
                                        <th>Situação</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {produtosFiltrados.map(
                                        (produto) => {

                                            const estado =
                                                obterSituacaoEstoque(produto);

                                            return (

                                                <tr key={produto.id}>

                                                    <td>

                                                        <div className="produto-tabela-info">

                                                            <strong>
                                                                {produto.nome}
                                                            </strong>

                                                            <small>
                                                                {produto.codigo}
                                                            </small>

                                                            <span>
                                                                {produto.categoria}
                                                            </span>

                                                        </div>

                                                    </td>

                                                    <td>

                                                        {obterNomeFinalidade(
                                                            produto.finalidade
                                                        )}

                                                    </td>

                                                    <td>

                                                        <strong>
                                                            {produto.estoque}
                                                        </strong>

                                                        {" "}
                                                        {produto.unidade}

                                                    </td>

                                                    <td>
                                                        {produto.estoqueMinimo}
                                                    </td>

                                                    <td>

                                                        {formatarMoeda(
                                                            produto.custo
                                                        )}

                                                    </td>

                                                    <td>

                                                        {produto.finalidade === finalidadesProdutos.VENDA
                                                            ? formatarMoeda(produto.preco)
                                                            : "Não se aplica"}

                                                    </td>

                                                    <td>

                                                        <span
                                                            className={`status-operacional ${
                                                                estado.classe
                                                            }`}
                                                        >
                                                            {estado.status}
                                                        </span>

                                                    </td>

                                                </tr>

                                            );

                                        }
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </>

            ) : (

                <>

                    <p className="total-registros-funcionario">

                        {movimentacoesFiltradas.length}
                        {" "}
                        movimentação(ões)

                    </p>

                    {movimentacoesFiltradas.length === 0 ? (

                        <div className="funcionario-estado-vazio">

                            <History size={48} />

                            <h3>Nenhuma movimentação registrada</h3>

                            <p>
                                As entradas e saídas registradas
                                aparecerão nesta área.
                            </p>

                        </div>

                    ) : (

                        <div className="tabela-operacional-container">

                            <table className="tabela-operacional">

                                <thead>

                                    <tr>

                                        <th>Data e hora</th>
                                        <th>Produto</th>
                                        <th>Tipo</th>
                                        <th>Quantidade</th>
                                        <th>Motivo</th>
                                        <th>Custo total</th>
                                        <th>Responsável</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {movimentacoesFiltradas.map(
                                        (item) => (

                                            <tr key={item.id}>

                                                <td>
                                                    {formatarDataHora(item.data)}
                                                </td>

                                                <td>
                                                    {item.produtoNome}
                                                </td>

                                                <td>

                                                    <span className="tipo-movimentacao">

                                                        {item.tipo === "Entrada" ? (
                                                            <ArrowDownLeft size={17} />
                                                        ) : (
                                                            <ArrowUpRight size={17} />
                                                        )}

                                                        {item.tipo}

                                                    </span>

                                                </td>

                                                <td>
                                                    {item.quantidade}
                                                </td>

                                                <td>
                                                    {item.motivo}
                                                </td>

                                                <td>

                                                    {formatarMoeda(
                                                        item.quantidade *
                                                        item.custoUnitario
                                                    )}

                                                </td>

                                                <td>
                                                    {item.responsavelId}
                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </>

            )}

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    O estoque é compartilhado com o sistema
                    de comandas. As entregas de produtos
                    atualizam automaticamente as quantidades
                    e o histórico de movimentações.
                </p>

            </div>

        </section>
    );
}

export default EstoqueFuncionario;
