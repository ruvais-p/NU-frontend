import { useEffect, useEffectEvent, useRef, useState } from "react";

// Defer reloads during a save or an active spreadsheet cell edit. A later
// notification supersedes any response still in flight.
export function useInventoryUpdates<T>(
  path: string | null,
  paused: boolean,
  request: (path: string) => Promise<T>,
  apply: (fresh: T) => void,
) {
  const [revision, bump] = useState(0);
  const applied = useRef(0);
  const receive = useEffectEvent(apply);
  useEffect(() => {
    if (!path || typeof EventSource === "undefined") return;
    const events = new EventSource("/api/v1/admin/register/updates");
    const refresh = () => bump((i) => i + 1);
    events.onmessage = refresh;
    // A save can land between the initial request and opening the stream.
    events.onopen = refresh;
    return () => events.close();
  }, [path]);

  useEffect(() => {
    if (!path || paused || revision === applied.current) return;
    let cancelled = false;
    let retry: ReturnType<typeof setTimeout>;
    async function reload(url: string) {
      try {
        const fresh = await request(url);
        if (cancelled) return;
        applied.current = revision;
        receive(fresh);
      } catch (error: any) {
        if (!cancelled && (!error.status || error.status >= 500))
          retry = setTimeout(() => reload(url), 3000);
      }
    }
    reload(path);
    return () => {
      cancelled = true;
      clearTimeout(retry);
    };
  }, [path, paused, request, revision]);
}
