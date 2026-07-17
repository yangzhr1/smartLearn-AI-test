import { useState } from "react";
import { askQuestion } from "./api.js";
import useAsyncSubmit from "./useAsyncSubmit.js";

export default function ChatPanel({ enabled, onBusy, disabled }) {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState(null);
  const { loading, error, run } = useAsyncSubmit(onBusy);

  const busy = loading || disabled;

  async function handleSubmit(e) {
    e.preventDefault();
    const result = await run(() => askQuestion(message.trim()));
    if (result) {
      setAnswer(result);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <label htmlFor="message">Question</label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit" disabled={!enabled || !message.trim() || busy}>
          Ask
        </button>
      </form>

      {loading && <p>Asking…</p>}

      {error && <p role="alert">{error}</p>}

      {answer && (
        <section>
          <p>{answer.answer}</p>
          {answer.citations?.length > 0 && (
            <p>
              {answer.citations.map((p) => (
                <span key={p}>Page {p}</span>
              ))}
            </p>
          )}
        </section>
      )}
    </>
  );
}
