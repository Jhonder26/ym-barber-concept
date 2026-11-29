import { useState } from 'react';
import { Search } from 'lucide-react';

import CardServico from '../../components/CardServico';
import servicos from '../../data/servicos';

function Servicos() {

  const [categoria, setCategoria] = useState('Todos');
  const [busca, setBusca] = useState('');

  const categorias = [
    'Todos',
    ...new Set(servicos.map(servico => servico.categoria))
  ];

  const servicosFiltrados = servicos.filter(servico => {

    const correspondeCategoria =
      categoria === 'Todos' ||
      servico.categoria === categoria;

    const correspondeBusca =
      `${servico.nome} ${servico.descricao}`
        .toLowerCase()
        .includes(busca.trim().toLowerCase());

    return correspondeCategoria && correspondeBusca;

  });

  return (
    <div className="pagina-servicos">

      <section className="banner-pagina">

        <span>QUALIDADE E SOFISTICAÇÃO</span>

        <h1>Nossos serviços</h1>

        <p>
          Conheça nossos serviços e escolha a
          experiência ideal para o seu estilo.
        </p>

      </section>

      <section className="catalogo-servicos">

        <div className="busca-servicos">

          <Search size={20} />

          <input
            type="search"
            placeholder="Buscar serviço..."
            aria-label="Buscar serviço"
            value={busca}
            onChange={evento => setBusca(evento.target.value)}
          />

        </div>

        <div className="filtros-servicos">

          {categorias.map(item => (

            <button
              key={item}
              type="button"
              className={categoria === item ? 'ativo' : ''}
              aria-pressed={categoria === item}
              onClick={() => setCategoria(item)}
            >
              {item}
            </button>

          ))}

        </div>

        <p className="total-servicos" aria-live="polite">
          {servicosFiltrados.length} serviço(s) encontrado(s)
        </p>

        <div className="grade-servicos">

          {servicosFiltrados.map(servico => (

            <CardServico
              key={servico.id}
              servico={servico}
            />

          ))}

        </div>

        {servicosFiltrados.length === 0 && (

          <div className="sem-resultados">

            <h3>Nenhum serviço encontrado</h3>

            <p>
              Tente buscar outro serviço ou selecionar
              uma categoria diferente.
            </p>

            <button
              type="button"
              className="botao-primario"
              onClick={() => {
                setBusca('');
                setCategoria('Todos');
              }}
            >
              Limpar filtros
            </button>

          </div>

        )}

      </section>

    </div>
  );
}

export default Servicos;
