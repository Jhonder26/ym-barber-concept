import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

// Layouts
import LayoutPrincipal from "./layouts/LayoutPrincipal";
import LayoutCliente from "./layouts/LayoutCliente";
import LayoutBarbeiro from "./layouts/LayoutBarbeiro";
import LayoutFuncionario from "./layouts/LayoutFuncionario";
import LayoutAdmin from "./layouts/LayoutAdmin";

// Proteção de rotas
import RotaProtegida from "./components/RotaProtegida";

// Páginas públicas
const Home = lazy(() => import("./pages/publico/Home"));
const Servicos = lazy(() => import("./pages/publico/Servicos"));
const Barbeiros = lazy(() => import("./pages/publico/Barbeiros"));
const Sobre = lazy(() => import("./pages/publico/Sobre"));
const Contato = lazy(() => import("./pages/publico/Contato"));
const Login = lazy(() => import("./pages/publico/Login"));
const Cadastro = lazy(() => import("./pages/publico/Cadastro"));
const Agendamento = lazy(() => import("./pages/publico/Agendamento"));
const NaoEncontrado = lazy(() => import("./pages/publico/NaoEncontrado"));

// Painel do cliente
const DashboardCliente = lazy(() => import("./pages/cliente/DashboardCliente"));
const MeusAgendamentos = lazy(() => import("./pages/cliente/MeusAgendamentos"));
const HistoricoCliente = lazy(() => import("./pages/cliente/HistoricoCliente"));
const MinhaComanda = lazy(() => import("./pages/cliente/MinhaComanda"));
const Autoatendimento = lazy(() => import("./pages/cliente/Autoatendimento"));
const PerfilCliente = lazy(() => import("./pages/cliente/PerfilCliente"));

// Painel do barbeiro
const DashboardBarbeiro = lazy(() => import("./pages/barbeiro/DashboardBarbeiro"));
const AgendaBarbeiro = lazy(() => import("./pages/barbeiro/AgendaBarbeiro"));
const ClientesBarbeiro = lazy(() => import("./pages/barbeiro/ClientesBarbeiro"));
const AtendimentosBarbeiro = lazy(() => import("./pages/barbeiro/AtendimentosBarbeiro"));
const HistoricoBarbeiro = lazy(() => import("./pages/barbeiro/HistoricoBarbeiro"));
const PortfolioBarbeiro = lazy(() => import("./pages/barbeiro/PortfolioBarbeiro"));
const DesempenhoBarbeiro = lazy(() => import("./pages/barbeiro/DesempenhoBarbeiro"));
const JornadaBarbeiro = lazy(() => import("./pages/barbeiro/JornadaBarbeiro"));
const PerfilBarbeiro = lazy(() => import("./pages/barbeiro/PerfilBarbeiro"));

// Painel do funcionário
const DashboardFuncionario = lazy(() => import("./pages/funcionario/DashboardFuncionario"));
const RecepcaoFuncionario = lazy(() => import("./pages/funcionario/RecepcaoFuncionario"));
const AgendamentosFuncionario = lazy(() => import("./pages/funcionario/AgendamentosFuncionario"));
const ComandasFuncionario = lazy(() => import("./pages/funcionario/ComandasFuncionario"));
const PedidosFuncionario = lazy(() => import("./pages/funcionario/PedidosFuncionario"));
const EstoqueFuncionario = lazy(() => import("./pages/funcionario/EstoqueFuncionario"));
const ConsumoInternoFuncionario = lazy(() => import("./pages/funcionario/ConsumoInternoFuncionario"));
const JornadaFuncionario = lazy(() => import("./pages/funcionario/JornadaFuncionario"));
const PerfilFuncionario = lazy(() => import("./pages/funcionario/PerfilFuncionario"));

