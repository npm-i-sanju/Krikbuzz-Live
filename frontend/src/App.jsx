import { useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from './api/authApi.js';
import { errorText } from './api/client.js';
import { clearCredentials } from './store/authSlice.js';
import MatchPage from './pages/MatchPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import Button from './components/ui/Button.jsx';

function Header() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError('');
    try {
      await logout();
      dispatch(clearCredentials());
      navigate('/');
    } catch (error) {
      setLogoutError(errorText(error));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" to="/" aria-label="Krikbuzz Live home">
          <span className="brand__mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>KRIKBUZZ <small>LIVE</small></span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link className="site-nav__item site-nav__item--active" to="/">
            Live scores
          </Link>
          <a className="site-nav__item" href="/#match-feed">Commentary</a>
          <a className="site-nav__item" href="/#fan-chat">Fan zone</a>
          {user ? (
            <div className="account-menu">
              <span className="account-menu__name">{user.name}</span>
              <Button variant="quiet" loading={loggingOut} onClick={handleLogout}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="account-menu">
              <Link className="site-nav__login" to="/login">Log in</Link>
              <Link className="button button--small" to="/signup">Sign up</Link>
            </div>
          )}
        </nav>
      </div>
      {logoutError && <p className="header-error" role="alert">{logoutError}</p>}
    </header>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<MatchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span>Ball by ball. Together.</span>
        <span>© {new Date().getFullYear()} Krikbuzz Live</span>
      </footer>
    </div>
  );
}
