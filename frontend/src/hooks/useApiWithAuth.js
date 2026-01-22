import {useCallback, useContext} from 'react';
import {AuthContext} from '../context/AuthContext';
import axios from 'axios';

export const useApiWithAuth = () => {
    const { token, logout } = useContext(AuthContext);

    const apiCall = useCallback(async (config, retries = 1) => {
        try {
            return await axios(config);
        } catch (error) {

            if (error.response?.status === 403 && retries > 0) {
                console.warn('API call failed with 403, retrying...', { retries });

                await new Promise(resolve => setTimeout(resolve, 100));
                return apiCall(config, retries - 1);
            }

            if (error.response?.status === 403) {
                console.error('API call failed with 403 after retries, logging out user');
                logout();
            }
            
            throw error;
        }
    }, [token, logout]);

    return { apiCall };
};
