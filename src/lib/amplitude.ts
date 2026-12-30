let initPromise: Promise<void> | null = null;

export function initAmplitude(): Promise<void> {
  // Previews with sample data turn analytics off, so test clicks don't end up in the real numbers.
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_DISABLE_ANALYTICS === 'true') {
    return Promise.resolve();
  }

  if (!initPromise) {
    initPromise = (async () => {
      const amplitude = await import('@amplitude/unified');

      amplitude.initAll('b450929af7a312a78bfcc10bbd844ed9', {
        analytics: {
          autocapture: true,
          fetchRemoteConfig: true,
        },
        sessionReplay: { sampleRate: 1 },
      });
    })();
  }

  return initPromise;
}