// Painel administrativo
const DashboardAdmin = lazy(() => import("./pages/admin/DashboardAdmin"));
const FinanceiroAdmin = lazy(() => import("./pages/admin/FinanceiroAdmin"));
const AgendamentosAdmin = lazy(() => import("./pages/admin/AgendamentosAdmin"));
const ClientesAdmin = lazy(() => import("./pages/admin/ClientesAdmin"));
const BarbeirosAdmin = lazy(() => import("./pages/admin/BarbeirosAdmin"));
const FuncionariosAdmin = lazy(() => import("./pages/admin/FuncionariosAdmin"));
const ComandasAdmin = lazy(() => import("./pages/admin/ComandasAdmin"));
const EstoqueAdmin = lazy(() => import("./pages/admin/EstoqueAdmin"));
const ConsumoInternoAdmin = lazy(() => import("./pages/admin/ConsumoInternoAdmin"));
const JornadasAdmin = lazy(() => import("./pages/admin/JornadasAdmin"));
const RelatoriosAdmin = lazy(() => import("./pages/admin/RelatoriosAdmin"));
const MensagensAdmin = lazy(() => import("./pages/admin/MensagensAdmin"));
const ConfiguracoesAdmin = lazy(() => import("./pages/admin/ConfiguracoesAdmin"));
const PerfilAdmin = lazy(() => import("./pages/admin/PerfilAdmin"));

const GestaoAcessosAdmin = lazy(() => import("./pages/admin/GestaoAcessosAdmin"));
const AuditoriaAdmin = lazy(() => import("./pages/admin/AuditoriaAdmin"));
const CentralAlertasAdmin = lazy(() => import("./pages/admin/CentralAlertasAdmin"));

// Estilos
import "./App.css";
import "./styles/layout.css";
import "./styles/home.css";
import "./styles/servicos.css";
import "./styles/barbeiros.css";
import "./styles/sobre.css";
import "./styles/contato.css";
import "./styles/auth.css";
import "./styles/agendamento.css";
import "./styles/cliente.css";
import "./styles/comanda.css";
import "./styles/barbeiro.css";
import "./styles/funcionario.css";
import "./styles/admin.css";
import "./styles/proprietario.css";
import "./styles/responsivo.css";

