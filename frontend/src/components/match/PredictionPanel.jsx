import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { postPrediction } from '../../api/matchApi.js';
import useAsync from '../../hooks/useAsync.js';
import Button from '../ui/Button.jsx';

const buckets = [
  { value: '0-5', label: '0–5 runs', detail: 'A quiet over' },
  { value: '6-10', label: '6–10 runs', detail: 'Steady scoring' },
  { value: '11+', label: '11+ runs', detail: 'A big over' },
];

export default function PredictionPanel({ matchId, nextOver, signedIn }) {
  const [bucket, setBucket] = useState('6-10');
  const [submitted, setSubmitted] = useState(false);
  const predictionOperation = useCallback(
    (prediction) => postPrediction(matchId, prediction),
    [matchId],
  );
  const { execute, loading, error } = useAsync(predictionOperation);

  const submit = async (event) => {
    event.preventDefault();
    if (!nextOver) return;
    try {
      await execute({
        innings: nextOver.innings,
        over: nextOver.over,
        bucket,
      });
      setSubmitted(true);
    } catch {
      // The request error is displayed by the shared async-state hook.
    }
  };

  return (
    <section className="panel prediction-panel" id="predictions">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Play along</span>
          <h2>Predict the over</h2>
        </div>
        <span className="points-pill">Up to 10 pts</span>
      </div>
      {!signedIn ? (
        <div className="panel-prompt">
          <p>Sign in to make a prediction and climb the leaderboard.</p>
          <Link className="text-link" to="/login">Log in to play <span aria-hidden="true">→</span></Link>
        </div>
      ) : !nextOver ? (
        <p className="panel-hint">Waiting for the next over details.</p>
      ) : submitted ? (
        <div className="success-note" role="status">
          <span className="success-note__icon" aria-hidden="true">✓</span>
          <div>
            <strong>Your pick is in.</strong>
            <p>{buckets.find((item) => item.value === bucket)?.label} for over {nextOver.over}.</p>
          </div>
        </div>
      ) : (
        <form onSubmit={submit}>
          <p className="form-intro">
            How many runs in innings {nextOver.innings}, over {nextOver.over}?
          </p>
          <div className="prediction-options">
            {buckets.map((option) => (
              <label
                className={`prediction-option ${bucket === option.value ? 'is-selected' : ''}`}
                key={option.value}
              >
                <input
                  type="radio"
                  name="runs"
                  value={option.value}
                  checked={bucket === option.value}
                  onChange={() => setBucket(option.value)}
                />
                <span className="prediction-option__label">{option.label}</span>
                <span className="prediction-option__detail">{option.detail}</span>
              </label>
            ))}
          </div>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <Button type="submit" loading={loading} className="button--full">
            Lock in prediction
          </Button>
          <p className="panel-footnote">Predictions close when an over begins.</p>
        </form>
      )}
    </section>
  );
}