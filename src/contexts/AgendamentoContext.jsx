
/* ========================================
   YM BARBER CONCEPT
   CONTEXTO DE AGENDAMENTOS
======================================== */

import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import { useAuth } from "./AuthContext";

import {
    registrarEventoAuditoria
} from "../utils/auditoriaUtils";

import {
    obterBarbeiros
} from "../hooks/useBarbeiros";

import servicos from "../data/servicos";

import {
    formasPagamento,
    statusAgendamento,
    statusPagamento
} from "../data/horarios";

import {
    gerarHorariosDisponiveis,
    calcularHorarioFinal,
    calcularPagamento,
    gerarCodigoAgendamento
} from "../utils/agendamentoUtils";

const AgendamentoContext = createContext(null);

const CHAVE_AGENDAMENTOS = "ym_agendamentos";

/* ========================================
   ARMAZENAMENTO LOCAL
======================================== */

function carregarAgendamentos() {

    try {

        const dados = localStorage.getItem(
            CHAVE_AGENDAMENTOS
        );

        const registros = dados
            ? JSON.parse(dados)
            : [];

        return Array.isArray(registros)
            ? registros
            : [];

    } catch {

        return [];

    }

}

function sucesso(mensagem, dados = {}) {

    return {
        sucesso: true,
        mensagem,
        ...dados
    };

}

function falha(mensagem) {

    return {
        sucesso: false,
        mensagem
    };

}

/* ========================================
   PROVEDOR DE AGENDAMENTOS
======================================== */

