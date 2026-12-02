# YM Barber Concept

**Estilo, tecnologia e excelência.**

Projeto Integrador — Programação JavaScript | SENAI  
Professor: Nivaldo Batista de Araujo

## 1. Apresentação

A YM Barber Concept é uma barbearia fictícia, desenvolvida como uma aplicação frontend interativa, funcional e responsiva. O projeto integra a experiência do cliente à gestão operacional e administrativa de uma barbearia premium.

## 2. Problema e proposta de valor

A fragmentação dos agendamentos, registros de atendimento, comandas e controles de estoque pode dificultar a organização de uma barbearia. A proposta é centralizar esses processos em uma interface digital, facilitando a comunicação entre clientes, barbeiros, funcionários e administração.

O público-alvo inclui clientes de barbearias, profissionais do setor e gestores de estabelecimentos que buscam organização e automação operacional.

## 3. Funcionalidades

| Área | Funcionalidades |
| --- | --- |
| Site institucional | Apresentação da marca, serviços, profissionais, portfólios, contato e agendamento. |
| Cliente | Cadastro, login, agendamento com antecipação simulada de 50%, histórico, comanda digital, autoatendimento e perfil. |
| Barbeiro | Agenda, carteira de clientes, registros de atendimento, histórico, portfólio, desempenho, jornada e perfil. |
| Funcionário | Recepção, agendamentos, comandas, pedidos, estoque, consumo interno, jornada e perfil. |
| Administração | Indicadores, financeiro, relatórios, clientes, colaboradores, estoque, jornadas, gestão de acessos, mensagens, auditoria, alertas e configurações. |

O fluxo integrado permite simular uma reserva, abrir uma comanda, registrar o atendimento, solicitar produtos, atualizar o estoque, finalizar o pagamento e consultar os registros financeiros.

## 4. Tecnologias utilizadas

- React e JavaScript: componentes funcionais e interface interativa.
- Vite: ambiente de desenvolvimento e compilação.
- React Router DOM: navegação SPA, rotas protegidas por perfil e página 404.
- React Hooks: gerenciamento de estado e efeitos com useState, useContext e useEffect.
- Context API: compartilhamento de dados entre componentes.
- CSS: identidade visual e layouts responsivos.
- Lucide React: ícones.
- Recharts: gráficos e indicadores.
- localStorage: persistência de dados simulados no navegador.
- React.lazy e Suspense: carregamento de páginas sob demanda.

## 5. Organização do projeto

```text
public/
  imagens/
    ambientes/
    barbeiros/
    identidade/
    produtos/
    servicos/
src/
  assets/
  components/
  contexts/
  data/
  hooks/
  layouts/
  pages/
    publico/
    cliente/
    barbeiro/
    funcionario/
    admin/
  styles/
  utils/
  App.jsx
  main.jsx
```

## 6. Como executar localmente

Pré-requisitos: Node.js compatível com a versão do Vite utilizada e npm. O ambiente de desenvolvimento utilizado foi Node.js 24.22.1 e npm 11.19.1.

Baixe ou clone este repositório pelo botão **Code** do GitHub. Abra a pasta do projeto no terminal e execute:

```bash
npm install
npm run dev
```

Acesse o endereço exibido no terminal, normalmente `http://localhost:5173`.

Para gerar e testar a versão de produção:

```bash
npm run build
npm run preview
```

Acesse o endereço informado pelo Vite, normalmente `http://localhost:4173`.

## 7. Contas de demonstração

As credenciais abaixo são fictícias e destinadas exclusivamente ao ambiente acadêmico. Correspondem aos dados iniciais de uma instalação sem alterações locais.

| Perfil | Identificador | Senha inicial |
| --- | --- | --- |
| Cliente | cliente@ymbarber.example | Cliente@123 |
| Barbeiro | YM-B001 | Barbeiro@123 |
| Funcionário | YM-F001 | Funcionario@123 |
| Administrador | YM-A001 | Admin@123 |

## 8. Testes e resultados