function App() {

    return (

        <Suspense fallback={<div role="status" style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#101010", color: "#C9A66B" }}>Carregando...</div>}>
        <Routes>

            {/* SITE INSTITUCIONAL */}

            <Route element={<LayoutPrincipal />}>

                <Route index element={<Home />} />

                <Route
                    path="servicos"
                    element={<Servicos />}
                />

                <Route
                    path="barbeiros"
                    element={<Barbeiros />}
                />

                <Route
                    path="sobre"
                    element={<Sobre />}
                />

                <Route
                    path="contato"
                    element={<Contato />}
                />

                <Route
                    path="agendamento"
                    element={<Agendamento />}
                />

                <Route
                    path="*"
                    element={<NaoEncontrado />}
                />

            </Route>

            {/* AUTENTICAÇÃO */}

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/cadastro"
                element={<Cadastro />}
            />

            {/* PAINEL DO CLIENTE */}

            <Route
                element={
                    <RotaProtegida perfis={["cliente"]} />
                }
            >

                <Route
                    path="/cliente"
                    element={<LayoutCliente />}
                >

                    <Route
                        index
                        element={<DashboardCliente />}
                    />

                    <Route
                        path="agendamentos"
                        element={<MeusAgendamentos />}
                    />

                    <Route
                        path="barbeiros"
                        element={<Barbeiros />}
                    />

                    <Route
                        path="historico"
                        element={<HistoricoCliente />}
                    />

                    <Route
                        path="comanda"
                        element={<MinhaComanda />}
                    />

                    <Route
                        path="autoatendimento"
                        element={<Autoatendimento />}
                    />

                    <Route
                        path="perfil"
                        element={<PerfilCliente />}
                    />

                    <Route
                        path="*"
                        element={<NaoEncontrado />}
                    />

                </Route>

            </Route>

            {/* PAINEL DO BARBEIRO */}

            <Route
                element={
                    <RotaProtegida perfis={["barbeiro"]} />
                }
            >

                <Route
                    path="/barbeiro"
                    element={<LayoutBarbeiro />}
                >

                    <Route
                        index
                        element={<DashboardBarbeiro />}
                    />

                    <Route
                        path="agenda"
                        element={<AgendaBarbeiro />}
                    />

                    <Route
                        path="clientes"
                        element={<ClientesBarbeiro />}
                    />

                    <Route
                        path="atendimentos"
                        element={<AtendimentosBarbeiro />}
                    />

                    <Route
                        path="historico"
                        element={<HistoricoBarbeiro />}
                    />

                    <Route
                        path="portfolio"
                        element={<PortfolioBarbeiro />}
                    />

                    <Route
                        path="desempenho"
                        element={<DesempenhoBarbeiro />}
                    />

                    <Route
                        path="jornada"
                        element={<JornadaBarbeiro />}
                    />

                    <Route
                        path="perfil"
                        element={<PerfilBarbeiro />}
                    />

                    <Route
                        path="*"
                        element={<NaoEncontrado />}
                    />

                </Route>

            </Route>

            {/* PAINEL DO FUNCIONÁRIO */}

            <Route
                element={
                    <RotaProtegida perfis={["funcionario"]} />
                }
            >

                <Route
                    path="/funcionario"
                    element={<LayoutFuncionario />}
                >

                    <Route
                        index
                        element={<DashboardFuncionario />}
                    />

                    <Route
                        path="recepcao"
                        element={<RecepcaoFuncionario />}
                    />

                    <Route
                        path="agendamentos"
                        element={<AgendamentosFuncionario />}
                    />

                    <Route
                        path="comandas"
                        element={<ComandasFuncionario />}
                    />

                    <Route
                        path="pedidos"
                        element={<PedidosFuncionario />}
                    />

                    <Route
                        path="estoque"
                        element={<EstoqueFuncionario />}
                    />

                    <Route
                        path="consumo-interno"
                        element={<ConsumoInternoFuncionario />}
                    />

                    <Route
                        path="jornada"
                        element={<JornadaFuncionario />}
                    />

                    <Route
                        path="perfil"
                        element={<PerfilFuncionario />}
                    />

                    <Route
                        path="*"
                        element={<NaoEncontrado />}
                    />

                </Route>

            </Route>

            {/* PAINEL ADMINISTRATIVO */}

            <Route
                element={
                    <RotaProtegida perfis={["admin"]} />
                }
            >

                <Route
                    path="/admin"
                    element={<LayoutAdmin />}
                >

                    <Route
                        index
                        element={<DashboardAdmin />}
                    />

                    <Route
                        path="financeiro"
                        element={<FinanceiroAdmin />}
                    />

                    <Route
                        path="agendamentos"
                        element={<AgendamentosAdmin />}
                    />

                    <Route
                        path="clientes"
                        element={<ClientesAdmin />}
                    />

                    <Route
                        path="barbeiros"
                        element={<BarbeirosAdmin />}
                    />

                    <Route
                        path="funcionarios"
                        element={<FuncionariosAdmin />}
                    />

                    <Route
                        path="comandas"
                        element={<ComandasAdmin />}
                    />

                    <Route
                        path="estoque"
                        element={<EstoqueAdmin />}
                    />

                    <Route
                        path="consumo-interno"
                        element={<ConsumoInternoAdmin />}
                    />

                    <Route
                        path="jornadas"
                        element={<JornadasAdmin />}
                    />

                    <Route
                        path="relatorios"
                        element={<RelatoriosAdmin />}
                    />

                    <Route
                        path="mensagens"
                        element={<MensagensAdmin />}
                    />

                    <Route
                        path="configuracoes"
                        element={<ConfiguracoesAdmin />}
                    />

                    <Route
                        path="perfil"
                        element={<PerfilAdmin />}
                    />

                    <Route path="recepcao" element={<RecepcaoFuncionario />} />

                    <Route path="pedidos" element={<PedidosFuncionario />} />

                    <Route path="acessos" element={<GestaoAcessosAdmin />} />

                    <Route path="auditoria" element={<AuditoriaAdmin />} />

                    <Route path="alertas" element={<CentralAlertasAdmin />} />

                    <Route
                        path="*"
                        element={<NaoEncontrado />}
                    />

                </Route>

            </Route>

        </Routes>
        </Suspense>

    );

}

export default App;