export function AgendamentoProvider({ children }) {

    const { usuario, possuiPerfil } = useAuth();

    const [agendamentos, setAgendamentos] =
        useState(carregarAgendamentos);

    const [erroArmazenamento, setErroArmazenamento] =
        useState("");

    /* SINCRONIZAÇÃO ENTRE ABAS */

    useEffect(() => {

        function sincronizar(evento) {

            if (
                evento.key === CHAVE_AGENDAMENTOS ||
                evento.key === null
            ) {

                setAgendamentos(
                    carregarAgendamentos()
                );

            }

        }

        window.addEventListener(
            "storage",
            sincronizar
        );

        return () => {

            window.removeEventListener(
                "storage",
                sincronizar
            );

        };

    }, []);

    function salvarAgendamentos(registros) {

        try {

            localStorage.setItem(
                CHAVE_AGENDAMENTOS,
                JSON.stringify(registros)
            );

            setAgendamentos(registros);

            setErroArmazenamento("");

            return true;

        } catch {

            setErroArmazenamento(
                "Não foi possível salvar os agendamentos neste dispositivo."
            );

            return false;

        }

    }

    /* REGISTRO DE AUDITORIA */

    function registrarAuditoria(
        acao,
        descricao,
        referencia,
        categoria = "Agendamentos"
    ) {

        if (!usuario) return;

        registrarEventoAuditoria({

            usuario,

            categoria,

            acao,

            descricao,

            resultado: "Sucesso",

            referencia

        });

    }

    /* ========================================
       CONSULTAR HORÁRIOS DISPONÍVEIS
    ======================================== */

    function consultarHorarios({
        data,
        servicoId,
        barbeiroId
    }) {

        const barbeiros = obterBarbeiros();

        const servico = servicos.find(
            (item) =>
                item.id === Number(servicoId)
        );

        const barbeiro = barbeiros.find(
            (item) =>
                item.id === Number(barbeiroId)
        );

        if (!servico || !barbeiro?.disponivel) {

            return [];

        }

        return gerarHorariosDisponiveis({

            data,

            duracao: servico.duracao,

            barbeiroId: barbeiro.id,

            agendamentos: carregarAgendamentos()

        });

    }

    /* ========================================
       CRIAR NOVO AGENDAMENTO
    ======================================== */

    function criarAgendamento(dados) {

        if (
            !usuario ||
            !possuiPerfil("cliente")
        ) {

            return falha(
                "Faça login como cliente para continuar."
            );

        }

        const barbeiros = obterBarbeiros();

        const servico = servicos.find(
            (item) =>
                item.id === Number(dados.servicoId)
        );

        const barbeiro = barbeiros.find(
            (item) =>
                item.id === Number(dados.barbeiroId)
        );

        if (!servico) {

            return falha(
                "Selecione um serviço válido."
            );

        }

        if (!barbeiro || !barbeiro.disponivel) {

            return falha(
                "O profissional selecionado está indisponível."
            );

        }

        const horarios = consultarHorarios({

            data: dados.data,

            servicoId: servico.id,

            barbeiroId: barbeiro.id

        });

        const horarioValido = horarios.find(
            (item) =>

                item.horario === dados.horario &&
                item.disponivel

        );

        if (!horarioValido) {

            return falha(
                "O horário selecionado não está disponível."
            );

        }

        const pagamentoValido =
            formasPagamento.some(
                (item) =>
                    item.id === dados.formaPagamento
            );

        if (!pagamentoValido) {

            return falha(
                "Selecione uma forma de pagamento."
            );

        }

        if (dados.pagamentoConfirmado !== true) {

            return falha(
                "Confirme o pagamento antecipado simulado."
            );

        }

        const valores = calcularPagamento(
            servico.preco
        );

        const novoAgendamento = {

            id: crypto.randomUUID(),

            codigo: gerarCodigoAgendamento(),

            clienteId: usuario.id,

            clienteNome: usuario.nome,

            clienteEmail: usuario.email,

            clienteTelefone:
                usuario.telefone || "",

            servicoId: servico.id,

            servicoNome: servico.nome,

            barbeiroId: barbeiro.id,

            barbeiroNome: barbeiro.nome,

            data: dados.data,

            horario: dados.horario,

            horarioFinal: calcularHorarioFinal(
                dados.horario,
                servico.duracao
            ),

            duracao: servico.duracao,

            valorTotal: valores.valorTotal,

            valorAntecipado: valores.valorAntecipado,

            valorRestante: valores.valorRestante,

            percentualAntecipado: valores.percentual,

            formaPagamento: dados.formaPagamento,

            statusPagamento: statusPagamento.PARCIAL,

            status: statusAgendamento.CONFIRMADO,

            pagamentoSimulado: true,

            observacoes: String(
                dados.observacoes || ""
            ).trim().slice(0, 500),

            criadoEm: new Date().toISOString(),

            atualizadoEm: new Date().toISOString()

        };

        const registros = carregarAgendamentos();

        if (!salvarAgendamentos([

            ...registros,

            novoAgendamento

        ])) {

            return falha(
                "Não foi possível salvar o agendamento."
            );

        }

        registrarAuditoria(

            "Agendamento criado",

            `${usuario.nome} agendou o serviço ` +
            `${servico.nome} com ${barbeiro.nome}. ` +
            "Pagamento antecipado simulado confirmado.",

            novoAgendamento.id

        );

        return sucesso(

            "Agendamento realizado com sucesso!",

            {
                agendamento: novoAgendamento
            }

        );

    }

    /* ========================================
       AGENDAMENTOS DO CLIENTE
    ======================================== */

    function obterAgendamentosCliente() {

        if (
            !usuario ||
            !possuiPerfil("cliente")
        ) {

            return [];

        }

        return agendamentos.filter(
            (item) =>
                item.clienteId === usuario.id
        );

    }

    /* ========================================
       AGENDAMENTOS DO BARBEIRO
    ======================================== */

    function obterAgendamentosBarbeiro() {

        if (
            !usuario ||
            !possuiPerfil("barbeiro")
        ) {

            return [];

        }

        return agendamentos.filter(
            (item) =>

                Number(item.barbeiroId) ===
                Number(usuario.barbeiroId)

        );

    }

    /* ========================================
       ATUALIZAR STATUS DO AGENDAMENTO
    ======================================== */

    function atualizarStatus(id, novoStatus) {

        if (
            !usuario ||
            !possuiPerfil(
                "admin",
                "funcionario",
                "barbeiro",
                "cliente"
            )
        ) {

            return falha(
                "Acesso não autorizado."
            );

        }

        const registros = carregarAgendamentos();

        const agendamento = registros.find(
            (item) => item.id === id
        );

        if (!agendamento) {

            return falha(
                "Agendamento não encontrado."
            );

        }

        const acessoAdministrativo =
            possuiPerfil(
                "admin",
                "funcionario"
            );

        const barbeiroResponsavel =

            possuiPerfil("barbeiro") &&

            Number(usuario.barbeiroId) ===
            Number(agendamento.barbeiroId);

        const clienteResponsavel =

            possuiPerfil("cliente") &&

            usuario.id === agendamento.clienteId;

        const cancelamentoCliente =

            clienteResponsavel &&

            novoStatus ===
                statusAgendamento.CANCELADO;

        if (

            !acessoAdministrativo &&

            !barbeiroResponsavel &&

            !cancelamentoCliente

        ) {

            return falha(
                "Você não possui permissão para esta operação."
            );

        }

        const transicoesPermitidas = {

            [statusAgendamento.CONFIRMADO]: [

                statusAgendamento.EM_ATENDIMENTO,

                statusAgendamento.CANCELADO,

                statusAgendamento.NAO_COMPARECEU

            ],

            [statusAgendamento.EM_ATENDIMENTO]: [

                statusAgendamento.CONCLUIDO

            ],

            [statusAgendamento.CONCLUIDO]: [],

            [statusAgendamento.CANCELADO]: [],

            [statusAgendamento.NAO_COMPARECEU]: []

        };

        const permitidos =
            transicoesPermitidas[agendamento.status] || [];

        if (!permitidos.includes(novoStatus)) {

            return falha(
                "Alteração de status não permitida."
            );

        }

        const atualizados = registros.map(
            (item) =>

                item.id === id

                    ? {

                        ...item,

                        status: novoStatus,

                        atualizadoEm:
                            new Date().toISOString()

                    }

                    : item

        );

        if (!salvarAgendamentos(atualizados)) {

            return falha(
                "Não foi possível atualizar o agendamento."
            );

        }

        registrarAuditoria(

            "Status de agendamento atualizado",

            `Agendamento de ${agendamento.clienteNome}: ` +
            `${agendamento.status} → ${novoStatus}.`,

            agendamento.id,

            [

                statusAgendamento.EM_ATENDIMENTO,

                statusAgendamento.CONCLUIDO

            ].includes(novoStatus)

                ? "Atendimentos"

                : "Agendamentos"

        );

        return sucesso(
            "Status atualizado com sucesso!"
        );

    }

    /* ========================================
       CANCELAR AGENDAMENTO
    ======================================== */

    function cancelarAgendamento(id) {

        return atualizarStatus(

            id,

            statusAgendamento.CANCELADO

        );

    }

    /* ========================================
       PAGAMENTO RESTANTE SIMULADO
    ======================================== */

    function registrarPagamentoRestante(id) {

        if (

            !usuario ||

            !possuiPerfil(
                "admin",
                "funcionario"
            )

        ) {

            return falha(
                "Acesso não autorizado."
            );

        }

        const registros = carregarAgendamentos();

        const agendamento = registros.find(
            (item) => item.id === id
        );

        if (!agendamento) {

            return falha(
                "Agendamento não encontrado."
            );

        }

        if (![

            statusAgendamento.EM_ATENDIMENTO,

            statusAgendamento.CONCLUIDO

        ].includes(agendamento.status)) {

            return falha(
                "O atendimento precisa estar iniciado ou concluído."
            );

        }

        if (

            agendamento.statusPagamento !==
                statusPagamento.PARCIAL

        ) {

            return falha(
                "Não existe pagamento restante disponível."
            );

        }

        const atualizados = registros.map(
            (item) =>

                item.id === id

                    ? {

                        ...item,

                        valorRestante: 0,

                        statusPagamento:
                            statusPagamento.PAGO,

                        pagamentoFinalEm:
                            new Date().toISOString(),

                        atualizadoEm:
                            new Date().toISOString()

                    }

                    : item

        );

        if (!salvarAgendamentos(atualizados)) {

            return falha(
                "Não foi possível registrar o pagamento."
            );

        }

        registrarAuditoria(

            "Pagamento restante registrado",

            `Pagamento complementar simulado do ` +
            `agendamento de ${agendamento.clienteNome} registrado.`,

            agendamento.id,

            "Financeiro"

        );

        return sucesso(
            "Pagamento registrado com sucesso!"
        );

    }

    /* ========================================
       VISIBILIDADE CONFORME O PERFIL
    ======================================== */

    const acessoGeral = usuario &&

        possuiPerfil(
            "admin",
            "funcionario"
        );

    const agendamentosVisiveis = acessoGeral

        ? agendamentos

        : usuario?.perfil === "cliente"

            ? obterAgendamentosCliente()

            : usuario?.perfil === "barbeiro"

                ? obterAgendamentosBarbeiro()

                : [];

    /* ========================================
       DISPONIBILIZAÇÃO DO CONTEXTO
    ======================================== */

    return (

        <AgendamentoContext.Provider

            value={{

                agendamentos: agendamentosVisiveis,

                erroArmazenamento,

                consultarHorarios,

                criarAgendamento,

                obterAgendamentosCliente,

                obterAgendamentosBarbeiro,

                atualizarStatus,

                cancelarAgendamento,

                registrarPagamentoRestante

            }}

        >

            {children}

        </AgendamentoContext.Provider>

    );

}

/* ========================================
   HOOK PERSONALIZADO
======================================== */

export function useAgendamento() {

    const contexto = useContext(
        AgendamentoContext
    );

    if (!contexto) {

        throw new Error(
            "useAgendamento deve ser utilizado dentro de AgendamentoProvider."
        );

    }

    return contexto;

}

export default AgendamentoContext;
