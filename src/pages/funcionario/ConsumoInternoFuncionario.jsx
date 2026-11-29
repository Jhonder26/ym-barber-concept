
import { useState } from "react";

import {
    Coffee,
    Sandwich,
    Package,
    History,
    Wallet,
    CheckCircle2,
    AlertCircle,
    ShieldCheck,
    Minus,
    Plus
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { useComanda } from "../../contexts/ComandaContext";

import { finalidadesProdutos } from "../../data/produtos";

import {
    formatarMoeda,
    formatarDataHora
} from "../../utils/comandaUtils";

function ConsumoInternoFuncionario() {

    const { usuario } = useAuth();

    const {
        produtos,
        movimentacoes,
        registrarConsumoInterno
    } = useComanda();

    const [quantidades, setQuantidades] = useState({});
    const [confirmacao, setConfirmacao] = useState(null);
    const [mensagem, setMensagem] = useState(null);

    const produtosInternos = produtos.filter(
        (produto) =>
            produto.ativo &&
            produto.finalidade === finalidadesProdutos.INTERNO
    );

    const meusConsumos = movimentacoes
        .filter(
            (item) =>
                item.motivo === "Consumo interno" &&
                item.responsavelId === usuario.id
        )
        .sort(
            (a, b) => b.data.localeCompare(a.data)
        );

    const consumoTotal = meusConsumos.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    const custoTotal = meusConsumos.reduce(
        (total, item) =>
            total + item.quantidade * item.custoUnitario,
        0
    );

    function alterarQuantidade(produto, alteracao) {

        setQuantidades((anteriores) => ({

            ...anteriores,

            [produto.id]: Math.max(
                1,
                Math.min(
                    produto.estoque,
                    10,
                    (anteriores[produto.id] || 1) + alteracao
                )
            )

        }));

    }

    function confirmarConsumo() {

        if (!confirmacao) return;

        const resultado = registrarConsumoInterno(
            confirmacao.produtoId,
            confirmacao.quantidade
        );

        setMensagem({
            tipo: resultado.sucesso ? "sucesso" : "erro",
            texto: resultado.mensagem
        });

        if (resultado.sucesso) {

            setQuantidades((anteriores) => ({
                ...anteriores,
                [confirmacao.produtoId]: 1
            }));

        }

        setConfirmacao(null);

    }

    return (
        <section className="pagina-consumo-interno">

            <div className="funcionario-boas-vindas">

                <div>

                    <span className="etiqueta-secao">
                        BEM-ESTAR DA EQUIPE
                    </span>

                    <h1>Consumo interno</h1>

                    <p>
                        Registre alimentos e bebidas
                        disponibilizados aos colaboradores.
                    </p>

                </div>

            </div>

            <div className="banner-funcionario">

                <div className="banner-funcionario-icone">
                    <Coffee size={42} />
                </div>

                <div className="banner-funcionario-conteudo">

                    <span>VALORIZAÇÃO HUMANA</span>

                    <h2>Cuidamos de quem cuida.</h2>

                    <p>
                        Uma equipe valorizada proporciona
                        experiências extraordinárias.
                    </p>

                </div>

            </div>

            <div className="grade-indicadores-funcionario">

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <Package size={24} />
                    </div>

                    <span>Produtos disponíveis</span>

                    <strong>
                        {
                            produtosInternos.filter(
                                (item) => item.estoque > 0
                            ).length
                        }
                    </strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <Coffee size={24} />
                    </div>

                    <span>Meu consumo registrado</span>

                    <strong>{consumoTotal}</strong>

                </article>

                <article className="card-indicador-funcionario">

                    <div className="indicador-funcionario-icone">
                        <Wallet size={24} />
                    </div>

                    <span>Custo interno acumulado</span>

                    <strong>
                        {formatarMoeda(custoTotal)}
                    </strong>

                    <small>Sem cobrança ao colaborador</small>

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

            <div className="funcionario-secao-cabecalho">

                <h2>Produtos para colaboradores</h2>

            </div>

            <div className="grade-consumo-interno">

                {produtosInternos.map((produto) => {

                    const quantidade =
                        quantidades[produto.id] || 1;

                    const Icone = produto.nome
                        .toLowerCase()
                        .includes("sanduíche")
                            ? Sandwich
                            : Coffee;

                    return (

                        <article
                            className="card-consumo-interno"
                            key={produto.id}
                        >

                            <div className="consumo-produto-icone">
                                <Icone size={48} />
                            </div>

                            <span>EXCLUSIVO PARA A EQUIPE</span>

                            <h3>{produto.nome}</h3>

                            <p>{produto.descricao}</p>

                            <strong>
                                {produto.estoque} disponíveis
                            </strong>

                            <div className="controle-quantidade-interno">

                                <button
                                    type="button"
                                    aria-label="Diminuir quantidade"
                                    disabled={quantidade <= 1}
                                    onClick={() =>
                                        alterarQuantidade(produto, -1)
                                    }
                                >
                                    <Minus size={18} />
                                </button>

                                <strong>{quantidade}</strong>

                                <button
                                    type="button"
                                    aria-label="Aumentar quantidade"
                                    disabled={
                                        quantidade >= produto.estoque ||
                                        quantidade >= 10
                                    }
                                    onClick={() =>
                                        alterarQuantidade(produto, 1)
                                    }
                                >
                                    <Plus size={18} />
                                </button>

                            </div>

                            <button
                                type="button"
                                className="botao-primario"
                                disabled={produto.estoque <= 0}
                                onClick={() =>
                                    setConfirmacao({
                                        produtoId: produto.id,
                                        nome: produto.nome,
                                        quantidade
                                    })
                                }
                            >
                                Registrar consumo
                            </button>

                        </article>

                    );

                })}

            </div>

            {confirmacao && (

                <div className="confirmacao-operacional">

                    <h3>Confirmar consumo interno?</h3>

                    <p>

                        {confirmacao.nome}
                        {" · "}
                        {confirmacao.quantidade} unidade(s)

                    </p>

                    <p>
                        A quantidade será descontada
                        do estoque compartilhado.
                    </p>

                    <div className="acoes-funcionario">

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={() => setConfirmacao(null)}
                        >
                            Voltar
                        </button>

                        <button
                            type="button"
                            className="botao-primario"
                            onClick={confirmarConsumo}
                        >
                            Confirmar consumo
                        </button>

                    </div>

                </div>

            )}

            <article className="card-operacional">

                <div className="funcionario-secao-cabecalho">

                    <h2>Meu histórico de consumo</h2>

                    <History size={24} />

                </div>

                {meusConsumos.length === 0 ? (

                    <div className="funcionario-estado-vazio">

                        <Coffee size={42} />

                        <h3>Nenhum consumo registrado</h3>

                        <p>
                            Seus registros aparecerão aqui.
                        </p>

                    </div>

                ) : (

                    <div className="tabela-operacional-container">

                        <table className="tabela-operacional">

                            <thead>

                                <tr>
                                    <th>Produto</th>
                                    <th>Quantidade</th>
                                    <th>Data e hora</th>
                                    <th>Custo interno</th>
                                </tr>

                            </thead>

                            <tbody>

                                {meusConsumos.map((item) => (

                                    <tr key={item.id}>

                                        <td>{item.produtoNome}</td>

                                        <td>{item.quantidade}</td>

                                        <td>
                                            {formatarDataHora(item.data)}
                                        </td>

                                        <td>
                                            {
                                                formatarMoeda(
                                                    item.quantidade *
                                                    item.custoUnitario
                                                )
                                            }
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </article>

            <div className="funcionario-aviso-academico">

                <ShieldCheck size={22} />

                <p>
                    O consumo interno não gera cobrança
                    ao colaborador nem receita de vendas.
                    Os valores representam custos internos
                    simulados da empresa.
                </p>

            </div>

        </section>
    );
}

export default ConsumoInternoFuncionario;
