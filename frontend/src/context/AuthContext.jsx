import React, { createContext, useState, useEffect, useRef } from "react";
import axios from "axios";
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token") || "");
    const [user, setUser] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const interceptorRef = useRef(null);

    const verifyToken = async (tokenToVerify = token) => {
        if (!tokenToVerify) return false;
        
        try {
            console.log("Verifying token...", tokenToVerify);
            const response = await axios.get("http://localhost:8080/auth/verify", {
                headers: { Authorization: `Bearer ${tokenToVerify}` }
            });
            console.log("Verify response:", response.data);
            
            if (response.data && (response.data.username || response.data.email)) {
                setUser(response.data);
                console.log("User set successfully:", response.data);
                return true;
            } else {
                console.error("Invalid user data format:", response.data);
                return false;
            }
        } catch (error) {
            console.error("Token verification failed:", error);
            return false;
        }
    };

    useEffect(() => {
        const initAuth = async () => {
            const savedToken = localStorage.getItem("token");
            if (savedToken) {
                setToken(savedToken);

                const isVerified = await verifyToken(savedToken);
                if (!isVerified) {
                    console.error("Token verification failed, clearing auth");
                    localStorage.removeItem("token");
                    setToken("");
                    setUser(null);
                }
            }
            setIsAuthReady(true);
        };
        initAuth();
    }, []);

    useEffect(() => {
        if (token) {
            localStorage.setItem("token", token);
        } else {
            localStorage.removeItem("token");
        }
    }, [token]);

    useEffect(() => {

        if (interceptorRef.current) {
            axios.interceptors.request.eject(interceptorRef.current);
        }

        interceptorRef.current = axios.interceptors.request.use((config) => {
            const currentToken = localStorage.getItem("token");
            if (currentToken) {
                config.headers.Authorization = `Bearer ${currentToken}`;
            }
            return config;
        });

        return () => {
            if (interceptorRef.current) {
                axios.interceptors.request.eject(interceptorRef.current);
            }
        };
    }, []); // Empty dependency array - setup once

    const login = (jwt, userInfo) => {
        console.log("Login called with:", { jwt: jwt ? "present" : "missing", userInfo });
        setToken(jwt);
        setUser(userInfo);
    };

    const logout = () => {
        setToken("");
        setUser(null);
    };

    const updateUser = (updatedUserInfo) => {
        setUser(updatedUserInfo);
    };

    return (
        <AuthContext.Provider value={{ token, user, login, logout, updateUser, isAuthReady, verifyToken, setToken }}>
            {children}
        </AuthContext.Provider>
    );
};