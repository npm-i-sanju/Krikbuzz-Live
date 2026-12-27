import { formatChase, formatOvers } from '../../utils/format.js';

function initials(team) {
  return team
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export default function Scoreboard({ match, score }) {
  const teams = (match?.title ?? 'Mumbai Monsoon v Delhi Dynamos').split(/\s+v\s+/i);
  const homeTeam = teams[0];
  const awayTeam = teams[1] ?? 'Away';

  if (!score) {
    return (
      <section className="scoreboard scoreboard--waiting" id="live-match" aria-label="Live score">
        <div>
          <span className="scoreboard__live-label"><span className="live-dot" /> Match centre</span>
          <h1>{match?.title ?? 'Live cricket'}</h1>
          <p>Waiting for the first delivery…</p>
        </div>
        <div className="scoreboard__placeholder">— <span>/</span> —</div>
      </section>
    );
  }

  const innings = score.target ? '2nd innings' : '1st innings';
  return (
    <section className="scoreboard" id="live-match" aria-label="Live score">
      <div className="scoreboard__topline">
        <div>
          <span className="scoreboard__live-label"><span className="live-dot" /> LIVE · {innings}</span>
          <h1>{match?.title ?? 'Live cricket'}</h1>
          <p className="scoreboard__series">Krikbuzz T20 · Match {match?.id ?? 'demo'}</p>
        </div>
        <span className="scoreboard__format">T20</span>
      </div>
      <div className="scoreboard__main">
        <div className="scoreboard__teams" aria-label="Teams">
          <div className="scoreboard__team">
            <span className="team-badge team-badge--home">{initials(homeTeam)}</span>
            <strong>{homeTeam}</strong>
          </div>
          <div className="scoreboard__team">
            <span className="team-badge team-badge--away">{initials(awayTeam)}</span>
            <strong>{awayTeam}</strong>
          </div>
        </div>
        <div className="scoreboard__score">
          <span className="scoreboard__runs">{score.runs}<span>/{score.wickets}</span></span>
          <span className="scoreboard__overs">{formatOvers(score.overs)} overs</span>
        </div>
        <div className="scoreboard__stats">
          <div>
            <span>Run rate</span>
            <strong>{Number(score.runRate ?? 0).toFixed(2)}</strong>
          </div>
          {score.target ? (
            <div>
              <span>Target</span>
              <strong>{score.target}</strong>
              <small>{formatChase(score.target, score.runs, score.overs)}</small>
            </div>
          ) : (
            <div>
              <span>Innings</span>
              <strong>1st</strong>
              <small>Target set after 20 overs</small>
            </div>
          )}
        </div>
      </div>
      <div className="scoreboard__footer">
        <span><span className="live-dot" /> Live ball-by-ball updates</span>
        <span>Over {score.overs?.split('.')[0] ?? '0'} · {score.runRate ?? 0} runs/over</span>
      </div>
    </section>
  );
}