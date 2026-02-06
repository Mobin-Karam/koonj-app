// Workaround for expo-doctor (as of 1.17.14) fetching the config schema from
// `https://exp.host/--/api/v2/project/configuration/schema/...` which currently
// returns 403 HTML. Redirect those requests to the new Expo API host.
//
// This file is meant to be preloaded via `NODE_OPTIONS=--require <path>`.

const originalFetch = globalThis.fetch;

if (typeof originalFetch === "function") {
  const fromPrefix = "https://exp.host/--/api/v2/project/configuration/schema/";
  const toPrefix = "https://api.expo.dev/v2/project/configuration/schema/";

  globalThis.fetch = function patchedFetch(input, init) {
    try {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input && typeof input === "object" && "url" in input
              ? String(input.url)
              : null;

      if (url && url.startsWith(fromPrefix)) {
        const redirected = toPrefix + url.slice(fromPrefix.length);

        if (typeof input === "string" || input instanceof URL) {
          return originalFetch(redirected, init);
        }

        // Request object
        if (typeof globalThis.Request === "function") {
          return originalFetch(new globalThis.Request(redirected, input), init);
        }

        return originalFetch(redirected, init);
      }
    } catch {
      // noop
    }

    return originalFetch(input, init);
  };
}

