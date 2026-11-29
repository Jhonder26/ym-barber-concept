
import {
    createContext,
    useContext,
    useState,
    useEffect,
    useMemo
} from "react";

import { useAuth } from "./AuthContext";
import { registrarEventoAuditoria } from "../utils/auditoriaUtils";

import {
    useAgendamento
} from "./AgendamentoContext";

import {
    useComanda
} from "./ComandaContext";

import {
    gerarReceitas,
    gerarCustosOperacionais,
    calcularResumoFinanceiro,
    calcularVendas,
    gerarDadosMensais,
    filtrarPorPeriodo,
    arredondarValor,
    obterDataLocal
} from "../utils/financeiroUtils";

const FinanceiroContext = createContext(null);

const CHAVE_STORAGE = "ym_despesas_financeiras";

export const categoriasDespesas = [
    "Aluguel",
    "Energia elétrica",
    "Água",
    "Internet e telefonia",
    "Salários",
    "Comissões",
    "Manutenção",
    "Marketing",
    "Transporte",
    "Serviços administrativos",
    "Impostos e taxas",
    "Outras despesas"
];

export const formasPagamentoFinanceiro = [
    "PIX",
    "Dinheiro",
    "Cartão de crédito",
    "Cartão de débito",
    "Transferência bancária",
    "Boleto"
];

function carregarDespesas() {

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE_STORAGE) ||
            "[]"
        );

        return Array.isArray(dados)
            ? dados
            : [];

    } catch {

        return [];
    }
}

