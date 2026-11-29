
export function arredondarValor(valor) {
    return Math.round(
        (Number(valor) || 0) * 100
    ) / 100;
}

export function formatarMoeda(valor) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(Number(valor) || 0);
}

export function formatarData(data) {

    if (!data) return "—";

    const valor = String(data);

    const dataConvertida = new Date(
        valor.length === 10
            ? `${valor}T12:00:00`
            : valor
    );

    if (Number.isNaN(dataConvertida.getTime())) {
        return "—";
    }

    return dataConvertida.toLocaleDateString("pt-BR");
}

export function obterDataLocal(data = new Date()) {

    const ano = data.getFullYear();

    const mes = String(
        data.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        data.getDate()
    ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

export function obterDataMovimento(data) {

    if (!data) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        return data;
    }

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) {
        return "";
    }

    return obterDataLocal(valor);
}

export function gerarReceitas(
    agendamentos = [],
    comandas = []
) {

    const receitas = [];

    const pagamentosRegistrados = new Set();

    function adicionarReceita(receita) {

        if (
            pagamentosRegistrados.has(receita.id) ||
            Number(receita.valor) <= 0
        ) {
            return;
        }

        pagamentosRegistrados.add(receita.id);

        receitas.push({
            ...receita,
            valor: arredondarValor(receita.valor),
            tipo: "Receita",
            automatico: true,
            simulado: true
        });
    }

    comandas.forEach((comanda) => {

        if (comanda.status === "Cancelada") {
            return;
        }

        (comanda.pagamentos || []).forEach(
            (pagamento) => {

                if (pagamento.status !== "Confirmado") {
                    return;
                }

                adicionarReceita({
                    id: `CMD-${pagamento.id}`,
                    descricao:
                        pagamento.tipo ||
                        "Pagamento de comanda",
                    categoria:
                        pagamento.origem === "agendamento"
                            ? "Serviços"
                            : "Comandas",
                    origem: "Comanda",
                    referencia: comanda.codigo,
                    cliente: comanda.clienteNome,
                    valor: pagamento.valor,
                    formaPagamento:
                        pagamento.formaPagamento,
                    data:
                        pagamento.data ||
                        comanda.abertaEm
                });
            }
        );
    });

    agendamentos.forEach((agendamento) => {

        if (
            !["Parcialmente pago", "Pago"].includes(
                agendamento.statusPagamento
            )
        ) {
            return;
        }

        const comanda = comandas.find(
            (item) =>
                item.agendamentoId === agendamento.id &&
                item.status !== "Cancelada"
        );

        const pagamentos = (
            comanda?.pagamentos || []
        ).filter(
            (item) => item.status === "Confirmado"
        );

        const antecipadoRegistrado = pagamentos.some(
            (item) =>
                item.origem === "agendamento" &&
                item.tipo === "Antecipado"
        );

        const finalRegistrado = pagamentos.some(
            (item) =>
                item.tipo === "Complementar" ||
                item.tipo === "Pagamento final"
        );

        if (!antecipadoRegistrado) {

            adicionarReceita({
                id: `AG-${agendamento.id}-ANT`,
                descricao: "Pagamento antecipado",
                categoria: "Serviços",
                origem: "Agendamento",
                referencia: agendamento.codigo,
                cliente: agendamento.clienteNome,
                valor: agendamento.valorAntecipado,
                formaPagamento:
                    agendamento.formaPagamento,
                data: agendamento.criadoEm
            });
        }

        if (
            agendamento.statusPagamento === "Pago" &&
            !finalRegistrado
        ) {

            adicionarReceita({
                id: `AG-${agendamento.id}-FINAL`,
                descricao: "Pagamento complementar",
                categoria: "Serviços",
                origem: "Agendamento",
                referencia: agendamento.codigo,
                cliente: agendamento.clienteNome,
                valor: arredondarValor(
                    agendamento.valorTotal -
                    agendamento.valorAntecipado
                ),
                formaPagamento:
                    agendamento.formaPagamento,
                data:
                    agendamento.pagamentoFinalEm ||
                    agendamento.atualizadoEm
            });
        }
    });

    return receitas;
}

