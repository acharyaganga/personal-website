import { useCallback, useEffect, useRef, useState } from 'react';

const REFRESH_MS = 20000;

export async function api(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(`/api/family/${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No connection. Check your internet and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.error || 'The server did not answer properly. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}

/** Loads the shared lists, saves changes, and picks up what other family members change. */
export default function useEntries() {
  const [status, setStatus] = useState('loading'); // loading | signedOut | ready | error
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState('');
  const pending = useRef(0);
  const version = useRef(0); // goes up with every local change
  const queue = useRef(Promise.resolve());

  const refresh = useCallback(async () => {
    const startedAt = version.current;
    try {
      const data = await api('entries');
      // A change made while this was loading is newer than what came back.
      if (pending.current || startedAt !== version.current) return;
      setEntries(data.entries);
      setStatus('ready');
    } catch (e) {
      if (e.status === 401) {
        setEntries([]);
        setStatus('signedOut');
        return;
      }
      setError(e.message);
      setStatus((s) => (s === 'loading' ? 'error' : s));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (status !== 'ready') return undefined;
    const tick = () => document.visibilityState === 'visible' && refresh();
    const timer = setInterval(tick, REFRESH_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [status, refresh]);

  // Shows the change at once, then saves in order. A failed save reloads the real state.
  const change = useCallback(
    (apply, path, method, body) => {
      pending.current += 1;
      version.current += 1;
      setError('');
      setEntries(apply);
      queue.current = queue.current.then(async () => {
        let failure;
        try {
          await api(path, method, body);
        } catch (e) {
          failure = e;
        }
        pending.current -= 1;
        if (failure) {
          await refresh();
          if (failure.status !== 401) setError(`Not saved: ${failure.message}`);
        }
      });
    },
    [refresh]
  );

  const add = useCallback(
    (added) => change((all) => [...all, ...added], 'entries', 'POST', { entries: added }),
    [change]
  );
  const update = useCallback(
    (id, data) =>
      change(
        (all) => all.map((e) => (e.id === id ? { ...e, data: { ...e.data, ...data } } : e)),
        `entries/${id}`,
        'PATCH',
        { data }
      ),
    [change]
  );
  const remove = useCallback(
    (id) => change((all) => all.filter((e) => e.id !== id), `entries/${id}`, 'DELETE'),
    [change]
  );

  const signOut = useCallback(async () => {
    try {
      await queue.current;
      await api('logout', 'POST');
      setEntries([]);
      setStatus('signedOut');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  return { status, entries, error, setError, refresh, add, update, remove, signOut };
}
