import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginRequest } from '../api/authApi';
import { createUser } from '../api/userApi';
import { TOKEN_KEY } from '../api/axios';

const AuthContext = createContext(null);
const STORAGE_KEY = 'ams_current_user';

/*
  Login-ka hadda wuxuu la hadlaa backend-ka dhab ah: POST /api/auth/login
  (AuthController.cs). Backend-ku wuxuu hubiyaa password-ka isaga oo
  isticmaalaya BCrypt (PasswordHash-ka database-ka ma aha qoraal cad), oo
  wuxuu soo celiyaa JWT token — token-kaas ayaa lagu kaydiyaa localStorage,
  kadibna si otomaatig ah loogu daraa Authorization header-ka requests-ka
  soo socda (fiiri api/axios.js).

  ADMIN: Nidaamku wuxuu leeyahay hal Admin oo kaliya — email: group7@gmail.com.
  Backend-ku (AuthController + UserController) si adag ayuu u xakameeyaa in
  Role="Admin" uu had iyo jeer isku xirnaado email-kan oo kaliya, isaga oo
  aan DB-ga looga arkin liiska Users, xogtiisana aan laga badali karin.
*/

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [error, setError] = useState('');

  const login = async (email, password) => {
    setError('');
    try {
      const res = await loginRequest(email.trim(), password);
      const { token, userID, username, email: userEmail, role } = res.data;

      const userData = { userID, username, email: userEmail, role };
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
      navigate('/dashboard');
      return true;
    } catch (err) {
      if (err.response?.status === 403) {
        setError(err.response.data?.message || 'Your account has been suspended.');
      } else if (err.response?.status === 401) {
        setError('The email or password is incorrect. Please try again.');
      } else {
        setError(
          'Could not connect to the backend at https://localhost:7206. Make sure dotnet run is active and CORS is enabled.'
        );
      }
      return false;
    }
  };

  const register = async (username, email, password) => {
    setError('');
    const trimmedEmail = email.trim();

    if (trimmedEmail.toLowerCase() === 'group7@gmail.com') {
      setError('This email is reserved and cannot be used to register.');
      return false;
    }

    try {
      // InsertUser (backend) had iyo jeer wuxuu ku qoraa Role="User" oo
      // wuxuu password-ka BCrypt ku hash-gareeyaa — halkan qoraal cad ayaan
      // u dirnaa, backend-ku ha hash-geliyo.
      await createUser({ username, email: trimmedEmail, passwordHash: password, role: 'User' });

      // Marka la abuuro user-ka, isla markiiba wuu login gareysanayaa.
      return await login(trimmedEmail, password);
    } catch (err) {
      if (err.response?.status === 400 || err.response?.data) {
        setError('This email is already in use, or registration failed.');
      } else {
        setError('Registration failed. Please make sure the backend is running.');
      }
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    navigate('/login');
  };

  const isAdmin = user?.role === 'Admin';

  return (
    <AuthContext.Provider value={{ user, login, register, logout, error, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
