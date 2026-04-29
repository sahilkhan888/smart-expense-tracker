import { useEffect, useRef, useState } from 'react';
import { Mic, Keyboard, MicOff } from 'lucide-react';
import BottomSheet from './BottomSheet';
import { isSpeechSupported, startSpeech, type SpeechHandle } from '../lib/speech';
import { parseTransactions } from '../lib/parser';
import type { ParsedTxn } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onParsed: (items: ParsedTxn[], source: 'voice' | 'typed') => void;
  onSwitchToTyped: () => void;
}

type Phase = 'idle' | 'listening' | 'unsupported' | 'error';

export default function VoiceCaptureSheet({ open, onClose, onParsed, onSwitchToTyped }: Props) {
  const supported = isSpeechSupported();
  const [phase, setPhase] = useState<Phase>(supported ? 'idle' : 'unsupported');
  const [transcript, setTranscript] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const handleRef = useRef<SpeechHandle | null>(null);

  useEffect(() => {
    if (open) {
      setPhase(supported ? 'idle' : 'unsupported');
      setTranscript('');
      setErrorMsg(null);
    }
    return () => {
      handleRef.current?.stop();
      handleRef.current = null;
    };
  }, [open, supported]);

  function startListening() {
    setTranscript('');
    setErrorMsg(null);
    const h = startSpeech({
      onInterim: (t) => setTranscript(t),
      onFinal: (t) => {
        if (t) {
          const parsed = parseTransactions(t);
          onParsed(parsed, 'voice');
        }
        setPhase('idle');
      },
      onError: (err) => {
        setErrorMsg(err);
        setPhase('error');
      },
      lang: 'en-IN',
    });
    if (!h) {
      setPhase('unsupported');
      return;
    }
    handleRef.current = h;
    setPhase('listening');
  }

  function stopListening() {
    handleRef.current?.stop();
    handleRef.current = null;
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Add an expense">
      <div className="flex flex-col items-center text-center pt-2 pb-2">
        {phase === 'unsupported' ? (
          <div className="py-6">
            <div className="w-16 h-16 rounded-full bg-ink-100 flex items-center justify-center mx-auto mb-4">
              <MicOff className="text-ink-500" size={28} />
            </div>
            <p className="text-ink-700 mb-1">Voice isn't available on this browser.</p>
            <p className="text-sm text-ink-500 mb-6">Try Chrome, or just type instead.</p>
            <button
              onClick={onSwitchToTyped}
              className="bg-brand-700 text-white rounded-full px-6 py-3 font-medium shadow-soft active:scale-[.98]"
            >
              Type instead
            </button>
          </div>
        ) : (
          <>
            <div className="relative w-32 h-32 my-4 flex items-center justify-center">
              {phase === 'listening' && (
                <>
                  <span className="absolute inset-0 rounded-full bg-brand-500/30 animate-pulse-ring" />
                  <span
                    className="absolute inset-0 rounded-full bg-brand-500/20 animate-pulse-ring"
                    style={{ animationDelay: '0.4s' }}
                  />
                </>
              )}
              <button
                aria-label={phase === 'listening' ? 'Stop recording' : 'Start recording'}
                onClick={phase === 'listening' ? stopListening : startListening}
                className={[
                  'relative w-24 h-24 rounded-full flex items-center justify-center transition',
                  phase === 'listening'
                    ? 'bg-rose-500 shadow-fab text-white'
                    : 'bg-brand-700 shadow-fab text-white active:scale-95',
                ].join(' ')}
              >
                <Mic size={36} />
              </button>
            </div>

            <p className="text-sm text-ink-500 mb-3 min-h-[1.25rem]">
              {phase === 'listening'
                ? 'Listening… tap to stop'
                : phase === 'error'
                  ? errorMsg === 'not-allowed'
                    ? 'Microphone permission was denied'
                    : `Couldn't hear that — try again`
                  : 'Tap to speak. Try: "300 on coffee and 1500 on groceries"'}
            </p>

            <div className="w-full min-h-[72px] bg-ink-50 rounded-2xl px-4 py-3 text-left text-ink-700 mb-5">
              {transcript ? (
                <span>{transcript}</span>
              ) : (
                <span className="text-ink-400">Your words appear here…</span>
              )}
            </div>

            <button
              onClick={onSwitchToTyped}
              className="inline-flex items-center gap-2 text-brand-700 font-medium px-3 py-2"
            >
              <Keyboard size={16} />
              Type instead
            </button>
          </>
        )}
      </div>
    </BottomSheet>
  );
}
