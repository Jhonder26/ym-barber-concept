import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { AuditoriaProvider } from "./contexts/AuditoriaContext";
import { AgendamentoProvider } from "./contexts/AgendamentoContext";
import { ComandaProvider } from "./contexts/ComandaContext";
import { FinanceiroProvider } from "./contexts/FinanceiroContext";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <AuditoriaProvider>
                    <AgendamentoProvider>
                        <ComandaProvider>
                            <FinanceiroProvider>
                                <App />
                            </FinanceiroProvider>
                        </ComandaProvider>
                    </AgendamentoProvider>
                </AuditoriaProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);
