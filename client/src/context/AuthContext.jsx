import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { api } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const data = await api.get("/api/auth/me");
            setUser(data.user);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    const login = useCallback(async (email, password) => {
        const data = await api.post("/api/auth/login", { email, password });
        setUser(data.user);
        return data.user;
    }, []);

    const signup = useCallback(async (name, email, password) => {
        const data = await api.post("/api/auth/signup", {
            name,
            email,
            password,
        });
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(async () => {
        await api.post("/api/auth/logout");
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, setUser, loading, login, signup, logout, refreshUser }),
        [user, loading, login, signup, logout, refreshUser],
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth Must Be Used Inside AuthProvider");
    return ctx;
}