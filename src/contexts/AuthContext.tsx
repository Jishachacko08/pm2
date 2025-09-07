// AuthProvider.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatar?: string;
  user_type?: number;
  permissions?: { menu: { [key: string]: boolean }; action: { [key: string]: boolean } };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const api = axios.create({
    baseURL: 'https://wiinnova.com/pm_react_laravel/backend/public/api',
  });
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken); // ✅ IMPORTANT
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }

    setIsLoading(false);
  }, []);
  
  // const fetchUser = async (token: string) => {
  //   try {
  //     console.log('Fetching user with token:', token); // Debug
  //     const response = await axios.get('https://wiinnova.com/pm_react_laravel/backend/public/api/user', {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //     const userData = response.data;
  //     console.log('User data fetched:', userData); // Debug
  //     if (!userData.id) {
  //       throw new Error('Invalid user data: missing ID');
  //     }
  //     setUser({
  //       id: userData.id,
  //       name: userData.name,
  //       email: userData.email,
  //       role: userData.role || (userData.user_type === 1 ? 'admin' : userData.user_type === 2 ? 'property_manager' : 'user'),
  //       avatar: userData.avatar || 'user/default.jpeg',
  //       user_type: userData.user_type,
  //       permissions: userData.permissions || { menu: {}, action: {} },
  //     });
  //   } catch (error: any) {
  //     console.error('Failed to fetch user:', error.response?.data || error.message);
  //     throw error;
  //   }
  // };
    useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const response = await axios.get('https://wiinnova.com/pm_react_laravel/backend/public/api/user', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = response.data;
        console.log('User data from API:', userData);
        setUser({
          ...userData,
          role: userData.role || (userData.user_type === 1 ? 'admin' : userData.user_type === 2 ? 'property_manager' : 'user'),
          permissions: userData.permissions || { menu: {}, action: {} },
        });
      //  await fetchUser(token);
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  // useEffect(() => {
  //   const checkAuth = async () => {
  //     const token = localStorage.getItem('token');
  //     if (!token) {
  //       setIsLoading(false);
  //       return;
  //     }
  //     try {
  //       const response = await axios.get('https://wiinnova.com/pm_react_laravel/backend/public/api/user', {
  //         headers: { Authorization: `Bearer ${token}` },
  //       });
  //       const userData = response.data;
  //       console.log('User data from API:', userData);
  //       setUser({
  //         ...userData,
  //         role: userData.role || (userData.user_type === 1 ? 'admin' : userData.user_type === 2 ? 'property_manager' : 'user'),
  //         permissions: userData.permissions || { menu: {}, action: {} },
  //       });

  //     } catch (error) {
  //       console.error('Auth check failed:', error);
  //       localStorage.removeItem('token');
  //       setUser(null);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };
  //   checkAuth();
  // }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post('/login', { email, password });
      const { user, token } = res.data;
      localStorage.setItem('token', res.data.token);
      // const userData = res.data.user || res.data;
      // console.log('Login user data:', userData);

      // const transformedUser: User = {
      //   id: user.id.toString(),
      //   name: user.name,
      //   email: user.email,
      //   role: user.role || (user.user_type === 1 ? 'admin' : 'user'),
      //   avatar: user.avatar || undefined,
      // };

      // localStorage.setItem('user', JSON.stringify(transformedUser));
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);
      // setUser(transformedUser);
      const userResponse = await api.get('/user', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userData = userResponse.data;
      console.log('Login user data:', userData);
      setUser({
        ...userData,

        role: userData.role || (userData.user_type === 1 ? 'admin' : userData.user_type === 2 ? 'property_manager' : 'user'),
        permissions: userData.permissions || { menu: {}, action: {} },
      });
      setToken(token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setToken(token);
      // toast.success('Login successful!');
    } catch (err: any) {
      // toast.error(err.response?.data?.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };






  const logout = async () => {
    try {
      if (!token) throw new Error('Token not found');
      await api.post('/logout', null, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      localStorage.removeItem('user');
      localStorage.removeItem('token');
      setUser(null);
      setToken(null);
 
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Logout failed');
    }
  };
  
  // const refreshUser = async () => {
  //   const token = localStorage.getItem('token');
  //   if (!token) return;

  //   try {
  //     const res = await axios.get('http://127.0.0.1:8000/api/user', {
  //       headers: { Authorization: `Bearer ${token}` }
  //     });
  //     const userData = res.data;

  //     setUser({
  //       ...userData,
  //       role:
  //         userData.role ||
  //         (userData.user_type === 1
  //           ? 'admin'
  //           : userData.user_type === 2
  //             ? 'property_manager'
  //             : 'user'),
  //       permissions: userData.permissions || { menu: {}, action: {} },
  //     });
  //   } catch (error) {
  //     console.error('Failed to refresh user:', error);
  //   }
  // };
  const refreshUser = async () => {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    console.log('refreshUser called'); // Debug
    const res = await axios.get('https://wiinnova.com/pm_react_laravel/backend/public/api/user', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const userData = res.data;
    console.log('Refreshed user data:', userData); // Debug
    setUser({
      ...userData,
      role: userData.role || (userData.user_type === 1 ? 'admin' : userData.user_type === 2 ? 'property_manager' : 'user'),
      permissions: userData.permissions || { menu: {}, action: {} },
    });
  } catch (error) {
    console.error('Failed to refresh user:', error);
    // Ensure no toast here
    // toast.error('Failed to refresh user'); // Remove if present
  }
};

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, token, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};



















// import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: 'admin' | 'user';
//   avatar?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (email: string, password: string) => Promise<void>;
//   logout: () => void;
//   isLoading: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error('useAuth must be used within AuthProvider');
//   return context;
// };

// interface AuthProviderProps {
//   children: ReactNode;
// }

// export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   const api = axios.create({
//      baseURL: 'https://wiinnova.com/pm_react_laravel/backend/public/api',
//   });

//   useEffect(() => {
//     const storedUser = localStorage.getItem('user');
//     const storedToken = localStorage.getItem('token');

//     if (storedUser && storedToken) {
//       const parsedUser = JSON.parse(storedUser);
//       // Ensure role is a string ('admin' or 'user')
//       const transformedUser: User = {
//         ...parsedUser,
//         role: parsedUser.role || (parsedUser.user_type === 1 ? 'admin' : 'user'), // Fallback for older data
//       };
//       setUser(transformedUser);
//       api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
//       console.log('Loaded user from localStorage:', transformedUser); // Debugging
//     }

//     setIsLoading(false);
//   }, []);

//   const login = async (email: string, password: string) => {
//     setIsLoading(true);
//     try {
//       const res = await api.post('/login', { email, password });
//       const { user, token } = res.data;

//       // Ensure user object has the correct structure
//       const transformedUser: User = {
//         id: user.id.toString(),
//         name: user.name,
//         email: user.email,
//         role: user.role || (user.user_type === 1 ? 'admin' : 'user'), // Handle both role and user_type
//         avatar: user.avatar || undefined,
//       };

//       console.log('Login response user:', transformedUser); // Debugging

//       localStorage.setItem('user', JSON.stringify(transformedUser));
//       localStorage.setItem('token', token);
//       api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//       setUser(transformedUser);

//       toast.success('Login successful!');
//     } catch (err: any) {
//       console.error('Login error:', err.response?.data || err.message); // Debugging
//       toast.error(err.response?.data?.message || 'Login failed');
//       throw err;
//     } finally {
//       setIsLoading(false);
//     }
//   };

//  const logout = async () => {
//   try {
//     const token = localStorage.getItem('token');
//     if (!token) throw new Error('Token not found');

//     await api.post('/logout', null, {
//       headers: {
//         Authorization: `Bearer ${token}`, // 👈 required
//       },
//     });

//     localStorage.removeItem('user');
//     localStorage.removeItem('token');
//     delete api.defaults.headers.common['Authorization'];
//     setUser(null);
//     toast.info('Logged out successfully');
//   } catch (error: any) {
//     console.error('Logout error:', error);
//     toast.error(error.response?.data?.message || 'Logout failed');
//   }
// };


//   return (
//     <AuthContext.Provider value={{ user, login, logout, isLoading }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };










// import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: 'admin' | 'user';
//   avatar?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (email: string, password: string) => Promise<void>;
//   logout: () => void;
//   isLoading: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error('useAuth must be used within AuthProvider');
//   return context;
// };

// interface AuthProviderProps {
//   children: ReactNode;
// }

// export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   const api = axios.create({
//    baseURL: 'https://wiinnova.com/pm_react_laravel/backend/public/api',

//   });

//   useEffect(() => {
//     const storedUser = localStorage.getItem('user');
//     const storedToken = localStorage.getItem('token');

//     if (storedUser && storedToken) {
//       setUser(JSON.parse(storedUser));
//       api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
//     }

//     setIsLoading(false);
//   }, []);

//   const login = async (email: string, password: string) => {
//     setIsLoading(true);
//     try {
//       const res = await api.post('/login', { email, password });
//       const { user, token } = res.data;

//       localStorage.setItem('user', JSON.stringify(user));
//       localStorage.setItem('token', token);
//       api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//       setUser(user);

//       toast.success('Login successful!');
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Login failed');
//       throw err;
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const logout = async () => {
//   try {
//     await api.post('/logout'); // optional: this hits the backend
//   } catch (error) {
//     console.warn('Logout request failed, but continuing client logout.');
//   } finally {
//     localStorage.removeItem('user');
//     localStorage.removeItem('token');
//     setUser(null);
//     toast.info('Logged out successfully');
//   }
// };


//   return (
//     <AuthContext.Provider value={{ user, login, logout, isLoading }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };
