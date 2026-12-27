import { useCallback, useState } from 'react';
import { errorText } from '../api/client.js';

export default function useAsync(operation) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError('');
      try {
        return await operation(...args);
      } catch (cause) {
        setError(errorText(cause));
        throw cause;
      } finally {
        setLoading(false);
      }
    },
    [operation],
  );

  return { execute, loading, error };
}