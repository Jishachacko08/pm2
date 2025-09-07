import React, { useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppProvider } from './contexts/AppContext';
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Properties from './components/Properties';
import Tenants from './components/Tenants';
import UserManagement from './components/UserManagement';
import Collections from './components/Collections';
import Taxes from './components/Taxes';
import Agreements from './components/Agreements';
import Reports from './components/Reports';
import Reminders from './components/Reminders';
import Permissions from './components/Permissions';
import Settings from './components/Settings';
import LandingPage from './components/LandingPage';
import Register from './components/Register';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [showLanding, setShowLanding] = useState(!user);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isResetPassword = searchParams.get('token') && searchParams.get('email');

  if (isLoading && user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  // if (!user && showLanding) {
  //     return <LandingPage onGetStarted={() => setShowLanding(false)} />;
  //   }
  // if (!user) {
  //   return <Login />;
  // }
  // if (location.pathname === '/pm_react_laravel/register') {
  //   return <Register />;
  // }
  
  // if (isResetPassword || (!user && !showLanding)) {
  //   return <Login />;
  // }

  // if (!user) {
  //   return <LandingPage onGetStarted={() => setShowLanding(false)} />;
  // }
  if (!user) {
    if (location.pathname === '/pm_react_laravel/register') {
      return <Register />;
    }
    if (location.pathname === '/pm_react_laravel/login' || isResetPassword) {
      return <Login />;
    }
    return <LandingPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'properties':
        return <Properties />;
      case 'tenants':
        return <Tenants />;
      case 'users':
        return user.permissions?.menu?.users_view ? <UserManagement /> : <Dashboard />;
      case 'collections':
        return <Collections />;
      case 'taxes':
        return <Taxes />;
      case 'agreements':
        return <Agreements />;
      case 'reports':
        return <Reports />;
      case 'reminders':
        return <Reminders />;
      case 'permissions':
        return user.permissions?.menu?.permissions_view ? <Permissions /> : <Dashboard />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <AppContent />
          {/* <ToastContainer position="top-right" autoClose={3000} /> */}
        </BrowserRouter>
         <ToastContainer position="top-right" autoClose={3000} />
      </AppProvider>
    </AuthProvider>
  );
}

export default App;

















































// import React, { useState } from 'react';
// import { AuthProvider, useAuth } from './contexts/AuthContext';
// import { AppProvider } from './contexts/AppContext';
// import Layout from './components/Layout';
// import Login from './components/Login';
// import Dashboard from './components/Dashboard';
// import Properties from './components/Properties';
// import Tenants from './components/Tenants';
// import UserManagement from './components/UserManagement';
// import Collections from './components/Collections';
// import Taxes from './components/Taxes';
// import Agreements from './components/Agreements';
// import Reports from './components/Reports';
// import Reminders from './components/Reminders';
// import Permissions from './components/Permissions';
// import Settings from './components/Settings';
// import { ToastContainer } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';



// const AppContent: React.FC = () => {
//   const { user, isLoading } = useAuth();
//   const [currentPage, setCurrentPage] = useState('dashboard');

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">

//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-gray-600">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!user) {
//     return <Login />;
//   }

//   const renderPage = () => {
//     switch (currentPage) {
//       case 'dashboard':
//         return <Dashboard />;
//       case 'properties':
//         return <Properties />;
//       case 'tenants':
//         return <Tenants />;
//       case 'users':
//         return user.role === 'admin' ? <UserManagement /> : <Dashboard />;
//       case 'collections':
//         return <Collections />;
//       case 'taxes':
//         return <Taxes />;
//       case 'agreements':
//         return <Agreements />;
//       case 'reports':
//         return <Reports />;
//       case 'reminders':
//         return <Reminders />;
//       case 'permissions':
//         return user.role === 'admin' ? <Permissions /> : <Dashboard />;
//       case 'settings':
//         return <Settings />;
//       default:
//         return <Dashboard />;
//     }
//   };

//   return (
//     <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
//       {renderPage()}
//     </Layout>
//   );
// };

// function App() {
//   return (
//     <AuthProvider>
//       <AppProvider>
//         <AppContent />
//          <ToastContainer position="top-right" autoClose={3000} />
//       </AppProvider>
//     </AuthProvider>
//   );
// }

// export default App;