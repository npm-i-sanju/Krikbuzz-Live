import EmptyState from '../ui/EmptyState.jsx';

export default function Leaderboard({ entries }) {
  return (
    <section className="panel leaderboard-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Fans in form</span>
          <h2>Leaderboard</h2>
        </div>
        <span className="muted-label">Top 20</span>
      </div>
      {entries.length === 0 ? (
        <EmptyState
          title="No points on the board"
          description="Make a prediction to get this contest started."
        />
      ) : (
        <ol className="leaderboard">
          {entries.map((entry, index) => (
            <li className="leaderboard__row" key={entry.userId ?? `${entry.name}-${index}`}>
              <span className={`leaderboard__rank ${index < 3 ? `leaderboard__rank--${index + 1}` : ''}`}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="leaderboard__avatar" aria-hidden="true">
                {(entry.name || '?').charAt(0).toUpperCase()}
              </span>
              <span className="leaderboard__name">{entry.name}</span>
              <strong className="leaderboard__points">{entry.points}<small> pts</small></strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}