const caminhoImagens =
  `${import.meta.env.BASE_URL}imagens/servicos/`;

const servicos = [
  {
    id: 1,
    nome: 'Corte clássico',
    categoria: 'Cabelo',
    descricao: 'Corte tradicional com acabamento personalizado.',
    preco: 60,
    duracao: 40,
    imagem: `${caminhoImagens}corte-classico.webp`
  },
  {
    id: 2,
    nome: 'Corte degradê',
    categoria: 'Cabelo',
    descricao: 'Degradê moderno com acabamento de precisão.',
    preco: 75,
    duracao: 50,
    imagem: `${caminhoImagens}corte-degrade.webp`
  },
  {
    id: 3,
    nome: 'Barba premium',
    categoria: 'Barba',
    descricao: 'Modelagem da barba com toalha quente e hidratação.',
    preco: 50,
    duracao: 30,
    imagem: `${caminhoImagens}barba-premium.webp`
  },
  {
    id: 4,
    nome: 'Corte e barba',
    categoria: 'Combos',
    descricao: 'Experiência completa de corte e modelagem da barba.',
    preco: 110,
    duracao: 80,
    imagem: `${caminhoImagens}corte-e-barba.webp`
  },
  {
    id: 5,
    nome: 'Design de sobrancelhas',
    categoria: 'Estética',
    descricao: 'Alinhamento e definição das sobrancelhas.',
    preco: 25,
    duracao: 15,
    imagem: `${caminhoImagens}design-sobrancelhas.webp`
  },
  {
    id: 6,
    nome: 'Hidratação capilar',
    categoria: 'Tratamentos',
    descricao: 'Tratamento para revitalização e hidratação dos fios.',
    preco: 65,
    duracao: 40,
    imagem: `${caminhoImagens}hidratacao-capilar.webp`
  },
  {
    id: 7,
    nome: 'Corte infantil',
    categoria: 'Cabelo',
    descricao: 'Atendimento especial e confortável para crianças.',
    preco: 45,
    duracao: 35,
    imagem: `${caminhoImagens}corte-infantil.webp`
  },
  {
    id: 8,
    nome: 'Penteado masculino',
    categoria: 'Cabelo',
    descricao: 'Finalização profissional para diferentes ocasiões.',
    preco: 40,
    duracao: 25,
    imagem: `${caminhoImagens}penteado-masculino.webp`
  },
  {
    id: 9,
    nome: 'Experiência Royal',
    categoria: 'Combos',
    descricao: 'Corte, barba, sobrancelhas e hidratação capilar.',
    preco: 180,
    duracao: 120,
    imagem: `${caminhoImagens}experiencia-royal.webp`
  }
];

export default servicos;