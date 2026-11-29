
import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import SidebarBarbeiro from "../components/SidebarBarbeiro";
import HeaderBarbeiro from "../components/HeaderBarbeiro";

function LayoutBarbeiro() {

    const [menuAberto, setMenuAberto] = useState(false);

    const location = useLocation();

    function abrirMenu() {
        setMenuAberto(true);
    }

    function fecharMenu() {
        setMenuAberto(false);
    }

    useEffect(() => {

        window.scrollTo(0, 0);

    }, [location.pathname]);

    useEffect(() => {

        function tratarTecla(evento) {

            if (evento.key === "Escape") {
                setMenuAberto(false);
            }

        }

        window.addEventListener("keydown", tratarTecla);

        return () => {
            window.removeEventListener("keydown", tratarTecla);
        };

    }, []);

    return (
        <div className="layout-barbeiro">

            {menuAberto && (
                <button
                    type="button"
                    className="overlay-barbeiro"
                    onClick={fecharMenu}
                    aria-label="Fechar menu profissional"
                />
            )}

            <SidebarBarbeiro
                menuAberto={menuAberto}
                fecharMenu={fecharMenu}
            />

            <div className="barbeiro-area-principal">

                <HeaderBarbeiro
                    abrirMenu={abrirMenu}
                    menuAberto={menuAberto}
                />

                <main
                    className="barbeiro-conteudo"
                    id="conteudo-barbeiro"
                >
                    <Outlet />
                </main>

                <footer className="barbeiro-rodape">

                    <span>
                        © {new Date().getFullYear()} YM Barber Concept
                    </span>

                    <span>
                        Área profissional · Projeto acadêmico SENAI
                    </span>

                </footer>

            </div>

        </div>
    );
}

export default LayoutBarbeiro;
