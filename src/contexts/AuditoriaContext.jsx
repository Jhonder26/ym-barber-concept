import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { CHAVE_AUDITORIA, carregarRegistros, registrarEventoAuditoria } from "../utils/auditoriaUtils";
export { categoriasAuditoria, registrarEventoAuditoria } from "../utils/auditoriaUtils";
const AuditoriaContext = createContext(null);

export function AuditoriaProvider({ children }) {
    const { usuario } = useAuth();
    const [registros, setRegistros] = useState(carregarRegistros);
    const [erroArmazenamento, setErroArmazenamento] = useState("");
    useEffect(() => {
        function atualizarRegistros() { setRegistros(carregarRegistros()); }
        function sincronizarArmazenamento(evento) {
            if (evento.key === CHAVE_AUDITORIA || evento.key === null) atualizarRegistros();
        }
        window.addEventListener("ym-auditoria-atualizada", atualizarRegistros);
        window.addEventListener("storage", sincronizarArmazenamento);
        atualizarRegistros();
        return () => {
            window.removeEventListener("ym-auditoria-atualizada", atualizarRegistros);
            window.removeEventListener("storage", sincronizarArmazenamento);
        };
    }, []);
    function registrarAcao(dados) {
        const resultado = registrarEventoAuditoria({ ...dados, usuario });
        setErroArmazenamento(resultado.sucesso ? "" : resultado.mensagem);
        return resultado;
    }
    function consultarRegistros(filtros = {}) {
        if (usuario?.perfil !== "admin") return [];
        const { categoria = "", perfil = "", resultado = "", inicio = "", fim = "", busca = "" } = filtros;
        const termo = busca.trim().toLowerCase();
        return registros.filter((registro) => {
            const data = new Date(registro.data);
            const dataLocal = [data.getFullYear(), String(data.getMonth() + 1).padStart(2, "0"), String(data.getDate()).padStart(2, "0")].join("-");
            const texto = [registro.usuarioNome, registro.usuarioCodigo, registro.acao, registro.descricao, registro.categoria, registro.referencia].join(" ").toLowerCase();
            return (!categoria || registro.categoria === categoria) &&
                (!perfil || registro.usuarioPerfil === perfil) &&
                (!resultado || registro.resultado === resultado) &&
                (!inicio || dataLocal >= inicio) && (!fim || dataLocal <= fim) &&
                (!termo || texto.includes(termo));
        });
    }
    function atualizarAuditoria() {
        if (usuario?.perfil === "admin") setRegistros(carregarRegistros());
    }
    const valor = { registros: usuario?.perfil === "admin" ? registros : [], erroArmazenamento, registrarAcao, consultarRegistros, atualizarAuditoria };
    return <AuditoriaContext.Provider value={valor}>{children}</AuditoriaContext.Provider>;
}
export function useAuditoria() {
    const contexto = useContext(AuditoriaContext);
    if (!contexto) throw new Error("useAuditoria deve ser utilizado dentro de AuditoriaProvider.");
    return contexto;
}
