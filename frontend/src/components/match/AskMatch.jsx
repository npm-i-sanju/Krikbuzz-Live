import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { askMatch } from '../../api/matchApi.js';
import useAsync from '../../hooks/useAsync.js';
import Button from '../ui/Button.jsx';

export default function AskMatch({ matchId, signedIn }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const askOperation = useCallback(
    (text) => askMatch(matchId, text),
    [matchId],
  );
  const { execute, loading, error } = useAsync(askOperation);

  const submit = async (event) => {
    event.preventDefault();
    try {
      const result = await execute(question.trim());
      setAnswer(result.answer);
      setQuestion('');
    } catch {
      // The request error is displayed by the shared async-state hook.
    }
  };

  return (
    <section className="panel ask-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Curious about the game?</span>
          <h2>Ask the match</h2>
        </div>
        <span className="ask-mark" aria-hidden="true">?</span>
      </div>
      {signedIn ? (
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor="match-question">Your question</label>
          <div className="ask-input-row">
            <input
              id="match-question"
              maxLength={200}
              placeholder="Ask about the score, players, or situation…"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              required
            />
            <Button type="submit" loading={loading} disabled={!question.trim()}>
              Ask <span aria-hidden="true">→</span>
            </Button>
          </div>
          <div className="ask-meta">
            {error ? <span className="inline-error" role="alert">{error}</span> : <span>Answers are based on live match context.</span>}
            <span>{question.length}/200</span>
          </div>
          {answer && (
            <div className="answer-card" role="status">
              <span className="answer-card__label">Match answer</span>
              <p>{answer}</p>
            </div>
          )}
        </form>
      ) : (
        <div className="panel-prompt">
          <p>Get quick answers about the live match from our match assistant.</p>
          <Link className="text-link" to="/login">Sign in to ask <span aria-hidden="true">→</span></Link>
        </div>
      )}
    </section>
  );
}