const GOOGLE_PREFIX_PATTERN = /^\)\]\}',?\s*/;

/** Removes Google's anti-XSSI JSON prefix from API and RPC responses. */
export const stripGooglePrefix = (payload: string): string =>
  payload.replace(GOOGLE_PREFIX_PATTERN, "").trim();
