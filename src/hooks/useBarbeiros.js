
import { useState, useEffect } from "react";

import barbeirosIniciais from "../data/barbeiros";

import usuariosIniciais from "../data/usuarios";

function carregarDados(chave, valorPadrao) {

    try {

        const dados = localStorage.getItem(chave);

        return dados
            ? JSON.parse(dados)
            : valorPadrao;

    } catch {

        return valorPadrao;

    }

}

/* ========================================
   CATÁLOGO DINÂMICO DE PROFISSIONAIS
======================================== */

export function obterBarbeiros({
    incluirInativos = false,
    dadosBarbeiros = barbeirosIniciais
} = {}) {

    const dadosUsuarios = carregarDados(
        "ym_usuarios",
        usuariosIniciais
    );

    const usuarios = Array.isArray(dadosUsuarios)
        ? dadosUsuarios
        : usuariosIniciais;

    const profissionais = usuarios.filter(
        (usuario) =>
            usuario.perfil === "barbeiro" &&
            Number(usuario.barbeiroId) > 0
    );

    return profissionais

        .filter(
            (usuario) =>
                incluirInativos || usuario.ativo
        )

        .map((usuario) => {

            const original = dadosBarbeiros.find(
                (item) =>
                    item.id === Number(usuario.barbeiroId)
            );

            const perfil = carregarDados(
                `ym_perfil_profissional_${usuario.id}`,
                {}
            ) || {};

            const portfolioSalvo = carregarDados(
                `ym_portfolio_${usuario.id}`,
                []
            );

            const trabalhos = Array.isArray(portfolioSalvo)
                ? portfolioSalvo
                : [];

            const titulosPortfolio = trabalhos
                .map((item) => item.titulo)
                .filter(Boolean);

            const portfolio = [...new Set([

                ...(original?.portfolio || []),

                ...titulosPortfolio

            ])];

            return {

                id: Number(usuario.barbeiroId),

                usuarioId: usuario.id,

                nome: usuario.nome,

                cargo:
                    usuario.cargo ||
                    original?.cargo ||
                    "Barbeiro",

                especialidade:
                    usuario.especialidade ||
                    original?.especialidade ||
                    "Barbearia e cuidados masculinos",

                experiencia:
                    original?.experiencia ?? 0,

                avaliacao:
                    original?.avaliacao ?? 0,

                atendimentos:
                    original?.atendimentos ?? 0,

                disponivel:
                    Boolean(usuario.ativo) &&
                    (original?.disponivel ?? true),

                ativo: Boolean(usuario.ativo),

                foto:
                    perfil.foto ||
                    original?.foto ||
                    "",

                biografia:
                    perfil.apresentacao ||
                    original?.biografia ||
                    "Profissional da equipe YM Barber Concept.",

                portfolio,

                trabalhos,

                novoProfissional: !original

            };

        })

        .sort((a, b) => a.id - b.id);

}

/* ========================================
   HOOK PERSONALIZADO
   FETCH API + DB.JSON + LOCALSTORAGE
======================================== */

export function useBarbeiros({
    incluirInativos = false
} = {}) {

    const [dadosBarbeiros, setDadosBarbeiros] =
        useState(barbeirosIniciais);

    const [barbeiros, setBarbeiros] = useState(
        () => obterBarbeiros({ incluirInativos })
    );

    /* Carregamento assíncrono dos dados */

    useEffect(() => {

        const controlador = new AbortController();

        async function carregarBarbeirosAPI() {

            try {

                const resposta = await fetch(
                    `${import.meta.env.BASE_URL}db.json`,
                    { signal: controlador.signal }
                );

                if (!resposta.ok) {
                    throw new Error(
                        "Erro ao carregar os dados dos barbeiros."
                    );
                }

                const dados = await resposta.json();

                if (!Array.isArray(dados.barbeiros)) {
                    throw new Error(
                        "Formato de dados inválido."
                    );
                }

                const profissionais = dados.barbeiros.map(
                    (barbeiro) => ({
                        ...barbeiro,
                        foto: barbeiro.foto
                            ? `${import.meta.env.BASE_URL}${barbeiro.foto}`
                            : ""
                    })
                );

                setDadosBarbeiros(profissionais);

            } catch (erro) {

                if (erro.name !== "AbortError") {

                    console.error(
                        "Falha na Fetch API:",
                        erro
                    );

                    setDadosBarbeiros(barbeirosIniciais);

                }

            }

        }

        carregarBarbeirosAPI();

        return () => controlador.abort();

    }, []);

    /* Sincronização com os dados locais */

    useEffect(() => {

        function atualizarBarbeiros() {

            setBarbeiros(
                obterBarbeiros({
                    incluirInativos,
                    dadosBarbeiros
                })
            );

        }

        atualizarBarbeiros();

        window.addEventListener(
            "storage",
            atualizarBarbeiros
        );

        window.addEventListener(
            "focus",
            atualizarBarbeiros
        );

        const intervalo = setInterval(
            atualizarBarbeiros,
            2000
        );

        return () => {

            clearInterval(intervalo);

            window.removeEventListener(
                "storage",
                atualizarBarbeiros
            );

            window.removeEventListener(
                "focus",
                atualizarBarbeiros
            );

        };

    }, [incluirInativos, dadosBarbeiros]);

    return barbeiros;

}

export default useBarbeiros;
