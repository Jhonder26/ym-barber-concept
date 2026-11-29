
import { useState } from "react";

import {
    Search,
    Users
} from "lucide-react";

import CardBarbeiro from "../../components/CardBarbeiro";

import {
    useBarbeiros
} from "../../hooks/useBarbeiros";

function Barbeiros() {

    const barbeiros = useBarbeiros();

    const [busca, setBusca] =
        useState("");

    const [apenasDisponiveis, setApenasDisponiveis] =
        useState(false);

    const barbeirosFiltrados = barbeiros.filter(
        (barbeiro) => {

            const correspondeBusca =

                `${barbeiro.nome} ` +
                `${barbeiro.especialidade} ` +
                `${barbeiro.cargo}`;

            const buscaValida = correspondeBusca

                .toLowerCase()

                .includes(
                    busca.trim().toLowerCase()
                );

            const correspondeDisponibilidade =

                !apenasDisponiveis ||

                barbeiro.disponivel;

            return (

                buscaValida &&

                correspondeDisponibilidade

            );

        }
    );

    function limparFiltros() {

        setBusca("");

        setApenasDisponiveis(false);

    }

    return (

        <div className="pagina-barbeiros">

            <section className="banner-pagina">

                <span>
                    TALENTO E PROFISSIONALISMO
                </span>

                <h1>Nossos barbeiros</h1>

                <p>
                    Conheça os profissionais responsáveis
                    por transformar seu estilo em uma
                    experiência exclusiva.
                </p>

            </section>

            <section className="catalogo-barbeiros">

                <div className="busca-barbeiros">

                    <Search size={20} />

                    <input

                        type="search"

                        placeholder="Buscar profissional ou especialidade..."

                        aria-label="Buscar profissional"

                        value={busca}

                        onChange={(evento) =>
                            setBusca(evento.target.value)
                        }

                    />

                </div>

                <label className="filtro-disponibilidade">

                    <input

                        type="checkbox"

                        checked={apenasDisponiveis}

                        onChange={(evento) =>
                            setApenasDisponiveis(
                                evento.target.checked
                            )
                        }

                    />

                    Mostrar apenas profissionais disponíveis

                </label>

                <p
                    className="total-barbeiros"
                    aria-live="polite"
                >

                    {barbeirosFiltrados.length}

                    {" "}

                    profissional(is) encontrado(s)

                </p>

                <div className="grade-barbeiros">

                    {barbeirosFiltrados.map(
                        (barbeiro) => (

                            <CardBarbeiro

                                key={barbeiro.id}

                                barbeiro={barbeiro}

                            />

                        )
                    )}

                </div>

                {barbeirosFiltrados.length === 0 && (

                    <div className="sem-resultados">

                        <Users size={44} />

                        <h3>
                            Nenhum profissional encontrado
                        </h3>

                        <p>

                            {barbeiros.length === 0

                                ? "Não há profissionais ativos no momento."

                                : "Tente buscar outro nome ou especialidade."

                            }

                        </p>

                        <button

                            type="button"

                            className="botao-primario"

                            onClick={limparFiltros}

                        >

                            Limpar filtros

                        </button>

                    </div>

                )}

            </section>

        </div>

    );

}

export default Barbeiros;
