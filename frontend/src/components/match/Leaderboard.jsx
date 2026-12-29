import EmptyState from '../ui/EmptyState.jsx';

export default function Leaderboard({ entries, player }) {
  const rows = entries.map((entry) => ({
    ...entry,
    isCurrentUser: entry.userId === player?.userId,
  }));
  if (player && !rows.some((entry) => entry.isCurrentUser)) {
    rows.push({ ...player, isCurrentUser: true });
  }

  return (
    <section className="panel leaderboard-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Fans in form</span>
          <h2>Leaderboard</h2>
        </div>
        <span className="muted-label">Top 4 + You</span>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          title="No points on the board"
          description="Make a prediction to get this contest started."
        />
      ) : (
        <ol className="leaderboard">
          {rows.map((entry) => (
            <li
              className={`leaderboard__row ${entry.isCurrentUser ? 'leaderboard__row--current' : ''}`}
              key={entry.userId}
            >
              <span className={`leaderboard__rank ${entry.rank <= 3 ? `leaderboard__rank--${entry.rank}` : ''}`}>
                {String(entry.rank).padStart(2, '0')}
              </span>
              <span className="leaderboard__avatar" aria-hidden="true">
                {(entry.name || '?').charAt(0).toUpperCase()}
              </span>
              <span className="leaderboard__name">{entry.name}</span>
              {entry.isCurrentUser && <span className="leaderboard__you">YOU</span>}
              <strong className="leaderboard__points">{entry.points}<small> pts</small></strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}