import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { postChat } from '../../api/matchApi.js';
import useAsync from '../../hooks/useAsync.js';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';

export default function FanChat({ matchId, messages, signedIn }) {
  const [text, setText] = useState('');
  const chatOperation = useCallback(
    (message) => postChat(matchId, message),
    [matchId],
  );
  const { execute, loading, error } = useAsync(chatOperation);

  const submit = async (event) => {
    event.preventDefault();
    try {
      await execute(text.trim());
      setText('');
    } catch {
      // The request error is displayed by the shared async-state hook.
    }
  };

  return (
    <section className="panel chat-panel" id="fan-chat">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">The stands</span>
          <h2>Fan chat</h2>
        </div>
        <span className="chat-live"><span className="live-dot" /> Live</span>
      </div>
      {messages.length ? (
        <ol className="chat-messages" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => (
            <li className="chat-message" key={`${message.at}-${message.name}-${index}`}>
              <span className="chat-message__avatar" aria-hidden="true">
                {(message.name || '?').charAt(0).toUpperCase()}
              </span>
              <div className="chat-message__body">
                <div>
                  <strong>{message.name}</strong>
                  <time dateTime={new Date(message.at).toISOString()}>
                    {new Date(message.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                </div>
                <p>{message.text}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          title="A quiet stand"
          description="Be the first fan to join the conversation."
        />
      )}
      {signedIn ? (
        <form className="chat-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="fan-message">Write a message</label>
          <input
            id="fan-message"
            maxLength={200}
            placeholder="Share your thoughts…"
            value={text}
            onChange={(event) => setText(event.target.value)}
            required
          />
          <Button type="submit" variant="secondary" loading={loading} disabled={!text.trim()}>
            Send
          </Button>
          {error && <span className="inline-error chat-form__error" role="alert">{error}</span>}
        </form>
      ) : (
        <div className="chat-signin">
          <p>Join the conversation.</p>
          <Link className="text-link" to="/login">Log in to chat <span aria-hidden="true">→</span></Link>
        </div>
      )}
    </section>
  );
}