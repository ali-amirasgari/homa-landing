// web/lib/use-submit.ts
"use client";

import { useCallback, useRef, useState } from "react";
import type { ApiResult } from "./api-client";

export interface SubmitState {
  pending: boolean;
  message: string | null;
  fields: Record<string, string>;
}
const IDLE: SubmitState = { pending: false, message: null, fields: {} };

/** Runs one call at a time and keeps what a form needs to show about it. */
export function useSubmit() {
  const [state, setState] = useState<SubmitState>(IDLE);
  const busy = useRef(false);

  const fail = useCallback((message: string, fields: Record<string, string> = {}) => setState({ pending: false, message, fields }), []);
  const run = useCallback(
    async <T,>(call: () => Promise<ApiResult<T>>): Promise<ApiResult<T> | null> => {
      if (busy.current) return null;
      busy.current = true;
      setState({ ...IDLE, pending: true });
      const result = await call();
      busy.current = false;
      if (result.ok) setState(IDLE);
      else fail(result.message, result.fields);
      return result;
    },
    [fail],
  );
  return { state, run, fail };
}
