import { formatChase, formatOvers } from '../../utils/format.js';

export default function Scoreboard({ match, score }) {
  if (!score) {
    return (
      <section className="scoreboard scoreboard--waiting" aria-label="Live score">
        <div>
          <span className="eyebrow">Match centre</span>
          <h1>{match?.title ?? 'Live cricket'}</h1>
          <p>Waiting for the first delivery…</p>
        </div>
        <div className="scoreboard__placeholder">— <span>/</span> —</div>
      </section>
    );
  }

  const innings = score.target ? '2nd innings' : '1st innings';
  return (
    <section className="scoreboard" aria-label="Live score">
      <div className="scoreboard__topline">
        <div>
          <span className="eyebrow">Match {match?.id ?? 'demo'} · {innings}</span>
          <h1>{match?.title ?? 'Live cricket'}</h1>
        </div>
        <span className="scoreboard__format">T20 · LIVE</span>
      </div>
      <div className="scoreboard__main">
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
      <div className="scoreboard__teams" aria-label="Teams">
        <span><i className="team-dot team-dot--home" /> Mumbai Monsoon</span>
        <span className="scoreboard__versus">v</span>
        <span><i className="team-dot team-dot--away" /> Delhi Dynamos</span>
      </div>
    </section>
  );
}