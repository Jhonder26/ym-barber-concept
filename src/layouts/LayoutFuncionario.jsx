
import { useState, useEffect } from "react";

import {
    Outlet,
    useLocation
} from "react-router-dom";

import SidebarFuncionario from "../components/SidebarFuncionario";
import HeaderFuncionario from "../components/HeaderFuncionario";

function LayoutFuncionario() {

    const [menuAberto, setMenuAberto] = useState(false);

    const location = useLocation();

    function abrirMenu() {

        setMenuAberto(true);

    }

    function fecharMenu() {

        setMenuAberto(false);

    }

    useEffect(() => {

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

    }, [location.pathname]);

    useEffect(() => {

        function tratarTeclado(evento) {

            if (evento.key === "Escape") {

                setMenuAberto(false);

            }

        }

        window.addEventListener(
            "keydown",
            tratarTeclado
        );

        return () => {

            window.removeEventListener(
                "keydown",
                tratarTeclado
            );

        };

    }, []);

    return (
        <div className="layout-funcionario">

            <SidebarFuncionario
                menuAberto={menuAberto}
                fecharMenu={fecharMenu}
            />

            {menuAberto && (

                <button
                    type="button"
                    className="overlay-funcionario"
                    aria-label="Fechar menu operacional"
                    onClick={fecharMenu}
                />

            )}

            <div className="funcionario-area-principal">

                <HeaderFuncionario
                    abrirMenu={abrirMenu}
                    menuAberto={menuAberto}
                />

                <main className="funcionario-conteudo">

                    <Outlet />

                </main>

                <footer className="funcionario-rodape">

                    <span>

                        © {new Date().getFullYear()}
                        {" "}
                        YM Barber Concept

                    </span>

                    <span>

                        Sistema de gestão operacional
                        {" · "}
                        Projeto acadêmico SENAI

                    </span>

                </footer>

            </div>

        </div>
    );
}

export default LayoutFuncionario;
