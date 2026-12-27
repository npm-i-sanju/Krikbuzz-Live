import { useCallback } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../api/authApi.js';
import useAsync from '../hooks/useAsync.js';
import { setCredentials } from '../store/authSlice.js';
import Button from '../components/ui/Button.jsx';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const signedIn = useSelector((state) => Boolean(state.auth.token));
  const operation = useCallback(
    (details) => login(details),
    [],
  );
  const { execute, loading, error } = useAsync(operation);

  if (signedIn) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const result = await execute({
        email: formData.get('email'),
        password: formData.get('password'),
      });
      dispatch(setCredentials({ token: result.token, user: result.user }));
      navigate('/');
    } catch {
      // The request error is displayed by the shared async-state hook.
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <span className="eyebrow">Good to have you back</span>
        <h1>Welcome back.</h1>
        <p className="auth-card__intro">Sign in to make your picks and join the conversation.</p>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" required />
          {error && <p className="inline-error" role="alert">{error}</p>}
          <Button type="submit" loading={loading} className="button--full">
            Sign in
          </Button>
        </form>
        <p className="auth-card__switch">
          New to Krikbuzz? <Link className="text-link" to="/signup">Create an account</Link>
        </p>
      </div>
      <div className="auth-aside">
        <span className="auth-aside__orb auth-aside__orb--one" />
        <span className="auth-aside__orb auth-aside__orb--two" />
        <span className="eyebrow">The game never stands still</span>
        <p>Every ball.<br /><em>One shared moment.</em></p>
        <span className="auth-aside__caption">Scores, predictions, and the fans who make it matter.</span>
      </div>
    </section>
  );
}