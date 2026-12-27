import Button from './Button.jsx';

export default function ErrorState({ message, onRetry, loading = false }) {
  return (
    <div className="error-state" role="alert">
      <span className="error-state__icon" aria-hidden="true">!</span>
      <div className="error-state__copy">
        <strong>We couldn&apos;t load this.</strong>
        <p>{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" loading={loading} onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}