import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // ── Baca sso_token dari URL SYNCHRONOUSLY sebelum state init ──
    // Ini memastikan token tersimpan di localStorage SEBELUM useEffect jalan
    (() => {
        try {
            const params = new URLSearchParams(window.location.search);
            const ssoToken = params.get('sso_token');
            if (ssoToken) {
                console.log('[SSO] Token ditemukan di URL, menyimpan ke localStorage...');
                localStorage.setItem('token', ssoToken);
                // Hapus token dari URL agar tidak terekspos
                window.history.replaceState({}, document.title, window.location.pathname);
            }
        } catch (_) {}
    })();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = authService.getUser();

        console.log('[SSO] Boot — token:', token ? 'ADA' : 'TIDAK ADA', '| storedUser:', storedUser ? 'ADA' : 'TIDAK ADA');

        if (!token) {
            console.log('[SSO] Tidak ada token → tampilkan halaman login');
            setLoading(false);
            return;
        }

        if (storedUser) {
            // Token + data user sudah ada → langsung set user
            console.log('[SSO] ✅ User dari localStorage:', storedUser.email);
            setUser(storedUser);
            setLoading(false);
            return;
        }

        // Token ada tapi data user belum ada (kasus pertama kali login via SSO)
        // → Fetch /auth/me untuk ambil profil user dari API Web-1
        console.log('[SSO] Fetch /auth/me dengan SSO token...');
        api.get('/auth/me')
            .then(res => {
                // Shape response API: { success, message, data: { user: {...} } }
                const userData = res?.data?.data?.user;
                console.log('[SSO] /auth/me raw response:', res?.data);
                console.log('[SSO] userData extracted:', userData);

                if (userData && userData.email) {
                    console.log('[SSO] ✅ SSO Login sukses sebagai:', userData.email);
                    localStorage.setItem('user', JSON.stringify(userData));
                    setUser(userData);
                } else {
                    console.warn('[SSO] ❌ Response tidak berisi user valid');
                    localStorage.removeItem('token');
                }
            })
            .catch(err => {
                console.error(
                    '[SSO] ❌ /auth/me gagal:',
                    err?.response?.status,
                    err?.response?.data?.message || err.message
                );
                localStorage.removeItem('token');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const login = async (email, password) => {
        const result = await authService.login(email, password);
        if (result.success) {
            setUser(result.data.user);
        }
        return result;
    };

    const register = async (name, email, password) => {
        const result = await authService.register(name, email, password);
        if (result.success) {
            setUser(result.data.user);
        }
        return result;
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const value = {
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        loading,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
