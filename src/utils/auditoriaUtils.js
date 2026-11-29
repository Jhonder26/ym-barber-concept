export const CHAVE_AUDITORIA = "ym_auditoria";

const LIMITE_REGISTROS = 2000;

export const categoriasAuditoria = [
    "Autenticação",
    "Gestão de acessos",
    "Agendamentos",
    "Atendimentos",
    "Comandas",
    "Pedidos",
    "Estoque",
    "Consumo interno",
    "Financeiro",
    "Jornadas",
    "Configurações",
    "Perfil",
    "Sistema"
];

export function carregarRegistros() {

    try {

        const registros = JSON.parse(
            localStorage.getItem(CHAVE_AUDITORIA)
            || "[]"
        );

        return Array.isArray(registros)
            ? registros
            : [];

    } catch {

        return [];

    }

}

export function registrarEventoAuditoria({
    usuario,
    categoria = "Sistema",
    acao,
    descricao,
    resultado = "Sucesso",
    referencia = ""
}) {

    if (!usuario?.id) {

        return {
            sucesso: false,
            mensagem: "Usuário não identificado."
        };

    }

    const titulo = String(acao || "").trim();

    const detalhes = String(descricao || "").trim();

    if (!titulo || !detalhes) {

        return {
            sucesso: false,
            mensagem: "Registro de auditoria inválido."
        };

    }

    if (!categoriasAuditoria.includes(categoria)) {

        return {
            sucesso: false,
            mensagem: "Categoria de auditoria inválida."
        };

    }

    if (!["Sucesso", "Falha", "Aviso"].includes(resultado)) {

        return {
            sucesso: false,
            mensagem: "Resultado de auditoria inválido."
        };

    }

    const registro = {

        id: crypto.randomUUID(),

        usuarioId: usuario.id,

        usuarioNome: usuario.nome,

        usuarioPerfil: usuario.perfil,

        usuarioCodigo: usuario.codigo || "",

        categoria,

        acao: titulo.slice(0, 120),

        descricao: detalhes.slice(0, 500),

        resultado,

        referencia: String(referencia).slice(0, 150),

        data: new Date().toISOString(),

        simulado: true

    };

    try {

        const registros = carregarRegistros();

        const atualizados = [
            registro,
            ...registros
        ].slice(0, LIMITE_REGISTROS);

        localStorage.setItem(
            CHAVE_AUDITORIA,
            JSON.stringify(atualizados)
        );

        window.dispatchEvent(
            new Event("ym-auditoria-atualizada")
        );

        return {
            sucesso: true,
            registro
        };

    } catch {

        return {
            sucesso: false,
            mensagem: "Não foi possível salvar o registro."
        };

    }

}