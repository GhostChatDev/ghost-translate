/**
 * Browser speech: microphone input (SpeechRecognition) and listening
 * (speechSynthesis). Both are optional browser features, so every function
 * checks first and reports plainly when the browser cannot do it.
 */

type RecognitionEvent = {
  resultIndex: number;
  results: { length: number; [index: number]: { isFinal: boolean; 0: { transcript: string } } };
};

interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => RecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export function speechInputSupported(): boolean {
  return recognitionCtor() !== null;
}

export interface ListeningHandles {
  stop(): void;
}

export interface ListeningOptions {
  lang: string;
  onTranscript(transcript: string, isFinal: boolean): void;
  onError(message: string): void;
  onEnd(): void;
}

/**
 * Start listening. The person taps the microphone first, so the browser's
 * permission prompt only appears after that tap. Returns null when the browser
 * has no speech recognition.
 */
export function startListening(options: ListeningOptions): ListeningHandles | null {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    options.onError('This browser has no speech input. Type the text instead.');
    return null;
  }
  let recognition: RecognitionLike;
  try {
    recognition = new Ctor();
  } catch {
    options.onError('The microphone could not start in this browser.');
    return null;
  }
  let stopped = false;
  recognition.lang = options.lang;
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let finalText = '';
    let interimText = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (result.isFinal) finalText += result[0].transcript;
      else interimText += result[0].transcript;
    }
    if (finalText) options.onTranscript(finalText, true);
    else if (interimText) options.onTranscript(interimText, false);
  };

  recognition.onerror = (event) => {
    const code = event.error;
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      options.onError('Microphone permission was denied. You can allow it in the browser settings, or type instead.');
    } else if (code === 'no-speech') {
      options.onError('Nothing was heard. Tap the microphone and try again.');
    } else if (code === 'audio-capture') {
      options.onError('No microphone was found on this device.');
    } else if (code === 'aborted') {
      // Stopped by the person: no message.
    } else {
      options.onError('Speech input stopped. Type the text instead.');
    }
  };

  recognition.onend = () => {
    if (!stopped) options.onEnd();
  };

  try {
    recognition.start();
  } catch {
    options.onError('The microphone is already starting. Try again in a moment.');
    return null;
  }

  return {
    stop() {
      stopped = true;
      try {
        recognition.stop();
      } catch {
        // Already stopped.
      }
      options.onEnd();
    },
  };
}

export function speechOutputSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

/**
 * Read text aloud. Resolves when the browser finished, or rejects with a
 * message the person can read when no voice exists for the language.
 */
export function speak(text: string, lang: string, rate = 1): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!speechOutputSupported()) {
      reject(new Error('This browser cannot read text aloud.'));
      return;
    }
    const clean = text.trim();
    if (!clean) {
      reject(new Error('There is nothing to read aloud yet.'));
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const language = lang.toLowerCase();
    const base = language.split('-')[0];
    const voice = voices.find((item) => item.lang.toLowerCase() === language) ?? voices.find((item) => item.lang.toLowerCase().startsWith(base));
    const utterance = new SpeechSynthesisUtterance(clean.slice(0, 3000));
    utterance.lang = lang;
    utterance.rate = rate;
    if (voice) utterance.voice = voice;
    utterance.onend = () => resolve();
    utterance.onerror = (event) => {
      reject(new Error(event.error === 'not-allowed' ? 'The browser blocked reading aloud.' : 'The voice for this language is not available on this device.'));
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking(): void {
  if (!speechOutputSupported()) return;
  window.speechSynthesis.cancel();
}
