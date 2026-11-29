/* ========================================
   YM BARBER CONCEPT
   PROFISSIONAIS INICIAIS
======================================== */

const caminhoImagens =
    `${import.meta.env.BASE_URL}imagens/barbeiros/`;

const barbeiros = [

    {
        id: 1,
        nome: "Gabriel Almeida",
        cargo: "Master Barber",
        especialidade: "Cortes clássicos e barba premium",
        experiencia: 12,
        avaliacao: 4.9,
        atendimentos: 1850,
        disponivel: true,
        foto: `${caminhoImagens}gabriel.jpg`,
        biografia:
            "Especialista em barbearia clássica, com experiência em técnicas tradicionais e contemporâneas.",
        portfolio: [
            "Corte clássico",
            "Barba premium",
            "Experiência Royal"
        ]
    },

    {
        id: 2,
        nome: "Lucas Ribeiro",
        cargo: "Senior Barber",
        especialidade: "Degradê e cortes modernos",
        experiencia: 8,
        avaliacao: 4.8,
        atendimentos: 1240,
        disponivel: true,
        foto: `${caminhoImagens}lucas.jpg`,
        biografia:
            "Profissional apaixonado por tendências, especializado em degradês e estilos urbanos.",
        portfolio: [
            "Corte degradê",
            "Penteado masculino",
            "Corte e barba"
        ]
    },

    {
        id: 3,
        nome: "Rafael Costa",
        cargo: "Hair Stylist",
        especialidade: "Visagismo e tratamentos capilares",
        experiencia: 6,
        avaliacao: 4.9,
        atendimentos: 980,
        disponivel: true,
        foto: `${caminhoImagens}rafael.jpg`,
        biografia:
            "Especialista em imagem pessoal, tratamentos capilares e transformação de estilo.",
        portfolio: [
            "Hidratação capilar",
            "Penteado masculino",
            "Corte clássico"
        ]
    },

    {
        id: 4,
        nome: "Matheus Oliveira",
        cargo: "Barber Specialist",
        especialidade: "Cortes infantis e design de sobrancelhas",
        experiencia: 5,
        avaliacao: 4.7,
        atendimentos: 760,
        disponivel: false,
        foto: `${caminhoImagens}matheus.jpg`,
        biografia:
            "Profissional dedicado ao atendimento personalizado, com atenção especial ao conforto dos clientes.",
        portfolio: [
            "Corte infantil",
            "Design de sobrancelhas",
            "Corte degradê"
        ]
    }

];

export default barbeiros;