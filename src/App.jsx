import { useState } from 'react';
import LoginPage from './LoginPage';
import ProductsPage from './ProductsPage';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));

  function handleLogin() {
    setLoggedIn(true);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setLoggedIn(false);
  }

  return loggedIn
    ? <ProductsPage onLogout={handleLogout} />
    : <LoginPage onLogin={handleLogin} />;
}
