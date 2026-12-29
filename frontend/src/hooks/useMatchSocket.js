import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getLeaderboard } from '../api/matchApi.js';
import {
  receiveBall,
  receiveChat,
  setConnection,
  setLeaderboard,
  updateCommentary,
} from '../store/matchSlice.js';

function socketEndpoint() {
  // Live site par seedha Render backend se judo
  if (!import.meta.env.DEV) return 'wss://krikbuzz-live-692y.onrender.com/ws';
  // Laptop par (npm run dev) Vite proxy use hoga
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export default function useMatchSocket(matchId, enabled = true) {
  const dispatch = useDispatch();
  const lastSeq = useSelector((state) => state.match.lastSeq);
  const lastSeqRef = useRef(lastSeq);

  useEffect(() => {
    lastSeqRef.current = lastSeq;
  }, [lastSeq]);

  const refreshLeaderboard = useCallback(async () => {
    try {
      dispatch(setLeaderboard(await getLeaderboard(matchId)));
    } catch (error) {
      console.error('Could not refresh the leaderboard:', error);
    }
  }, [dispatch, matchId]);

  useEffect(() => {
    if (!matchId || !enabled) return undefined;

    let socket;
    let retryTimer;
    let stopped = false;
    let retryDelay = 1000;

    const connect = () => {
      if (stopped) return;
      const url = new URL(socketEndpoint(), window.location.href);
      url.searchParams.set('matchId', matchId);
      url.searchParams.set('since', String(lastSeqRef.current));
      url.searchParams.set('chat', '1');
      dispatch(setConnection(lastSeqRef.current ? 'reconnecting' : 'connecting'));

      try {
        socket = new WebSocket(url);
      } catch (error) {
        console.error('Could not open the match connection:', error);
        dispatch(setConnection('reconnecting'));
        retryTimer = window.setTimeout(connect, retryDelay);
        retryDelay = Math.min(retryDelay * 2, 15000);
        return;
      }

      socket.onopen = () => {
        retryDelay = 1000;
        dispatch(setConnection('live'));
        refreshLeaderboard();
      };
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'ball') dispatch(receiveBall(message));
          if (message.type === 'chat') dispatch(receiveChat(message));
          if (message.type === 'commentary') dispatch(updateCommentary(message));
          if (message.type === 'leaderboard') refreshLeaderboard();
        } catch (error) {
          console.error('Could not read a match update:', error);
        }
      };
      socket.onerror = () => socket.close();
      socket.onclose = () => {
        if (stopped) return;
        dispatch(setConnection('reconnecting'));
        retryTimer = window.setTimeout(connect, retryDelay);
        retryDelay = Math.min(retryDelay * 2, 15000);
      };
    };

    connect();
    return () => {
      stopped = true;
      window.clearTimeout(retryTimer);
      socket?.close();
      dispatch(setConnection('offline'));
    };
  }, [dispatch, enabled, matchId, refreshLeaderboard]);
}