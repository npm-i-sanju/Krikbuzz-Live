import EmptyState from '../ui/EmptyState.jsx';

function deliveryResult(ball) {
  if (ball.wicket) return 'Wicket';
  if (ball.outcome === 'wide') return 'Wide';
  if (ball.outcome === 'noball') return 'No ball';
  if (ball.batRuns === 0) return 'Dot ball';
  return `${ball.batRuns} run${ball.batRuns === 1 ? '' : 's'}`;
}

export default function BallFeed({ balls }) {
  return (
    <section className="panel feed-panel" id="match-feed">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Every delivery</span>
          <h2>Ball-by-ball</h2>
        </div>
        <span className="muted-label">{balls.length ? `${balls.length} updates` : 'Live feed'}</span>
      </div>
      {balls.length === 0 ? (
        <EmptyState
          title="The feed is warming up"
          description="New deliveries will appear here as they happen."
        />
      ) : (
        <ol className="ball-feed">
          {[...balls].reverse().map((ball) => (
            <li className="ball-feed__item" key={ball.seq}>
              <span className={`ball-feed__result ${ball.wicket ? 'is-wicket' : ''}`}>
                {ball.wicket ? 'W' : ball.outcome === 'wide' ? 'Wd' : ball.outcome === 'noball' ? 'Nb' : ball.batRuns}
              </span>
              <div className="ball-feed__body">
                <div className="ball-feed__line">
                  <strong>{ball.bowler}</strong> to <strong>{ball.batter}</strong>
                  <span className="ball-feed__over">Inn {ball.innings} · Over {ball.over}</span>
                </div>
                <p>{ball.commentary || deliveryResult(ball)}</p>
              </div>
              <span className="ball-feed__runs">{ball.runs ? `+${ball.runs}` : '·'}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}