export function gerarCustosOperacionais(
    movimentacoes = []
) {

    return movimentacoes

        .filter(
            (item) => item.tipo === "Saída"
        )

        .map((item) => ({

            id: `CUSTO-${item.id}`,

            descricao: item.produtoNome,

            categoria:
                item.motivo === "Consumo interno"
                    ? "Consumo interno"
                    : item.motivo === "Consumo do cliente"
                    ? "Custo de produtos vendidos"
                    : "Materiais e estoque",

            tipo: "Custo",

            origem: "Estoque",

            quantidade: item.quantidade,

            valor: arredondarValor(
                Number(item.quantidade) *
                Number(item.custoUnitario)
            ),

            data: item.data,

            automatico: true,

            simulado: true
        }));
}

export function filtrarPorPeriodo(
    registros = [],
    inicio = "",
    fim = ""
) {

    return registros.filter((item) => {

        const data = obterDataMovimento(item.data);

        if (!data) return false;

        if (inicio && data < inicio) {
            return false;
        }

        if (fim && data > fim) {
            return false;
        }

        return true;
    });
}

export function somarValores(registros = []) {

    return arredondarValor(
        registros.reduce(
            (total, item) =>
                total + (Number(item.valor) || 0),
            0
        )
    );
}

export function calcularResumoFinanceiro({
    receitas = [],
    despesas = [],
    custos = []
} = {}) {

    const totalReceitas = somarValores(receitas);

    const totalDespesas = somarValores(despesas);

    const totalCustos = somarValores(custos);

    const saldoCaixa = arredondarValor(
        totalReceitas - totalDespesas
    );

    const resultadoOperacional = arredondarValor(
        totalReceitas -
        totalDespesas -
        totalCustos
    );

    const margem = totalReceitas > 0
        ? arredondarValor(
            resultadoOperacional /
            totalReceitas * 100
        )
        : 0;

    return {
        totalReceitas,
        totalDespesas,
        totalCustos,
        saldoCaixa,
        resultadoOperacional,
        margem,
        quantidadeReceitas: receitas.length,
        quantidadeDespesas: despesas.length
    };
}

export function calcularVendas(
    agendamentos = [],
    comandas = []
) {

    const servicos = arredondarValor(
        agendamentos

            .filter(
                (item) => item.status === "Concluído"
            )

            .reduce(
                (total, item) =>
                    total + Number(item.valorTotal || 0),
                0
            )
    );

    const produtos = arredondarValor(
        comandas

            .filter(
                (item) => item.status !== "Cancelada"
            )

            .flatMap(
                (item) => item.pedidos || []
            )

            .filter(
                (item) => item.status === "Entregue"
            )

            .reduce(
                (total, item) =>
                    total +
                    Number(item.precoUnitario || 0) *
                    Number(item.quantidade || 0),
                0
            )
    );

    return {
        servicos,
        produtos,
        total: arredondarValor(
            servicos + produtos
        )
    };
}

export function gerarDadosMensais(
    receitas = [],
    despesas = [],
    custos = [],
    quantidadeMeses = 6
) {

    const agora = new Date();

    return Array.from(
        { length: quantidadeMeses },
        (_, indice) => {

            const data = new Date(
                agora.getFullYear(),
                agora.getMonth() -
                    quantidadeMeses + 1 + indice,
                1
            );

            const chave = obterDataLocal(data).slice(0, 7);

            function pertenceAoMes(item) {

                return obterDataMovimento(
                    item.data
                ).startsWith(chave);
            }

            const receita = somarValores(
                receitas.filter(pertenceAoMes)
            );

            const despesa = somarValores(
                despesas.filter(pertenceAoMes)
            );

            const custo = somarValores(
                custos.filter(pertenceAoMes)
            );

            return {
                mes: data.toLocaleDateString(
                    "pt-BR",
                    { month: "short" }
                ),

                receitas: receita,

                despesas: despesa,

                custos: custo,

                resultado: arredondarValor(
                    receita - despesa - custo
                )
            };
        }
    );
}
