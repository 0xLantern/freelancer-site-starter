/**
 * Starts the home page motion engines under root. Resolves to a teardown function, or to a no-op
 * when the signal was aborted before anything started.
 */
export function bootHome(root?: Document | Element, signal?: AbortSignal): Promise<() => void>;
