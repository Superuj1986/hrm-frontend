import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
const ProtectedRoute = ({ children }) => {
    const { token, isAuthReady } = useContext(AuthContext);

    if (!isAuthReady) {
        return null;
    }

    if (!token) {
        return null;
    }

    return children;
};

export default ProtectedRoute;
