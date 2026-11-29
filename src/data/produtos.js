/* ========================================
   YM BARBER CONCEPT
   Catálogo de produtos e estoque inicial
======================================== */

const produtos = [

  // =====================================
  // CAFETERIA
  // =====================================

  {
    id: 1,
    codigo: 'YM-CAF-001',
    nome: 'Café espresso',
    categoria: 'Cafeteria',
    descricao: 'Café espresso intenso e aromático.',
    preco: 8.00,
    custo: 2.50,
    estoque: 100,
    estoqueMinimo: 20,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/espresso.jpg'
  },

  {
    id: 2,
    codigo: 'YM-CAF-002',
    nome: 'Cappuccino',
    categoria: 'Cafeteria',
    descricao: 'Café com leite cremoso e espuma.',
    preco: 12.00,
    custo: 4.00,
    estoque: 60,
    estoqueMinimo: 15,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/cappuccino.jpg'
  },

  {
    id: 3,
    codigo: 'YM-CAF-003',
    nome: 'Café americano',
    categoria: 'Cafeteria',
    descricao: 'Café suave e equilibrado.',
    preco: 9.00,
    custo: 3.00,
    estoque: 80,
    estoqueMinimo: 20,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/americano.jpg'
  },

  {
    id: 4,
    codigo: 'YM-CAF-004',
    nome: 'Chocolate quente',
    categoria: 'Cafeteria',
    descricao: 'Chocolate quente cremoso.',
    preco: 14.00,
    custo: 5.00,
    estoque: 40,
    estoqueMinimo: 10,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/chocolate-quente.jpg'
  },

  // =====================================
  // BEBIDAS NÃO ALCOÓLICAS
  // =====================================

  {
    id: 5,
    codigo: 'YM-BEB-001',
    nome: 'Água mineral',
    categoria: 'Bebidas não alcoólicas',
    descricao: 'Água mineral sem gás, 500 ml.',
    preco: 5.00,
    custo: 1.80,
    estoque: 100,
    estoqueMinimo: 25,
    unidade: 'garrafa',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/agua.jpg'
  },

  {
    id: 6,
    codigo: 'YM-BEB-002',
    nome: 'Água com gás',
    categoria: 'Bebidas não alcoólicas',
    descricao: 'Água mineral com gás, 500 ml.',
    preco: 6.00,
    custo: 2.20,
    estoque: 60,
    estoqueMinimo: 15,
    unidade: 'garrafa',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/agua-gas.jpg'
  },

  {
    id: 7,
    codigo: 'YM-BEB-003',
    nome: 'Refrigerante',
    categoria: 'Bebidas não alcoólicas',
    descricao: 'Refrigerante gelado, 350 ml.',
    preco: 8.00,
    custo: 3.50,
    estoque: 80,
    estoqueMinimo: 20,
    unidade: 'lata',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/refrigerante.jpg'
  },

  {
    id: 8,
    codigo: 'YM-BEB-004',
    nome: 'Suco natural',
    categoria: 'Bebidas não alcoólicas',
    descricao: 'Suco natural de laranja, 300 ml.',
    preco: 12.00,
    custo: 4.50,
    estoque: 40,
    estoqueMinimo: 10,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/suco.jpg'
  },

  {
    id: 9,
    codigo: 'YM-BEB-005',
    nome: 'Energético',
    categoria: 'Bebidas não alcoólicas',
    descricao: 'Bebida energética gelada, 250 ml.',
    preco: 15.00,
    custo: 7.00,
    estoque: 50,
    estoqueMinimo: 12,
    unidade: 'lata',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/energetico.jpg'
  },

  // =====================================
  // BEBIDAS ALCOÓLICAS
  // =====================================

  {
    id: 10,
    codigo: 'YM-ALC-001',
    nome: 'Cerveja premium',
    categoria: 'Bebidas alcoólicas',
    descricao: 'Cerveja premium gelada, 330 ml.',
    preco: 16.00,
    custo: 7.00,
    estoque: 48,
    estoqueMinimo: 12,
    unidade: 'garrafa',
    finalidade: 'venda',
    restrito18: true,
    ativo: true,
    imagem: '/imagens/produtos/cerveja.jpg'
  },

  {
    id: 11,
    codigo: 'YM-ALC-002',
    nome: 'Whisky premium',
    categoria: 'Bebidas alcoólicas',
    descricao: 'Dose de whisky selecionado, 50 ml.',
    preco: 35.00,
    custo: 15.00,
    estoque: 30,
    estoqueMinimo: 8,
    unidade: 'dose',
    finalidade: 'venda',
    restrito18: true,
    ativo: true,
    imagem: '/imagens/produtos/whisky.jpg'
  },

  {
    id: 12,
    codigo: 'YM-ALC-003',
    nome: 'Vinho tinto',
    categoria: 'Bebidas alcoólicas',
    descricao: 'Taça de vinho tinto, 150 ml.',
    preco: 28.00,
    custo: 12.00,
    estoque: 24,
    estoqueMinimo: 6,
    unidade: 'taça',
    finalidade: 'venda',
    restrito18: true,
    ativo: true,
    imagem: '/imagens/produtos/vinho.jpg'
  },

  // =====================================
  // LANCHES
  // =====================================

  {
    id: 13,
    codigo: 'YM-LAN-001',
    nome: 'Sanduíche natural',
    categoria: 'Lanches',
    descricao: 'Sanduíche natural de frango.',
    preco: 18.00,
    custo: 8.00,
    estoque: 20,
    estoqueMinimo: 5,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/sanduiche.jpg'
  },

  {
    id: 14,
    codigo: 'YM-LAN-002',
    nome: 'Croissant',
    categoria: 'Lanches',
    descricao: 'Croissant amanteigado.',
    preco: 14.00,
    custo: 6.00,
    estoque: 20,
    estoqueMinimo: 5,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/croissant.jpg'
  },

  {
    id: 15,
    codigo: 'YM-LAN-003',
    nome: 'Mix de castanhas',
    categoria: 'Lanches',
    descricao: 'Porção individual de castanhas.',
    preco: 12.00,
    custo: 5.00,
    estoque: 30,
    estoqueMinimo: 8,
    unidade: 'porção',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/castanhas.jpg'
  },

  // =====================================
  // DOCES
  // =====================================

  {
    id: 16,
    codigo: 'YM-DOC-001',
    nome: 'Chocolate',
    categoria: 'Doces',
    descricao: 'Chocolate em embalagem individual.',
    preco: 6.00,
    custo: 2.50,
    estoque: 50,
    estoqueMinimo: 10,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/chocolate.jpg'
  },

  {
    id: 17,
    codigo: 'YM-DOC-002',
    nome: 'Pirulito',
    categoria: 'Doces',
    descricao: 'Pirulito de sabores variados.',
    preco: 2.00,
    custo: 0.50,
    estoque: 100,
    estoqueMinimo: 20,
    unidade: 'unidade',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/pirulito.jpg'
  },

  {
    id: 18,
    codigo: 'YM-DOC-003',
    nome: 'Balas sortidas',
    categoria: 'Doces',
    descricao: 'Porção individual de balas.',
    preco: 4.00,
    custo: 1.50,
    estoque: 60,
    estoqueMinimo: 15,
    unidade: 'porção',
    finalidade: 'venda',
    restrito18: false,
    ativo: true,
    imagem: '/imagens/produtos/balas.jpg'
  },

  // =====================================
  // MATERIAIS PROFISSIONAIS
  // =====================================

  {
    id: 19,
    codigo: 'YM-PRO-001',
    nome: 'Lâmina descartável',
    categoria: 'Materiais profissionais',
    descricao: 'Lâmina de uso profissional individual.',
    preco: 0,
    custo: 1.20,
    estoque: 300,
    estoqueMinimo: 60,
    unidade: 'unidade',
    finalidade: 'profissional',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 20,
    codigo: 'YM-PRO-002',
    nome: 'Shampoo profissional',
    categoria: 'Materiais profissionais',
    descricao: 'Shampoo para tratamentos capilares.',
    preco: 0,
    custo: 45.00,
    estoque: 15,
    estoqueMinimo: 4,
    unidade: 'frasco',
    finalidade: 'profissional',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 21,
    codigo: 'YM-PRO-003',
    nome: 'Pomada modeladora',
    categoria: 'Materiais profissionais',
    descricao: 'Pomada para finalização de penteados.',
    preco: 0,
    custo: 35.00,
    estoque: 20,
    estoqueMinimo: 5,
    unidade: 'pote',
    finalidade: 'profissional',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 22,
    codigo: 'YM-PRO-004',
    nome: 'Óleo para barba',
    categoria: 'Materiais profissionais',
    descricao: 'Óleo hidratante para barba.',
    preco: 0,
    custo: 28.00,
    estoque: 18,
    estoqueMinimo: 5,
    unidade: 'frasco',
    finalidade: 'profissional',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 23,
    codigo: 'YM-PRO-005',
    nome: 'Luvas descartáveis',
    categoria: 'Materiais profissionais',
    descricao: 'Luvas para procedimentos profissionais.',
    preco: 0,
    custo: 0.80,
    estoque: 400,
    estoqueMinimo: 100,
    unidade: 'par',
    finalidade: 'profissional',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 24,
    codigo: 'YM-PRO-006',
    nome: 'Toalha descartável',
    categoria: 'Materiais profissionais',
    descricao: 'Toalha descartável para atendimento.',
    preco: 0,
    custo: 1.50,
    estoque: 250,
    estoqueMinimo: 50,
    unidade: 'unidade',
    finalidade: 'profissional',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  // =====================================
  // CONSUMO INTERNO DOS COLABORADORES
  // =====================================

  {
    id: 25,
    codigo: 'YM-INT-001',
    nome: 'Café dos colaboradores',
    categoria: 'Consumo interno',
    descricao: 'Café destinado à equipe.',
    preco: 0,
    custo: 2.00,
    estoque: 100,
    estoqueMinimo: 20,
    unidade: 'porção',
    finalidade: 'interno',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 26,
    codigo: 'YM-INT-002',
    nome: 'Sanduíche dos colaboradores',
    categoria: 'Consumo interno',
    descricao: 'Lanche destinado à equipe.',
    preco: 0,
    custo: 7.00,
    estoque: 30,
    estoqueMinimo: 8,
    unidade: 'unidade',
    finalidade: 'interno',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 27,
    codigo: 'YM-INT-003',
    nome: 'Suco dos colaboradores',
    categoria: 'Consumo interno',
    descricao: 'Suco destinado à equipe.',
    preco: 0,
    custo: 3.50,
    estoque: 40,
    estoqueMinimo: 10,
    unidade: 'unidade',
    finalidade: 'interno',
    restrito18: false,
    ativo: true,
    imagem: null
  },

  {
    id: 28,
    codigo: 'YM-INT-004',
    nome: 'Água dos colaboradores',
    categoria: 'Consumo interno',
    descricao: 'Água mineral destinada à equipe.',
    preco: 0,
    custo: 1.50,
    estoque: 100,
    estoqueMinimo: 25,
    unidade: 'garrafa',
    finalidade: 'interno',
    restrito18: false,
    ativo: true,
    imagem: null
  }

];

// Categorias disponíveis

export const categoriasProdutos = [
  'Cafeteria',
  'Bebidas não alcoólicas',
  'Bebidas alcoólicas',
  'Lanches',
  'Doces',
  'Materiais profissionais',
  'Consumo interno'
];

// Finalidades dos produtos

export const finalidadesProdutos = {
  VENDA: 'venda',
  PROFISSIONAL: 'profissional',
  INTERNO: 'interno'
};

// Status das comandas

export const statusComanda = {
  ABERTA: 'Aberta',
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  FECHADA: 'Fechada',
  CANCELADA: 'Cancelada'
};

// Status dos pedidos

export const statusPedido = {
  SOLICITADO: 'Solicitado',
  EM_PREPARACAO: 'Em preparação',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado'
};

export default produtos;
