const labels = {
  live: 'Live',
  connecting: 'Connecting',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
};

export default function ConnectionBadge({ status }) {
  return (
    <span className={`connection-badge connection-badge--${status}`}>
      <span className="connection-badge__dot" aria-hidden="true" />
      {labels[status] ?? 'Reconnecting'}
    </span>
  );
}