export function FinanceiroProvider({ children }) {

    const { usuario } = useAuth();

    const { agendamentos } = useAgendamento();

    const {
        comandas,
        movimentacoes
    } = useComanda();

    const [despesas, setDespesas] = useState(
        carregarDespesas
    );

    const [
        erroArmazenamento,
        setErroArmazenamento
    ] = useState("");

    const administrador =
        usuario?.perfil === "admin";

    useEffect(() => {
        function sincronizar(evento) {
            if (evento.key === CHAVE_STORAGE || evento.key === null) {
                setDespesas(carregarDespesas());
            }
        }
        window.addEventListener("storage", sincronizar);
        return () => window.removeEventListener("storage", sincronizar);
    }, []);

    function salvarDespesas(atualizar) {
        try {
            const novosDados = atualizar(carregarDespesas());
            localStorage.setItem(CHAVE_STORAGE, JSON.stringify(novosDados));
            setDespesas(novosDados);
            setErroArmazenamento("");
            return true;
        } catch {
            setErroArmazenamento("Não foi possível salvar os registros financeiros.");
            return false;
        }
    }

    const receitas = useMemo(() => {

        if (!administrador) return [];

        return gerarReceitas(
            agendamentos,
            comandas
        );

    }, [
        administrador,
        agendamentos,
        comandas
    ]);

    const custos = useMemo(() => {

        if (!administrador) return [];

        return gerarCustosOperacionais(
            movimentacoes
        );

    }, [
        administrador,
        movimentacoes
    ]);

    const despesasAtivas = useMemo(() => {

        if (!administrador) return [];

        return despesas.filter(
            (item) => item.status === "Confirmado"
        );

    }, [
        administrador,
        despesas
    ]);

    const resumo = useMemo(() => {

        return calcularResumoFinanceiro({
            receitas,
            despesas: despesasAtivas,
            custos
        });

    }, [
        receitas,
        despesasAtivas,
        custos
    ]);

    const vendas = useMemo(() => {

        if (!administrador) {

            return {
                servicos: 0,
                produtos: 0,
                total: 0
            };
        }

        return calcularVendas(
            agendamentos,
            comandas
        );

    }, [
        administrador,
        agendamentos,
        comandas
    ]);

    const dadosMensais = useMemo(() => {

        return gerarDadosMensais(
            receitas,
            despesasAtivas,
            custos,
            6
        );

    }, [
        receitas,
        despesasAtivas,
        custos
    ]);

    const transacoes = useMemo(() => {

        return [
            ...receitas,
            ...despesasAtivas,
            ...custos
        ].sort(
            (a, b) =>
                new Date(b.data) -
                new Date(a.data)
        );

    }, [
        receitas,
        despesasAtivas,
        custos
    ]);

    function registrarDespesa(dados) {

        if (!administrador) {

            return {
                sucesso: false,
                mensagem: "Acesso não autorizado."
            };
        }

        const descricao = String(
            dados.descricao || ""
        ).trim();

        const categoria = String(
            dados.categoria || ""
        );

        const valor = arredondarValor(
            dados.valor
        );

        const data = String(
            dados.data || ""
        );

        const formaPagamento = String(
            dados.formaPagamento || ""
        );

        if (descricao.length < 3) {

            return {
                sucesso: false,
                mensagem:
                    "Informe uma descrição válida."
            };
        }

        if (
            !categoriasDespesas.includes(categoria)
        ) {

            return {
                sucesso: false,
                mensagem:
                    "Selecione uma categoria válida."
            };
        }

        if (
            !Number.isFinite(valor) ||
            valor <= 0
        ) {

            return {
                sucesso: false,
                mensagem:
                    "Informe um valor maior que zero."
            };
        }

        const dataConvertida = new Date(
            `${data}T12:00:00`
        );

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
            Number.isNaN(dataConvertida.getTime()) ||
            obterDataLocal(dataConvertida) !== data ||
            data > obterDataLocal()
        ) {

            return {
                sucesso: false,
                mensagem:
                    "Informe uma data válida, não futura."
            };
        }

        if (
            !formasPagamentoFinanceiro.includes(
                formaPagamento
            )
        ) {

            return {
                sucesso: false,
                mensagem:
                    "Selecione a forma de pagamento."
            };
        }

        const despesa = {

            id: crypto.randomUUID(),

            codigo:
                `YM-DSP-${crypto.randomUUID()
                    .slice(0, 8)
                    .toUpperCase()}`,

            descricao,

            categoria,

            valor,

            data,

            formaPagamento,

            fornecedor: String(
                dados.fornecedor || ""
            ).trim().slice(0, 150),

            observacoes: String(
                dados.observacoes || ""
            ).trim().slice(0, 500),

            tipo: "Despesa",

            origem: "Administrativo",

            status: "Confirmado",

            automatico: false,

            simulado: true,

            responsavelId: usuario.id,

            responsavelNome: usuario.nome,

            criadoEm: new Date().toISOString()
        };

        if (!salvarDespesas(
            (anteriores) => [
                ...anteriores,
                despesa
            ]
        )) {
            return { sucesso: false, mensagem: "Não foi possível salvar a operação." };
        }
        registrarEventoAuditoria({ usuario, categoria: "Financeiro", acao: "Despesa registrada", descricao: `${despesa.descricao}: R$ ${despesa.valor.toFixed(2)}.`, referencia: despesa.id });

        return {
            sucesso: true,
            mensagem:
                "Despesa registrada com sucesso.",
            despesa
        };
    }

    function cancelarDespesa(id, motivo) {

        if (!administrador) {

            return {
                sucesso: false,
                mensagem: "Acesso não autorizado."
            };
        }

        const justificativa = String(
            motivo || ""
        ).trim();

        if (justificativa.length < 5) {

            return {
                sucesso: false,
                mensagem:
                    "Informe o motivo do cancelamento."
            };
        }

        const despesa = despesas.find(
            (item) => item.id === id
        );

        if (
            !despesa ||
            despesa.status !== "Confirmado"
        ) {

            return {
                sucesso: false,
                mensagem:
                    "Despesa indisponível para cancelamento."
            };
        }

        if (!salvarDespesas((anteriores) =>

            anteriores.map((item) =>

                item.id === id

                    ? {
                        ...item,
                        status: "Cancelado",
                        motivoCancelamento: justificativa,
                        canceladoPor: usuario.id,
                        canceladoEm:
                            new Date().toISOString()
                    }

                    : item
            )
        )) {
            return { sucesso: false, mensagem: "Não foi possível salvar a operação." };
        }
        registrarEventoAuditoria({ usuario, categoria: "Financeiro", acao: "Despesa cancelada", descricao: `${despesa.descricao}. Motivo: ${justificativa}.`, referencia: despesa.id });

        return {
            sucesso: true,
            mensagem:
                "Despesa cancelada com sucesso."
        };
    }

    function consultarPeriodo(
        inicio = "",
        fim = ""
    ) {

        const receitasPeriodo = filtrarPorPeriodo(
            receitas,
            inicio,
            fim
        );

        const despesasPeriodo = filtrarPorPeriodo(
            despesasAtivas,
            inicio,
            fim
        );

        const custosPeriodo = filtrarPorPeriodo(
            custos,
            inicio,
            fim
        );

        return {

            receitas: receitasPeriodo,

            despesas: despesasPeriodo,

            custos: custosPeriodo,

            resumo: calcularResumoFinanceiro({

                receitas: receitasPeriodo,

                despesas: despesasPeriodo,

                custos: custosPeriodo
            })
        };
    }

    const valorContexto = {

        receitas,

        despesas: administrador
            ? despesas
            : [],

        despesasAtivas,

        custos,

        resumo,

        vendas,

        dadosMensais,

        transacoes,

        erroArmazenamento,

        registrarDespesa,

        cancelarDespesa,

        consultarPeriodo
    };

    return (

        <FinanceiroContext.Provider
            value={valorContexto}
        >

            {children}

        </FinanceiroContext.Provider>
    );
}

export function useFinanceiro() {

    const contexto = useContext(
        FinanceiroContext
    );

    if (!contexto) {

        throw new Error(
            "useFinanceiro deve ser utilizado dentro de FinanceiroProvider."
        );
    }

    return contexto;
}