Durante o desenvolvimento, foram realizados testes manuais de navegação, autenticação por perfil, agendamento, atendimento, comanda, pedidos, movimentação e reposição de estoque, registros financeiros, responsividade e persistência local.

Exemplo de fluxo de demonstração:

| Operação | Valor |
| --- | ---: |
| Corte e barba | R$ 110,00 |
| Café espresso | R$ 8,00 |
| Sanduíche natural | R$ 18,00 |
| Total | R$ 136,00 |
| Antecipação | R$ 55,00 |
| Pagamento final | R$ 81,00 |
| Saldo restante | R$ 0,00 |

### Otimização

A divisão do código com React.lazy e Suspense reduziu o tamanho do arquivo JavaScript principal de 1.227,23 kB para 366,85 kB (aproximadamente 70,11%). Essa redução refere-se ao arquivo principal, e não ao tamanho total da aplicação. A compilação otimizada foi concluída sem erros ou avisos de tamanho de chunks.

## 9. Limitações e segurança

Este projeto é um MVP acadêmico exclusivamente frontend. Não possui backend, banco de dados remoto, autenticação segura de produção, integração bancária ou controle físico de acesso.

Os pagamentos, registros financeiros, códigos de acesso e atribuições de armários são simulações. As rotas protegidas demonstram o controle de navegação por perfil, mas não constituem uma barreira de segurança real. Não devem ser inseridos dados pessoais reais, senhas de uso pessoal ou informações financeiras sensíveis.

Os dados permanecem no navegador e são independentes por origem (incluindo a porta). Por isso, os dados de desenvolvimento não são automaticamente transferidos para a versão de produção ou para outros dispositivos. As imagens são ilustrativas e a marca é fictícia.

## 10. Aprendizados e melhorias futuras

O desenvolvimento permitiu aplicar conceitos de componentização, roteamento, gerenciamento de estado, integração de fluxos, responsividade, persistência local e otimização de carregamento.

Como evolução futura, poderão ser implementados backend, banco de dados, autenticação segura, integração de pagamentos, sincronização entre dispositivos e testes automatizados.

## 11. Autoria

Projeto Integrador desenvolvido individualmente no curso de Programação JavaScript do SENAI, sob orientação do professor Nivaldo Batista de Araujo.

**YM Barber Concept — Estilo, tecnologia e excelência.**

## Aplicação online

O projeto está publicado na plataforma Vercel e pode ser acessado pelo link abaixo:

- [Acessar YM Barber Concept](https://ym-barber-concept.vercel.app)

A aplicação utiliza dados simulados e armazenamento local (localStorage), exclusivamente para fins acadêmicos.


## Tecnologias e requisitos técnicos

O projeto YM Barber Concept utiliza as seguintes tecnologias:

- **React + Vite:** desenvolvimento da aplicação frontend.
- **React Router DOM:** navegação entre páginas, rotas protegidas e página 404.
- **useState:** gerenciamento dos estados e dados dinâmicos.
- **useContext:** compartilhamento de estados entre os módulos da aplicação.
- **useEffect:** operações assíncronas e sincronização de dados.
- **Fetch API:** requisição HTTP para carregamento dos dados dos barbeiros.
- **db.json:** fonte de dados simulados dos profissionais.
- **localStorage:** armazenamento e persistência de dados no navegador.
- **CSS responsivo:** adaptação da interface a diferentes dispositivos.

### Integração com Fetch API e db.json

O arquivo `public/db.json` contém os dados simulados dos barbeiros.

O hook personalizado `src/hooks/useBarbeiros.js` utiliza Fetch API para realizar o carregamento assíncrono desses dados, integrando useState, useEffect e localStorage.

Em caso de falha na requisição, a aplicação utiliza os dados iniciais como alternativa, mantendo o funcionamento do catálogo de profissionais.

O projeto utiliza um arquivo JSON estático disponibilizado via HTTP, sem necessidade de um backend próprio ou JSON Server, mantendo a compatibilidade com a hospedagem na Vercel.
