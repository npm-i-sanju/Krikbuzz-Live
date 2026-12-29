import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getBalls,
  getChat,
  getLeaderboard,
  getMatches,
} from '../api/matchApi.js';
import useAsync from '../hooks/useAsync.js';
import useMatchSocket from '../hooks/useMatchSocket.js';
import {
  loadMatch,
  setLeaderboard,
} from '../store/matchSlice.js';
import Scoreboard from '../components/match/Scoreboard.jsx';
import OverStrip from '../components/match/OverStrip.jsx';
import BallFeed from '../components/match/BallFeed.jsx';
import PredictionPanel from '../components/match/PredictionPanel.jsx';
import Leaderboard from '../components/match/Leaderboard.jsx';
import AskMatch from '../components/match/AskMatch.jsx';
import FanChat from '../components/match/FanChat.jsx';
import ConnectionBadge from '../components/ui/ConnectionBadge.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';

export default function MatchPage() {
  const dispatch = useDispatch();
  const match = useSelector((state) => state.match.match);
  const score = useSelector((state) => state.match.score);
  const next = useSelector((state) => state.match.next);
  const feed = useSelector((state) => state.match.feed);
  const overStrip = useSelector((state) => state.match.overStrip);
  const chat = useSelector((state) => state.match.chat);
  const leaderboard = useSelector((state) => state.match.leaderboard);
  const leaderboardPlayer = useSelector((state) => state.match.leaderboardPlayer);
  const connection = useSelector((state) => state.match.connection);
  const signedIn = useSelector((state) => Boolean(state.auth.token));

  const loadOperation = useCallback(async () => {
    const { matches = [] } = await getMatches();
    const liveMatch = matches[0];
    if (!liveMatch) throw new Error('There is no live match right now.');

    const [ballData, chatData, leaderboardData] = await Promise.all([
      getBalls(liveMatch.id),
      getChat(liveMatch.id),
      getLeaderboard(liveMatch.id),
    ]);
    dispatch(
      loadMatch({
        match: liveMatch,
        balls: ballData.balls ?? [],
        messages: chatData.messages ?? [],
      }),
    );
    dispatch(setLeaderboard(leaderboardData));
    return liveMatch;
  }, [dispatch]);
  const { execute, loading, error } = useAsync(loadOperation);

  useEffect(() => {
    execute().catch(() => {});
  }, [execute]);

  useMatchSocket(match?.id, Boolean(match));

  if (!match && !error) {
    return (
      <section className="loading-screen" aria-live="polite">
        <span className="loading-screen__ball" />
        <p>Getting the live match ready…</p>
      </section>
    );
  }

  if (!match && error) {
    return (
      <div className="page-container">
        <ErrorState message={error} onRetry={() => execute().catch(() => {})} loading={loading} />
      </div>
    );
  }

  return (
    <div className="page-container match-page">
      <div className="match-page__heading">
        <div>
          <span className="eyebrow">Cricket · Live coverage</span>
          <h1>Live scores</h1>
        </div>
        <ConnectionBadge status={connection} />
      </div>
      <nav className="match-tabs" aria-label="Match sections">
        <a className="match-tabs__link match-tabs__link--active" href="#live-match">Live score</a>
        <a className="match-tabs__link" href="#match-feed">Commentary</a>
        <a className="match-tabs__link" href="#fan-chat">Fan zone</a>
        <span className="match-tabs__meta">Match ID: {match.id}</span>
      </nav>
      {error && <ErrorState message={error} onRetry={() => execute().catch(() => {})} loading={loading} />}
      <Scoreboard match={match} score={score} />
      <div className="match-layout">
        <div className="match-layout__main">
          <OverStrip balls={overStrip} />
          <BallFeed balls={feed} />
        </div>
        <aside className="match-layout__aside" aria-label="Match extras">
          <PredictionPanel
            key={next ? `${next.game}-${next.innings}-${next.over}` : 'no-over'}
            matchId={match.id}
            nextOver={next}
            signedIn={signedIn}
          />
          <Leaderboard entries={leaderboard} player={leaderboardPlayer} />
          <AskMatch matchId={match.id} signedIn={signedIn} />
          <FanChat matchId={match.id} messages={chat} signedIn={signedIn} />
        </aside>
      </div>
    </div>
  );
}