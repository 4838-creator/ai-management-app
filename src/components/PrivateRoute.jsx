import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function PrivateRoute({ children }) {
    const { currentUser } = useAuth();

    // Note: logic can be improved to handle 'loading' state better to prevent redirects while checking session
    // But for now, since AuthContext manages loading, we might need to expose it.
    // Updated AuthContext to render children only after !loading, so currentUser is stable here.

    return currentUser ? children : <Navigate to="/login" />;
}
