function ballText(ball) {
  if (ball.wicket) return 'W';
  if (ball.outcome === 'wide') return 'Wd';
  if (ball.outcome === 'noball') return 'Nb';
  return String(ball.batRuns);
}

function ballClass(ball) {
  if (ball.wicket) return 'wicket';
  if (ball.batRuns === 4) return 'four';
  if (ball.batRuns === 6) return 'six';
  if (!ball.legal) return 'extra';
  return '';
}

export default function OverStrip({ balls }) {
  const currentOver = balls[0];
  return (
    <section className="panel over-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">The current over</span>
          <h2>Over {currentOver?.over ?? '—'}</h2>
        </div>
        <span className="muted-label">{balls.length ? `${balls.length} deliveries` : 'No balls yet'}</span>
      </div>
      {balls.length ? (
        <ol className="over-strip" aria-label="Ball-by-ball results in the current over">
          {balls.map((ball) => (
            <li
              className={`over-strip__ball ${ballClass(ball)}`}
              key={ball.seq}
              title={`${ball.bowler} to ${ball.batter}: ${ball.commentary ?? ball.outcome}`}
            >
              {ballText(ball)}
            </li>
          ))}
        </ol>
      ) : (
        <p className="panel-hint">The first over is about to begin.</p>
      )}
      {currentOver && (
        <p className="over-panel__summary">
          <strong>{currentOver.bowler}</strong> to <strong>{currentOver.batter}</strong>
          <span> · {balls.reduce((total, ball) => total + ball.runs, 0)} runs this over</span>
        </p>
      )}
    </section>
  );
}