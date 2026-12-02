import { createContext, useCallback, useReducer } from 'react';
import api from '../services/api.js';
import { clearAuthToken, setAuthToken } from '../services/authTokenStore.js';
import { extractErrorMessage } from '../utils/formatters.js';

export const AuthContext = createContext(null);

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

/**
 * Unit 2 Demonstration: useReducer combined with useContext (instead of Redux)
 * Handles explicit authentication actions: AUTH_START, LOGIN_SUCCESS, LOGIN_FAILURE, LOGOUT, CLEAR_ERROR.
 */
function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        loading: true,
        error: null,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...initialState,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const login = useCallback(async ({ email, password }) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      setAuthToken(token);
      dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user } });
      return user;
    } catch (error) {
      const message = extractErrorMessage(error, 'Invalid email or password.');
      clearAuthToken();
      dispatch({ type: 'LOGIN_FAILURE', payload: message });
      throw new Error(message);
    }
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const { token, user } = response.data;
      setAuthToken(token);
      dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user } });
      return user;
    } catch (error) {
      const message = extractErrorMessage(error, 'Registration failed.');
      clearAuthToken();
      dispatch({ type: 'LOGIN_FAILURE', payload: message });
      throw new Error(message);
    }
  }, []);

  const setupInitialStaff = useCallback(async ({ name, email, password }) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const response = await api.post('/auth/setup-staff', { name, email, password });
      const { token, user } = response.data;
      setAuthToken(token);
      dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user } });
      return user;
    } catch (error) {
      const message = extractErrorMessage(error, 'Staff setup failed.');
      clearAuthToken();
      dispatch({ type: 'LOGIN_FAILURE', payload: message });
      throw new Error(message);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.data?.user && state.token) {
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { token: state.token, user: response.data.user },
        });
      }
    } catch {
      clearAuthToken();
      dispatch({ type: 'LOGOUT' });
    }
  }, [state.token]);

  const logout = useCallback(() => {
    clearAuthToken();
    dispatch({ type: 'LOGOUT' });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = {
    user: state.user,
    token: state.token,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,
    login,
    register,
    setupInitialStaff,
    refreshProfile,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
