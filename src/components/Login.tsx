// export default Login;
import React, { useState, useEffect } from 'react';
import { Building, Lock, Mail, Eye, EyeOff, X, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [loginError, setLoginError] = useState('');
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [toasts, setToasts] = useState([]);

  // Check for token and email in URL query parameters (for reset password)
  const addToast = (message, type = "default") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const token = searchParams.get('token');
    const emailParam = searchParams.get('email');

    if (token && emailParam) {
      setResetToken(token);
      setResetEmail(emailParam);
      setShowResetPassword(true);
    } else {
      setShowResetPassword(false);
      setResetToken('');
      setResetEmail('');
    }
  }, [location.search]);

  useEffect(() => {
    if (loginError) {
      setLoginError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, password]);


  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setIsLoading(true);
  //   setLoginError(""); // clear old error

  //   try {
  //     await login(email, password);
  //     toast.success("Login successful!");
  //   } catch (error: any) {
  //     console.error("Login failed:", error);

  //     // Defensive extraction of error message
  //     const errMessage =
  //       error.response?.data?.message ||
  //       error.response?.data?.error ||
  //       error.message ||
  //       "Something went wrong. Please try again.";

  //     // Always show inline error
  //     setLoginError(errMessage);


  //     // toast.error(errMessage, { toastId: "loginError" });
  //     addToast(errMessage, "error");

  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    setLoginError("Please enter a valid email address");
    addToast("Please enter a valid email address", "error");
    return; // stop form submission
  }

  setIsLoading(true);
  setLoginError(""); // clear old error

  try {
    await login(email, password);
    toast.success("Login successful!");
  } catch (error: any) {
    console.error("Login failed:", error);

    const errMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Something went wrong. Please try again.";

    setLoginError(errMessage);
    addToast(errMessage, "error");
  } finally {
    setIsLoading(false);
  }
};


  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    setResetMessage('');

    try {
      const response = await fetch(
        'https://wiinnova.com/pm_react_laravel/backend/public/api/password/email',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: resetEmail }),
        }
      );

      const data = await response.json();
      setResetMessage(data.message);
      if (response.ok) {
        setResetEmail('');
      }
    } catch {
      setResetMessage('Failed to send reset link. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    setResetMessage('');

    if (newPassword !== confirmPassword) {
      setResetMessage('Passwords do not match.');
      setResetLoading(false);
      return;
    }

    try {
      const response = await fetch(
        'https://wiinnova.com/pm_react_laravel/backend/public/api/password/reset',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: resetEmail,
            token: resetToken,
            password: newPassword,
            password_confirmation: confirmPassword,
          }),
        }
      );

      const data = await response.json();
      setResetMessage(data.message);
      if (response.ok) {
        toast.success('Password reset successfully!');
        setShowResetPassword(false);
        setNewPassword('');
        setConfirmPassword('');
        setResetEmail('');
        setResetToken('');
        navigate('/pm_react_laravel/login', { replace: true });
      }
    } catch {
      setResetMessage('Failed to reset password. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`relative px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white flex items-center justify-between min-w-[250px] max-w-[320px]
                    ${toast.type === "success"
                ? "bg-green-600"
                : toast.type === "error"
                  ? "bg-red-600"
                  : "bg-gray-700"
              }
                    animate-slideIn
                  `}
          >
            <span>{toast.message}</span>
            <button
              onClick={() =>
                setToasts((prev) => prev.filter((t) => t.id !== toast.id))
              }
              className="ml-3 text-white/80 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-blue-600 rounded-full p-3">
                <Building className="h-8 w-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900">RentManager</h2>
            <p className="mt-2 text-gray-600">
              {showResetPassword
                ? 'Reset your password'
                : 'Sign in to your account'}
            </p>
          </div>

          {/* Reset Password Modal */}
          {showResetPassword ? (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Reset Password</h3>
                  <button
                    onClick={() => {
                      setShowResetPassword(false);
                      setResetEmail('');
                      setResetToken('');
                      navigate('/pm_react_laravel/login', { replace: true });
                    }}
                  >
                    <X className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
                <form onSubmit={handleResetPassword} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg"
                        placeholder="Enter new password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg"
                        placeholder="Confirm new password"
                        required
                      />
                    </div>
                  </div>

                  {resetMessage && (
                    <p
                      className={`text-sm ${resetMessage.includes('Failed')
                          ? 'text-red-600'
                          : 'text-green-600'
                        }`}
                    >
                      {resetMessage}
                    </p>
                  )}

                  <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowResetPassword(false);
                        setResetEmail('');
                        setResetToken('');
                        navigate('/pm_react_laravel/login', { replace: true });
                      }}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                    {/* <button
                      type="submit"
                      disabled={resetLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {resetLoading ? 'Resetting...' : 'Reset Password'}
                    </button> */}
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
                    >
                      {resetLoading ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin mr-2" />
                          Resetting...
                        </>
                      ) : (
                        'Reset Password'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            // Login Form
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Inline Login Error */}
              {/* {loginError && (
                <p className="text-sm text-red-600">{loginError}</p>
              )} */}

              {/* <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button> */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" /> {/* Progress bar (spinning loader) for Sign In button */}
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => navigate('/pm_react_laravel/register')}
                  className="w-full mt-4 text-sm font-medium text-blue-600 border border-blue-600 py-3 px-4 rounded-lg hover:bg-blue-50"
                >
                  New User? Sign up.
                </button>
              </div>
            </form>
          )}

          {/* Forgot Password Modal */}
          {showForgotPassword && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Reset Password</h3>
                  <button onClick={() => setShowForgotPassword(false)}>
                    <X className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                  {resetMessage && (
                    <p
                      className={`text-sm ${resetMessage.includes('Failed')
                          ? 'text-red-600'
                          : 'text-green-600'
                        }`}
                    >
                      {resetMessage}
                    </p>
                  )}
                  {/* <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {resetLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                  </div> */}
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    {resetLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        Sending...
                      </>
                    ) : (
                      'Send Reset Link'
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              Property rental management made simple
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
