import { useLayoutEffect, useRef, useState } from 'react';
import EmptyState from '../ui/EmptyState.jsx';

function deliveryResult(ball) {
  if (ball.wicket) return 'Wicket';
  if (ball.outcome === 'wide') return 'Wide';
  if (ball.outcome === 'noball') return 'No ball';
  if (ball.batRuns === 0) return 'Dot ball';
  return `${ball.batRuns} run${ball.batRuns === 1 ? '' : 's'}`;
}

function recentOvers(balls) {
  const groups = [];

  for (const ball of [...balls].reverse()) {
    const latestGroup = groups[groups.length - 1];
    if (
      latestGroup &&
      latestGroup.game === ball.game &&
      latestGroup.innings === ball.innings &&
      latestGroup.over === ball.over
    ) {
      latestGroup.balls.push(ball);
    } else {
      groups.push({
        game: ball.game,
        innings: ball.innings,
        over: ball.over,
        balls: [ball],
      });
    }
  }

  return groups.slice(0, 3);
}

export default function BallFeed({ balls }) {
  const groups = recentOvers(balls);
  const currentOver = groups[0];
  const currentOverKey = currentOver
    ? `${currentOver.game}-${currentOver.innings}-${currentOver.over}-${currentOver.balls.length}`
    : null;
  const currentOverListRef = useRef(null);
  const [currentOverHeight, setCurrentOverHeight] = useState(0);

  useLayoutEffect(() => {
    const currentOverList = currentOverListRef.current;
    if (!currentOverList) {
      setCurrentOverHeight(0);
      return undefined;
    }

    const updateHeight = () => {
      setCurrentOverHeight(currentOverList.getBoundingClientRect().height);
    };
    const observer = new ResizeObserver(updateHeight);
    observer.observe(currentOverList);
    updateHeight();

    return () => observer.disconnect();
  }, [currentOverKey]);

  const visibleCount = groups.reduce((total, group) => total + group.balls.length, 0);

  return (
    <section className="panel feed-panel" id="match-feed">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Every delivery</span>
          <h2>Ball-by-ball</h2>
        </div>
        <span className="muted-label">
          {visibleCount ? `${visibleCount} updates${groups.length > 1 ? ' · Scroll for previous overs' : ''}` : 'Live feed'}
        </span>
      </div>
      {balls.length === 0 ? (
        <EmptyState
          title="The feed is warming up"
          description="New deliveries will appear here as they happen."
        />
      ) : (
        <div
          className="ball-feed__scroll"
          aria-label="Current over and the previous two overs; scroll to view earlier deliveries"
          role="region"
          tabIndex={0}
          style={currentOverHeight ? { height: `${currentOverHeight}px` } : undefined}
        >
          {groups.map((group, groupIndex) => (
            <section
              className="ball-feed__over-group"
              key={`${group.game}-${group.innings}-${group.over}`}
              aria-label={`Innings ${group.innings}, over ${group.over}`}
            >
              {groupIndex > 0 && (
                <h3 className="ball-feed__over-heading">
                  Previous · Innings {group.innings} · Over {group.over}
                </h3>
              )}
              <ol className="ball-feed" ref={groupIndex === 0 ? currentOverListRef : undefined}>
                {group.balls.map((ball) => (
                  <li
                    className="ball-feed__item"
                    key={ball.seq}
                  >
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
            </section>
          ))}
        </div>
      )}
    </section>
  );
}