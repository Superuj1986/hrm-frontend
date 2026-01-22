import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import PermissionError from './PermissionError';

const PermissionProtectedRoute = ({ children, requiredPermission }) => {
    const { user, isAuthReady } = useContext(AuthContext);
    const navigate = useNavigate();

    // Still loading
    if (!isAuthReady) {
        return null;
    }

    // No user logged in
    if (!user) {
        return null;
    }

    // No permission required - show content
    if (!requiredPermission) {
        return children;
    }

    // Check if user has required permission
    const userPermissions = user.authorities || [];
    const hasPermission = userPermissions.includes(requiredPermission);

    if (!hasPermission) {
        return (
            <PermissionError 
                requiredPermission={requiredPermission}
                onGoBack={() => navigate('/')}
            />
        );
    }

    return children;
};

export default PermissionProtectedRoute;