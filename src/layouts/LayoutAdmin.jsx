
import { useState, useEffect } from "react";

import {
    Outlet,
    useLocation
} from "react-router-dom";

import { ShieldCheck } from "lucide-react";

import SidebarAdmin from "../components/SidebarAdmin";
import HeaderAdmin from "../components/HeaderAdmin";

function LayoutAdmin() {

    const [menuAberto, setMenuAberto] = useState(false);

    const location = useLocation();

    function abrirMenu() {

        setMenuAberto((anterior) => !anterior);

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

        function fecharComEscape(evento) {

            if (evento.key === "Escape") {

                setMenuAberto(false);

            }

        }

        document.addEventListener(
            "keydown",
            fecharComEscape
        );

        return () => {

            document.removeEventListener(
                "keydown",
                fecharComEscape
            );

        };

    }, []);

    return (

        <div className="layout-admin">

            <SidebarAdmin
                menuAberto={menuAberto}
                fecharMenu={fecharMenu}
            />

            {menuAberto && (

                <button
                    type="button"
                    className="overlay-admin"
                    aria-label="Fechar menu administrativo"
                    onClick={fecharMenu}
                />

            )}

            <div className="admin-area-principal">

                <HeaderAdmin
                    abrirMenu={abrirMenu}
                    menuAberto={menuAberto}
                />

                <main
                    id="conteudo-admin"
                    className="admin-conteudo"
                >

                    <Outlet />

                </main>

                <footer className="admin-rodape">

                    <div className="admin-rodape-marca">

                        <strong>YM Barber Concept</strong>

                        <span>

                            © {new Date().getFullYear()}
                            {" · "}
                            Todos os direitos reservados.

                        </span>

                    </div>

                    <div className="admin-rodape-seguranca">

                        <ShieldCheck size={17} />

                        <span>
                            Ambiente acadêmico demonstrativo
                        </span>

                    </div>

                    <span>
                        Projeto Integrador · SENAI
                    </span>

                </footer>

            </div>

        </div>

    );

}

export default LayoutAdmin;
