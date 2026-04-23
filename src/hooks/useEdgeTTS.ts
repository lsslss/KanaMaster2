import { useState } from 'react';

export function useEdgeTTS() {
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'ERROR'>('IDLE');

  const speakSingle = async (text: string, rate: number = 1.0) => {
    if (!text) return;
    
    // Get the exact filename as saved by the generate_audio script
    const safeWord = text.replace(/\//g, '_');
    const audioUrl = `/audio/${encodeURIComponent(safeWord)}.mp3`;
    
    const audio = new Audio(audioUrl);
    audio.playbackRate = rate;
    
    return new Promise<void>((resolve) => {
      audio.onended = () => {
        resolve();
      };
      audio.onerror = () => {
        console.warn(`Failed to play static audio for ${text}, falling back to Web Speech API.`);
        fallbackTTS(text, rate, resolve);
      }
      audio.play().catch((e) => {
        console.error('Audio play error:', e);
        fallbackTTS(text, rate, resolve);
      });
    });
  };

  const speak = async (textOrTexts: string | string[], rate: number = 1.0) => {
    setStatus('PLAYING');
    const texts = Array.isArray(textOrTexts) ? textOrTexts : [textOrTexts];
    
    for (const text of texts) {
      if (text && text.trim()) {
        await speakSingle(text, rate);
        // Small gap between sentences if there are multiple
        if (texts.length > 1) {
            await new Promise(r => setTimeout(r, 300));
        }
      }
    }
    
    setStatus('IDLE');
  };

  const fallbackTTS = (text: string, rate: number, onEnd: () => void) => {
    // Strip bracket formatting for fallback TTS
    const speakText = text.replace(/\[[^\]]+\]/g, '');
    const u = new SpeechSynthesisUtterance(speakText);
    u.lang = 'ja-JP';
    u.rate = rate;
    u.onend = onEnd;
    u.onerror = onEnd; // proceed even on error
    window.speechSynthesis.speak(u);
  };

  return { speak, status };
}
