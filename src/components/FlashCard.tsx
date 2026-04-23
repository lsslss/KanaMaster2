import { useState, useEffect } from 'react';
import { Card } from '../hooks/useFirestore';
import { RubyText } from './RubyText';
import { Icon } from './Icon';

interface FlashCardProps {
  card: Card;
  isLargeFont: boolean;
  onSpeak: (card: Card) => void;
}

export function FlashCard({ card, isLargeFont, onSpeak }: FlashCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setIsFlipped(false);
  }, [card]);

  const vibrate = (ms = 5) => {
    if (navigator.vibrate) navigator.vibrate(ms);
  };

  const toggleFlip = () => {
    vibrate();
    setIsFlipped(!isFlipped);
  };

  const getDynamicFontSize = (text?: string) => {
    if (!text) return '';
    const baseText = text.replace(/\[[^\]]+\]/g, '');
    const len = baseText.length;
    if (len <= 5) return isLargeFont ? 'fluid-word-large' : 'fluid-word';
    return isLargeFont ? 'fluid-sentence-large' : 'fluid-sentence';
  };

  return (
    <div 
      className={`relative w-full max-w-sm h-full max-h-[720px] perspective-1000 cursor-pointer transform-style-3d transition-transform duration-500 ${isFlipped ? 'rotate-y-180' : ''}`} 
      onClick={toggleFlip}
    >
      {/* Front */}
      <div className={`absolute inset-0 bg-white dark-mode-card rounded-[3rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden backface-hidden border border-slate-100 ${isFlipped ? 'hidden' : 'flex'}`}>
        <div className="h-[28%] flex items-center justify-center bg-indigo-50/15 relative shrink-0">
          <span className={`${isLargeFont ? 'text-9xl' : 'text-8xl'} animate-bounce text-left`}>{card.emoji}</span>
          <button 
            onClick={(e) => { e.stopPropagation(); vibrate(20); onSpeak(card); }} 
            className="absolute top-6 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-lg active:scale-90"
          >
            <Icon name="volume-2" size={24}/>
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-around py-8 px-6 text-center">
          <div className="flex-1 flex items-center justify-center w-full">
            <RubyText text={card.primary} className={`${getDynamicFontSize(card.primary)} font-black text-slate-800 dark-mode-text transition-all break-words leading-none`} />
          </div>
          {card.secondary && (
            <div className="w-full flex items-center justify-center pt-4 border-t border-slate-100">
              <RubyText text={card.secondary} className={`${isLargeFont ? 'text-3xl' : 'text-2xl'} text-indigo-600 font-bold italic leading-tight`} />
            </div>
          )}
        </div>
      </div>

      {/* Back */}
      <div className={`absolute inset-0 bg-white dark-mode-card rounded-[3rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden backface-hidden rotate-y-180 border border-indigo-100 ${isFlipped ? 'flex' : 'hidden'}`}>
        <div className="h-14 flex items-center justify-between px-8 bg-slate-50 dark-mode-secondary border-b shrink-0">
          <div className="flex items-center gap-3"><span className="text-xl">{card.emoji}</span><RubyText text={card.primary} className="text-sm font-black text-slate-400" /></div>
          <button 
            onClick={(e) => { e.stopPropagation(); vibrate(20); onSpeak(card); }} 
            className="text-indigo-600 p-2 active:scale-90"
          >
            <Icon name="volume-2" size={20}/>
          </button>
        </div>
        <div className="flex-1 flex flex-col p-8 text-center justify-around overflow-hidden">
          <div className="space-y-1 text-left">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">中文意思</p>
            <h3 className={`${isLargeFont ? 'text-4xl' : 'text-3xl'} font-black text-indigo-600 leading-tight`}>{card.meaning}</h3>
          </div>
          <div className="space-y-6 text-left">
            {card.secondary && (
              <div className="w-full flex items-center justify-start pt-2">
                <RubyText text={card.secondary} className={`${isLargeFont ? 'text-3xl' : 'text-2xl'} text-slate-700 dark-mode-text font-bold leading-snug`} />
              </div>
            )}
            <div className="w-full space-y-2.5">
              {card.notes && <div className={`${isLargeFont ? 'text-sm' : 'text-xs'} bg-slate-50 dark-mode-secondary p-4 rounded-2xl border border-slate-100 dark-mode-border text-slate-500 font-bold leading-relaxed`}>{card.notes}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
