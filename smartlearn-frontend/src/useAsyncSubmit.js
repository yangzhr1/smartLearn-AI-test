import { useState } from "react";

export default function useAsyncSubmit(onBusy) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function run(fn) {
    setError(null);
    setLoading(true);
    onBusy(true);
    try {
      return await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      onBusy(false);
    }
  }

  return { loading, error, run };
}
