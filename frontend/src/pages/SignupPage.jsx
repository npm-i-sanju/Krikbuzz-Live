import { useCallback } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signup } from '../api/authApi.js';
import useAsync from '../hooks/useAsync.js';
import { setCredentials } from '../store/authSlice.js';
import Button from '../components/ui/Button.jsx';

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const signedIn = useSelector((state) => Boolean(state.auth.token));
  const operation = useCallback(
    (details) => signup(details),
    [],
  );
  const { execute, loading, error } = useAsync(operation);

  if (signedIn) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const result = await execute({
        name: formData.get('name'),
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
        <span className="eyebrow">Find your people in the stands</span>
        <h1>Join the match.</h1>
        <p className="auth-card__intro">Create your free account and make every over count.</p>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="signup-name">Your name</label>
          <input id="signup-name" name="name" type="text" autoComplete="name" maxLength={60} required />
          <label htmlFor="signup-email">Email address</label>
          <input id="signup-email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="signup-password">Password</label>
          <input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <p className="field-hint">Use at least 8 characters.</p>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <Button type="submit" loading={loading} className="button--full">
            Create account
          </Button>
        </form>
        <p className="auth-card__switch">
          Already have an account? <Link className="text-link" to="/login">Sign in</Link>
        </p>
      </div>
      <div className="auth-aside auth-aside--signup">
        <span className="auth-aside__orb auth-aside__orb--one" />
        <span className="auth-aside__orb auth-aside__orb--two" />
        <span className="eyebrow">More than just a score</span>
        <p>Make a call.<br /><em>Back your instinct.</em></p>
        <span className="auth-aside__caption">Predict the over, earn points, and talk cricket live.</span>
      </div>
    </section>
  );
}