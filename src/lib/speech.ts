/* Tiny wrapper around the Web Speech API. */

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechSupported(): boolean {
  return getCtor() !== null;
}

export interface SpeechHandle {
  stop: () => void;
}

export function startSpeech(opts: {
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (err: string) => void;
  onEnd?: () => void;
  lang?: string;
}): SpeechHandle | null {
  const Ctor = getCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = opts.lang ?? 'en-IN';
  rec.interimResults = true;
  rec.continuous = true;

  let finalText = '';

  rec.onresult = (e: any) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      const transcript = res[0]?.transcript ?? '';
      if (res.isFinal) {
        finalText += (finalText ? ' ' : '') + transcript.trim();
      } else {
        interim += transcript;
      }
    }
    const display = (finalText + ' ' + interim).trim();
    opts.onInterim?.(display);
  };
  rec.onerror = (e: any) => {
    opts.onError?.(e?.error ?? 'unknown');
  };
  rec.onend = () => {
    opts.onFinal(finalText.trim());
    opts.onEnd?.();
  };

  try {
    rec.start();
  } catch (err) {
    opts.onError?.(String(err));
    return null;
  }

  return {
    stop: () => {
      try {
        rec.stop();
      } catch {
        /* noop */
      }
    },
  };
}
