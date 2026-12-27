import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="not-found">
      <span className="not-found__number">404</span>
      <span className="eyebrow">Wrong end of the pitch</span>
      <h1>This page is off the mark.</h1>
      <p>Looks like that page has gone for a walk. Let&apos;s get you back to the match.</p>
      <Link className="button button--primary" to="/">Back to live centre</Link>
    </section>
  );
}