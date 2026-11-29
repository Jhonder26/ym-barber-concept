/* ========================================
   YM BARBER CONCEPT
   Autoatendimento digital do cliente
======================================== */

import { useState } from 'react';

import { Link } from 'react-router-dom';

import {
  Coffee,
  ShoppingBag,
  Search,
  Receipt,
  CheckCircle,
  AlertCircle,
  Clock,
  Package,
  SlidersHorizontal,
  ShieldCheck,
  Smartphone,
  ArrowRight
} from 'lucide-react';

import {
  useComanda
} from '../../contexts/ComandaContext';

import {
  categoriasProdutos,
  statusComanda,
  statusPedido,
  finalidadesProdutos
} from '../../data/produtos';

import {
  formatarMoeda,
  calcularPedidosPendentes
} from '../../utils/comandaUtils';

import CardProduto from '../../components/CardProduto';

// Categorias disponíveis para os clientes

const categoriasVenda = [

  'Todos',

  ...categoriasProdutos.filter(
    categoria =>
      categoria !== 'Materiais profissionais' &&
      categoria !== 'Consumo interno'
  )

];

// Normalizar texto para facilitar a busca

function normalizarTexto(texto) {

  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

}

function Autoatendimento() {

  const {
    obterProdutosVenda,
    obterComandaAberta,
    solicitarProduto,
    erroArmazenamento
  } = useComanda();

  // Estados da página

  const [categoria, setCategoria] =
    useState('Todos');

  const [busca, setBusca] =
    useState('');

  const [ordenacao, setOrdenacao] =
    useState('padrao');

  const [apenasDisponiveis,
    setApenasDisponiveis] = useState(false);

  const [mensagem, setMensagem] =
    useState('');

  const [erro, setErro] =
    useState('');

  // Consultar comanda atual

  const comanda = obterComandaAberta();

  const comandaDisponivel =
    comanda?.status === statusComanda.ABERTA;

  // Consultar produtos disponíveis para venda

  const produtos = obterProdutosVenda()
    .filter(produto =>
      produto.finalidade ===
        finalidadesProdutos.VENDA
    );

  // Filtrar e ordenar produtos

  const produtosFiltrados = produtos
    .filter(produto => {

      const categoriaValida =
        categoria === 'Todos' ||
        produto.categoria === categoria;

      const textoBusca =
        normalizarTexto(busca);

      const buscaValida = [

        produto.nome,

        produto.descricao,

        produto.categoria,

        produto.codigo

      ].some(valor =>
        normalizarTexto(valor)
          .includes(textoBusca)
      );

      const estoqueValido =
        !apenasDisponiveis ||
        produto.estoque > 0;

      return (
        categoriaValida &&
        buscaValida &&
        estoqueValido
      );

    })
    .sort((a, b) => {

      if (ordenacao === 'menor-preco') {

        return a.preco - b.preco;

      }

      if (ordenacao === 'maior-preco') {

        return b.preco - a.preco;

      }

      if (ordenacao === 'nome') {

        return a.nome.localeCompare(
          b.nome,
          'pt-BR'
        );

      }

      return a.id - b.id;

    });

  // Consultar pedidos pendentes

  const pedidosPendentes =
    (comanda?.pedidos || []).filter(
      pedido =>
        [
          statusPedido.SOLICITADO,
          statusPedido.EM_PREPARACAO
        ].includes(pedido.status)
    );

  const quantidadePendente =
    pedidosPendentes.reduce(
      (total, pedido) =>
        total + pedido.quantidade,
      0
    );

  const valorPendente =
    calcularPedidosPendentes(
      comanda?.pedidos || []
    );

  // Solicitar produto para a comanda

  function adicionarProduto(dadosProduto) {

    setMensagem('');
    setErro('');

    if (!comandaDisponivel) {

      const mensagemErro =
        'É necessário possuir uma comanda aberta.';

      setErro(mensagemErro);

      return {
        sucesso: false,
        mensagem: mensagemErro
      };

    }

    const resultado = solicitarProduto({

      comandaId: comanda.id,

      produtoId: dadosProduto.produtoId,

      quantidade: dadosProduto.quantidade,

      maiorDeIdade: dadosProduto.maiorDeIdade

    });

    if (!resultado.sucesso) {

      setErro(resultado.mensagem);

      return resultado;

    }

    setMensagem(
      `${resultado.pedido.produtoNome} solicitado com sucesso!`
    );

    return resultado;

  }

  // Limpar filtros

  function limparFiltros() {

    setCategoria('Todos');

    setBusca('');

    setOrdenacao('padrao');

    setApenasDisponiveis(false);

  }

  return (
    <div className="pagina-autoatendimento">

      {/* Cabeçalho da página */}

      <section className="cliente-boas-vindas">

        <div>

          <span className="etiqueta-secao">
            CONFORTO E EXCLUSIVIDADE
          </span>

          <h1>Autoatendimento</h1>

          <p>
            Desfrute de uma experiência personalizada
            enquanto cuidamos do seu estilo.
          </p>

        </div>

        <Link
          to="/cliente/comanda"
          className="botao-primario"
        >

          <Receipt size={21} />

          Minha comanda

        </Link>

      </section>

      {/* Apresentação do autoatendimento */}

      <section className="banner-autoatendimento">

        <div className="banner-autoatendimento-conteudo">

          <span className="etiqueta-secao">

            YM EXPERIENCE

          </span>

          <h2>

            Seu momento, suas escolhas.

          </h2>

          <p>
            Cafés especiais, bebidas selecionadas,
            lanches e pequenos detalhes que tornam
            sua visita ainda mais exclusiva.
          </p>

          <div className="autoatendimento-destaques">

            <span>

              <Smartphone size={19} />

              Atendimento digital

            </span>

            <span>

              <Coffee size={19} />

              Produtos selecionados

            </span>

            <span>

              <ShieldCheck size={19} />

              Controle de consumo

            </span>

          </div>

        </div>

        <div className="banner-autoatendimento-icone">

          <img
            src={`${import.meta.env.BASE_URL}imagens/ambientes/recepcao-autoatendimento.webp`}
            alt="Recepção inteligente da YM Barber Concept"
            loading="lazy"
          />

        </div>

      </section>

      {/* Situação da comanda */}

      {comandaDisponivel ? (

        <section className="aviso-comanda-autoatendimento aberta">

          <CheckCircle size={30} />

          <div>

            <h3>Sua comanda está aberta</h3>

            <p>
              Escolha seus produtos e envie
              os pedidos diretamente à equipe.
            </p>

          </div>

          <Link to="/cliente/comanda">

            Ver comanda

            <ArrowRight size={18} />

          </Link>

        </section>

      ) : comanda ? (

        <section className="aviso-comanda-autoatendimento aguardando">

          <Clock size={30} />

          <div>

            <h3>Comanda aguardando pagamento</h3>

            <p>
              Novos pedidos estão temporariamente
              indisponíveis. Consulte a recepção.
            </p>

          </div>

          <Link to="/cliente/comanda">

            Ver comanda

            <ArrowRight size={18} />

          </Link>

        </section>

      ) : (

        <section className="aviso-comanda-autoatendimento indisponivel">

          <AlertCircle size={30} />

          <div>

            <h3>Você ainda não possui uma comanda aberta</h3>

            <p>
              Explore nosso catálogo. Para solicitar
              produtos, aguarde a abertura da
              sua comanda pela recepção.
            </p>

          </div>

          <Link to="/cliente/agendamentos">

            Meus agendamentos

            <ArrowRight size={18} />

          </Link>

        </section>

      )}

      {/* Mensagens do sistema */}

      {mensagem && (

        <div
          className="mensagem-sucesso"
          role="status"
        >

          <CheckCircle size={22} />

          {mensagem}

        </div>

      )}

      {(erro || erroArmazenamento) && (

        <div
          className="mensagem-erro"
          role="alert"
        >

          <AlertCircle size={22} />

          {erro || erroArmazenamento}

        </div>

      )}

      {/* Catálogo de produtos */}

      <section className="catalogo-autoatendimento">

        <div className="cliente-secao-cabecalho">

          <h2>

            <ShoppingBag size={25} />

            Nosso catálogo

          </h2>

        </div>

        {/* Busca e filtros */}

        <div className="filtros-autoatendimento">

          <div className="busca-cliente">

            <Search size={22} />

            <input
              type="search"
              placeholder="Buscar produtos..."
              aria-label="Buscar produtos"
              value={busca}
              onChange={event =>
                setBusca(event.target.value)
              }
            />

          </div>

          <div className="categorias-autoatendimento">

            {categoriasVenda.map(item => (

              <button
                key={item}
                type="button"
                className={
                  categoria === item
                    ? 'categoria-produto ativa'
                    : 'categoria-produto'
                }
                aria-pressed={categoria === item}
                onClick={() =>
                  setCategoria(item)
                }
              >

                {item}

              </button>

            ))}

          </div>

          {/* Ordenação e disponibilidade */}

          <div className="opcoes-filtro-autoatendimento">

            <div className="campo-formulario">

              <label htmlFor="ordenacao-produtos">

                <SlidersHorizontal size={18} />

                Ordenar por

              </label>

              <select
                id="ordenacao-produtos"
                value={ordenacao}
                onChange={event =>
                  setOrdenacao(event.target.value)
                }
              >

                <option value="padrao">

                  Ordem padrão

                </option>

                <option value="menor-preco">

                  Menor preço

                </option>

                <option value="maior-preco">

                  Maior preço

                </option>

                <option value="nome">

                  Nome: A - Z

                </option>

              </select>

            </div>

            <label className="filtro-produtos-disponiveis">

              <input
                type="checkbox"
                checked={apenasDisponiveis}
                onChange={event =>
                  setApenasDisponiveis(
                    event.target.checked
                  )
                }
              />

              Apenas produtos disponíveis

            </label>

          </div>

          <p
            className="total-registros-cliente"
            aria-live="polite"
          >

            {produtosFiltrados.length}
            {' '}produto(s) encontrado(s)

          </p>

        </div>

        {/* Grade de produtos */}

        {produtosFiltrados.length > 0 ? (

          <div className="grade-produtos">

            {produtosFiltrados.map(produto => (

              <CardProduto
                key={produto.id}
                produto={produto}
                comandaDisponivel={comandaDisponivel}
                aoSolicitar={adicionarProduto}
              />

            ))}

          </div>

        ) : (

          <div className="cliente-estado-vazio">

            <Package size={50} />

            <h3>Nenhum produto encontrado</h3>

            <p>
              Tente pesquisar outro produto
              ou alterar os filtros selecionados.
            </p>

            <button
              type="button"
              className="botao-secundario"
              onClick={limparFiltros}
            >

              Limpar filtros

            </button>

          </div>

        )}

      </section>

      {/* Resumo dos pedidos pendentes */}

      {comanda && (

        <section className="resumo-autoatendimento">

          <div className="resumo-autoatendimento-icone">

            <ShoppingBag size={30} />

          </div>

          <div className="resumo-autoatendimento-info">

            <h3>Seus pedidos pendentes</h3>

            <p>

              {pedidosPendentes.length}
              {' '}pedido(s) ·{' '}
              {quantidadePendente}
              {' '}unidade(s)

            </p>

            <small>

              Os produtos serão cobrados
              após a confirmação da entrega.

            </small>

          </div>

          <div className="resumo-autoatendimento-valor">

            <span>Valor previsto</span>

            <strong>

              {formatarMoeda(valorPendente)}

            </strong>

          </div>

          <Link
            to="/cliente/comanda"
            className="botao-primario"
          >

            <Receipt size={20} />

            Acompanhar pedidos

          </Link>

        </section>

      )}

      {/* Avisos de consumo */}

      <section className="autoatendimento-aviso">

        <ShieldCheck size={28} />

        <div>

          <h3>Consumo responsável</h3>

          <p>
            Bebidas alcoólicas são destinadas
            exclusivamente a maiores de 18 anos.
            A equipe deverá verificar a maioridade
            antes da entrega.
          </p>

          <p>
            Este ambiente faz parte de um projeto
            acadêmico. Todos os pedidos, consumos
            e pagamentos são demonstrativos.
          </p>

        </div>

      </section>

    </div>
  );

}

export default Autoatendimento;
