
import { useState } from 'react';

import {
  Coffee,
  CupSoda,
  Wine,
  Sandwich,
  Candy,
  Package,
  Plus,
  Minus,
  ShoppingBag,
  AlertCircle,
  CheckCircle,
  ShieldCheck
} from 'lucide-react';

import {
  formatarMoeda,
  obterSituacaoEstoque
} from '../utils/comandaUtils';

const iconesCategorias = {
  'Cafeteria': Coffee,
  'Bebidas não alcoólicas': CupSoda,
  'Bebidas alcoólicas': Wine,
  'Lanches': Sandwich,
  'Doces': Candy
};

function CardProduto({
  produto,
  aoSolicitar,
  comandaDisponivel = false
}) {
  const [quantidade, setQuantidade] = useState(1);
  const [maiorDeIdade, setMaiorDeIdade] = useState(false);
  const [erroImagem, setErroImagem] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const Icone =
    iconesCategorias[produto.categoria] || Package;

  const imagem = produto.imagem?.startsWith('/imagens/')
    ? `${import.meta.env.BASE_URL}${produto.imagem.slice(1)}`
    : produto.imagem;

  const situacao = obterSituacaoEstoque(produto);

  const limiteQuantidade =
    Math.min(10, Math.max(0, produto.estoque));

  const quantidadeAtual =
    Math.min(quantidade, Math.max(1, limiteQuantidade));

  const subtotal = produto.preco * quantidadeAtual;

  const podeSolicitar =
    comandaDisponivel &&
    situacao.disponivel &&
    (!produto.restrito18 || maiorDeIdade);

  function aumentarQuantidade() {
    setMensagem('');
    setErro('');

    setQuantidade(
      Math.min(quantidadeAtual + 1, limiteQuantidade)
    );
  }

  function diminuirQuantidade() {
    setMensagem('');
    setErro('');

    setQuantidade(
      Math.max(1, quantidadeAtual - 1)
    );
  }

  function solicitarProduto() {
    setMensagem('');
    setErro('');

    if (!podeSolicitar) {
      setErro('Produto indisponível para solicitação.');
      return;
    }

    if (typeof aoSolicitar !== 'function') {
      setErro('Não foi possível realizar a solicitação.');
      return;
    }

    const resultado = aoSolicitar({
      produtoId: produto.id,
      quantidade: quantidadeAtual,
      maiorDeIdade
    });

    if (!resultado?.sucesso) {
      setErro(
        resultado?.mensagem ||
        'Não foi possível solicitar o produto.'
      );
      return;
    }

    setMensagem('Pedido solicitado com sucesso!');
    setQuantidade(1);
    setMaiorDeIdade(false);
  }

  return (
    <article className="card-produto">

      <div className="produto-imagem">

        {imagem && erroImagem !== imagem ? (
          <img
            src={imagem}
            alt={produto.nome}
            loading="lazy"
            decoding="async"
            onError={() => setErroImagem(imagem)}
          />
        ) : (
          <div className="produto-placeholder">
            <Icone size={55} strokeWidth={1.3} />
          </div>
        )}

        {produto.restrito18 && (
          <span className="produto-restricao">
            18+
          </span>
        )}

      </div>

      <div className="produto-conteudo">

        <span className="produto-categoria">
          {produto.categoria}
        </span>

        <h3>{produto.nome}</h3>

        <p className="produto-descricao">
          {produto.descricao}
        </p>

        <div className="produto-preco">
          <strong>
            {formatarMoeda(produto.preco)}
          </strong>
          <span>/ {produto.unidade}</span>
        </div>

        <div className={
          `produto-disponibilidade ${situacao.classe}`
        }>
          <span className="produto-status-ponto" />
          {situacao.status}
        </div>

        <div className="produto-quantidade">

          <span>Quantidade</span>

          <div className="controle-quantidade">

            <button
              type="button"
              aria-label={`Diminuir quantidade de ${produto.nome}`}
              disabled={
                !situacao.disponivel ||
                !comandaDisponivel ||
                quantidadeAtual <= 1
              }
              onClick={diminuirQuantidade}
            >
              <Minus size={18} />
            </button>

            <strong aria-live="polite">
              {quantidadeAtual}
            </strong>

            <button
              type="button"
              aria-label={`Aumentar quantidade de ${produto.nome}`}
              disabled={
                !situacao.disponivel ||
                !comandaDisponivel ||
                quantidadeAtual >= limiteQuantidade
              }
              onClick={aumentarQuantidade}
            >
              <Plus size={18} />
            </button>

          </div>

        </div>

        <div className="produto-subtotal">
          <span>Subtotal</span>
          <strong>
            {formatarMoeda(subtotal)}
          </strong>
        </div>

        {produto.restrito18 && (

          <div className="produto-aviso-idade">

            <div>
              <ShieldCheck size={20} />
              <span>
                Venda exclusiva para maiores de 18 anos.
              </span>
            </div>

            <label>
              <input
                type="checkbox"
                checked={maiorDeIdade}
                disabled={
                  !comandaDisponivel ||
                  !situacao.disponivel
                }
                onChange={event => {
                  setMaiorDeIdade(event.target.checked);
                  setErro('');
                  setMensagem('');
                }}
              />
              Declaro ter 18 anos ou mais.
            </label>

            <small>
              A equipe deverá verificar a maioridade
              antes da entrega.
            </small>

          </div>

        )}

        <button
          type="button"
          className="botao-primario botao-solicitar-produto"
          disabled={!podeSolicitar}
          onClick={solicitarProduto}
        >
          <ShoppingBag size={19} />

          {!situacao.disponivel
            ? 'Indisponível'
            : !comandaDisponivel
              ? 'Comanda indisponível'
              : 'Solicitar produto'}
        </button>

        {mensagem && (
          <div
            className="produto-mensagem-sucesso"
            role="status"
          >
            <CheckCircle size={18} />
            <span>{mensagem}</span>
          </div>
        )}

        {erro && (
          <div
            className="produto-mensagem-erro"
            role="alert"
          >
            <AlertCircle size={18} />
            <span>{erro}</span>
          </div>
        )}

      </div>

    </article>
  );
}

export default CardProduto;
