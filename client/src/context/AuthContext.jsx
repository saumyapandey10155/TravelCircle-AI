import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import API from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const [token, setToken] = useState(
        () => localStorage.getItem("travelcircle_token")
    );

    useEffect(() => {
        const checkAuth = async () => {
            const savedToken = localStorage.getItem("travelcircle_token");

            if (!savedToken) {
                setToken(null);
                setLoading(false);
                return;
            }

            
            setToken(savedToken);

            try {
                const response = await API.get("/auth/me", {
                    headers: {
                        Authorization: `Bearer ${savedToken}`
                    }
                });

                setUser(response.data.user || response.data);
            } catch (error) {
                console.error("Authentication check failed:", error);

                localStorage.removeItem("travelcircle_token");

                // CHANGE 3: Clear token if authentication fails
                setToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    // Save token and user after login
    const login = async (newToken) => {
        localStorage.setItem("travelcircle_token", newToken);

        // CHANGE 4: Update token state after login
        setToken(newToken);

        const response = await API.get("/auth/me", {
            headers: {
                Authorization: `Bearer ${newToken}`
            }
        });

        setUser(response.data.user || response.data);
    };

    // Clear login information
    const logout = () => {
        localStorage.removeItem("travelcircle_token");

        // CHANGE 5: Clear token state after logout
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token, // CHANGE 6: Make token available to other components
                loading,
                login,
                logout,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to access authentication
export const useAuth = () => {
    return useContext(AuthContext);
};