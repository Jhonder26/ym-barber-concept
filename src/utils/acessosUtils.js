
export const perfisAcesso = {
    admin: "Administrador",
    barbeiro: "Barbeiro",
    funcionario: "Funcionário",
    cliente: "Cliente"
};

export const cargosBarbeiros = [
    "Master Barber",
    "Senior Barber",
    "Hair Stylist",
    "Barber Specialist",
    "Barbeiro"
];

export const cargosFuncionarios = [
    "Recepcionista",
    "Auxiliar operacional",
    "Atendente",
    "Auxiliar administrativo",
    "Auxiliar de limpeza",
    "Supervisor operacional",
    "Estoquista"
];

export function normalizarEmail(email) {

    return String(email || "")
        .trim()
        .toLowerCase();

}

export function validarEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(normalizarEmail(email));

}

export function validarTelefone(telefone) {

    const numeros = String(telefone || "")
        .replace(/\D/g, "");

    return numeros.length === 10 ||
        numeros.length === 11;

}

export function validarSenha(senha) {

    const valor = String(senha || "");

    return (
        valor.length >= 8 &&
        /[A-Z]/.test(valor) &&
        /[a-z]/.test(valor) &&
        /[0-9]/.test(valor) &&
        /[^A-Za-z0-9\s]/.test(valor)
    );

}

export function gerarSenhaTemporaria() {

    const caracteres =
        "ABCDEFGHJKLMNPQRSTUVWXYZ" +
        "abcdefghijkmnopqrstuvwxyz" +
        "23456789";

    const numeros = new Uint32Array(12);

    crypto.getRandomValues(numeros);

    const complemento = Array.from(
        numeros,
        (numero) =>
            caracteres[numero % caracteres.length]
    ).join("");

    return `Ym@9${complemento}`;

}

export function gerarCodigoIndividual(
    perfil,
    usuarios = []
) {

    const prefixos = {
        admin: "A",
        barbeiro: "B",
        funcionario: "F",
        cliente: "C"
    };

    const prefixo = prefixos[perfil];

    if (!prefixo) {

        throw new Error("Perfil de acesso inválido.");

    }

    const expressao = new RegExp(
        `^YM-${prefixo}(\\d+)$`
    );

    const numeros = usuarios
        .map((usuario) => {

            const resultado = String(
                usuario.codigo || ""
            ).match(expressao);

            return resultado
                ? Number(resultado[1])
                : 0;

        });

    let proximo = Math.max(0, ...numeros) + 1;

    let codigo;

    do {

        codigo =
            `YM-${prefixo}${String(proximo).padStart(3, "0")}`;

        proximo++;

    } while (

        usuarios.some(
            (usuario) => usuario.codigo === codigo
        )

    );

    return codigo;

}

export function obterIniciais(nome) {

    return String(nome || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((palavra) => palavra[0].toUpperCase())
        .join("") || "YM";

}

export function validarColaborador(
    dados,
    usuarios = []
) {

    const erros = {};

    const nome = String(dados.nome || "").trim();

    const email = normalizarEmail(dados.email);

    const telefone = String(
        dados.telefone || ""
    ).trim();

    const cargo = String(dados.cargo || "").trim();

    if (nome.length < 3) {

        erros.nome = "Informe o nome completo.";

    }

    if (!validarEmail(email)) {

        erros.email = "Informe um e-mail válido.";

    } else if (

        usuarios.some(
            (usuario) =>
                normalizarEmail(usuario.email) === email
        )

    ) {

        erros.email = "Este e-mail já está cadastrado.";

    }

    if (telefone && !validarTelefone(telefone)) {

        erros.telefone =
            "Informe um telefone válido com DDD.";

    }

    if (!["barbeiro", "funcionario"].includes(
        dados.perfil
    )) {

        erros.perfil = "Selecione um perfil válido.";

    }

    const cargosPermitidos =
        dados.perfil === "barbeiro"
            ? cargosBarbeiros
            : cargosFuncionarios;

    if (!cargosPermitidos.includes(cargo)) {

        erros.cargo = "Selecione um cargo válido.";

    }

    if (!validarSenha(dados.senha)) {

        erros.senha =
            "A senha deve conter pelo menos 8 caracteres, " +
            "letras maiúsculas, minúsculas, números " +
            "e caracteres especiais.";

    }

    return {
        valido: Object.keys(erros).length === 0,
        erros
    };

}

export function removerDadosSensiveis(usuario) {

    if (!usuario) return null;

    const dados = { ...usuario };

    delete dados.senha;
    delete dados.senhaTemporaria;
    delete dados.token;

    return dados;

}

export function formatarDataHoraAcesso(data) {

    if (!data) return "Não registrado";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) {

        return "Data inválida";

    }

    return valor.toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "medium"
    });

}
