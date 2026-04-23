import { useState, useEffect, useRef } from 'react';
import { Card, useFirestore } from '../hooks/useFirestore';
import { useEdgeTTS } from '../hooks/useEdgeTTS';
import { FlashCard } from '../components/FlashCard';
import { Icon } from '../components/Icon';
import { Link } from 'react-router-dom';

interface PracticeProps {
  mode: 'stable' | 'lab';
}

export function Practice({ mode }: PracticeProps) {
  const { courses, syncCourses, isLoading, needsManualSync } = useFirestore();
  const { speak } = useEdgeTTS();

  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [practiceMode, setPracticeMode] = useState<'order' | 'random'>('order');
  const [isLargeFont, setIsLargeFont] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState<string>('');
  
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  
  // We use refs to safely access latest state inside async functions
  const isCancelledRef = useRef(false);
  
  const currentCourse = courses[activeCourseId] || [];
  const availableUnits = Array.from(new Set(currentCourse.map(c => c.unit)));

  useEffect(() => {
    if (!activeCourseId && Object.keys(courses).length > 0) {
      const targetKeys = Object.keys(courses).filter(k => mode === 'lab' ? k.includes('Lab') : !k.includes('Lab'));
      if (targetKeys.length > 0) {
        setActiveCourseId(targetKeys[0]);
      } else {
        setActiveCourseId(Object.keys(courses)[0]);
      }
    }
  }, [courses, activeCourseId, mode]);

  useEffect(() => {
    setSelectedUnits([]); // Reset units when course changes
  }, [activeCourseId]);

  useEffect(() => {
    if (currentCourse.length > 0) {
      let pool = [...currentCourse];
      if (selectedUnits.length > 0) {
        pool = pool.filter(c => selectedUnits.includes(c.unit));
      }
      if (practiceMode === 'random') {
        pool.sort(() => Math.random() - 0.5);
      }
      setCards(pool);
      setCurrentIndex(0);
    } else {
      setCards([]);
    }
  }, [currentCourse, practiceMode, selectedUnits]);

  const currentCard = cards[currentIndex];
  const themePrimary = practiceMode === 'random' ? 'amber' : 'indigo';

  // Screen Wake Lock API
  useEffect(() => {
    let wakeLock: any = null;
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator && autoAdvance) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch (err: any) {
        console.warn(`Wake Lock error: ${err.name}, ${err.message}`);
      }
    };

    if (autoAdvance) {
      requestWakeLock();
      
      // Re-request wake lock when document becomes visible again
      const handleVisibilityChange = () => {
        if (wakeLock !== null && document.visibilityState === 'visible') {
          requestWakeLock();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);
      
      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        if (wakeLock) {
          wakeLock.release().catch(console.error);
        }
      };
    }
  }, [autoAdvance]);

  // Unified Auto Play & Auto Advance Sequence
  useEffect(() => {
    isCancelledRef.current = false;
    let timer: NodeJS.Timeout;
    let animFrame: number;
    let startTime: number;

    const runSequence = async () => {
      if (!currentCard) return;

      // STEP 1: Auto Play Audio
      if (autoPlay) {
        const texts = [currentCard.reading || currentCard.primary, currentCard.secondaryReading || currentCard.secondary].filter(Boolean) as string[];
        await speak(texts, playbackRate);
        if (isCancelledRef.current) return;
      }

      // STEP 2: Auto Advance Delay
      if (autoAdvance) {
        const delayDuration = autoPlay ? 1500 : 3000;
        startTime = performance.now();
        
        const animateProgress = (timestamp: number) => {
          if (isCancelledRef.current) return;
          const elapsed = timestamp - startTime;
          
          if (elapsed < delayDuration) {
            animFrame = requestAnimationFrame(animateProgress);
          } else {
            setCurrentIndex(p => (p + 1) % cards.length); // Loop back to start
          }
        };
        
        animFrame = requestAnimationFrame(animateProgress);
      }
    };

    runSequence();

    return () => {
      isCancelledRef.current = true;
      clearTimeout(timer);
      cancelAnimationFrame(animFrame);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, currentCard, autoPlay, autoAdvance, cards.length, playbackRate]);

  return (
    <div className={`w-full max-w-md mx-auto h-screen bg-slate-50 flex flex-col overflow-hidden relative md:shadow-2xl md:border-x border-slate-200 ${isLargeFont ? 'large-font-mode' : ''}`}>
      <header className="bg-white border-b px-3 py-2 sticky top-0 z-30 flex justify-between items-center shrink-0 shadow-sm h-14">
        <div className="flex items-center gap-2">
          <Link to="/" className="text-slate-400 hover:text-indigo-600 mr-1"><Icon name="chevron-left" size={20}/></Link>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <h1 className={`text-sm md:text-base font-black text-${themePrimary}-600 leading-none uppercase tracking-tighter`}>Kana Master</h1>
              <span className={`text-[8px] font-black px-1.5 py-0.5 rounded leading-tight tracking-tighter uppercase ${mode === 'lab' ? 'bg-rose-50 text-rose-500' : 'bg-indigo-50 text-indigo-400'}`}>
                {mode === 'stable' ? '穩定版' : '實驗室'}
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5 truncate max-w-[120px]">{activeCourseId || '尚未選擇課程'}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setAutoPlay(!autoPlay)} className={`p-2 rounded-xl transition-colors ${autoPlay ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:bg-slate-100'}`} title="自動發音">
            <Icon name={autoPlay ? "volume-2" : "volume-x"} size={18} />
          </button>
          <button onClick={() => setAutoAdvance(!autoAdvance)} className={`p-2 rounded-xl transition-colors ${autoAdvance ? 'text-amber-600 bg-amber-50' : 'text-slate-400 hover:bg-slate-100'}`} title="自動翻頁">
            <Icon name={autoAdvance ? "pause" : "play"} size={18} />
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1"></div>
          <button onClick={() => syncCourses()} className={`p-2 rounded-xl relative ${isLoading ? 'animate-spin text-indigo-500' : 'text-slate-400 hover:bg-slate-100'} transition-colors`} title={needsManualSync ? "發現新版本！(行動網路需手動同步)" : "同步雲端資料"}>
            <Icon name="refresh-cw" size={18} />
            {needsManualSync && !isLoading && (
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 border-2 border-white"></span>
              </span>
            )}
          </button>
          <button onClick={() => setIsSettingsOpen(true)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition-colors">
            <Icon name="settings" size={18} />
          </button>
        </div>
      </header>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center animate-in fade-in duration-200">
          <div className="bg-white w-full max-h-[85vh] rounded-t-3xl shadow-2xl flex flex-col animate-in slide-in-from-bottom-8 duration-300">
            <div className="p-5 border-b flex justify-between items-center shrink-0">
              <h2 className="text-lg font-black text-slate-800">練習設定</h2>
              <button onClick={() => setIsSettingsOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200 active:scale-95 transition-all">
                <Icon name="x" size={20} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-6 flex-1">
              
              {/* Course Selection */}
              <div className="space-y-3">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">選擇課程</h3>
                <div className="relative">
                  <select 
                    className="w-full appearance-none bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                    value={activeCourseId}
                    onChange={(e) => setActiveCourseId(e.target.value)}
                  >
                    <option value="" disabled>請選擇課程</option>
                    {Object.keys(courses).map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Icon name="chevron-down" size={16} />
                  </div>
                </div>
              </div>

              {/* Unit Filters */}
              {availableUnits.length > 0 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">單元篩選</h3>
                    <button onClick={() => setSelectedUnits([])} className="text-[10px] font-black text-rose-500 bg-rose-50 px-2 py-1 rounded-md uppercase tracking-wider active:scale-95 transition-transform">清除條件</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableUnits.map(unit => {
                      const isSelected = selectedUnits.includes(unit);
                      return (
                        <button 
                          key={unit}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedUnits(selectedUnits.filter(u => u !== unit));
                            } else {
                              setSelectedUnits([...selectedUnits, unit]);
                            }
                          }}
                          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border-2 ${isSelected ? `border-${themePrimary}-500 bg-${themePrimary}-500 text-white shadow-md` : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
                        >
                          {unit}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Advanced Settings Collapsible */}
              <details className="group border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
                <summary className="font-bold text-sm text-slate-700 p-4 cursor-pointer select-none flex justify-between items-center bg-white list-none [&::-webkit-details-marker]:hidden">
                  <div className="flex items-center gap-2">
                    <Icon name="settings" size={16} className="text-slate-400 group-open:text-indigo-500 transition-colors" />
                    <span>進階設定</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-normal">
                    <span className="truncate max-w-[120px]">{isLargeFont ? '大字體' : '一般字體'}, {practiceMode === 'order' ? '順序' : '隨機'}, {playbackRate}x</span>
                    <Icon name="chevron-down" size={16} className="group-open:rotate-180 transition-transform" />
                  </div>
                </summary>
                <div className="p-4 space-y-6 border-t border-slate-200">
                  
                  {/* Playback Speed */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">播放語速</h3>
                    <div className="flex gap-2">
                      {[0.75, 1.0, 1.25, 1.5].map(rate => (
                        <button 
                          key={rate}
                          onClick={() => setPlaybackRate(rate)}
                          className={`flex-1 py-2 rounded-xl border-2 transition-all font-bold text-sm ${playbackRate === rate ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'}`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Display & Order */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">顯示與順序</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setPracticeMode('order')} className={`flex flex-col items-center justify-center py-4 rounded-2xl border-2 transition-all ${practiceMode === 'order' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-white text-slate-500'}`}>
                        <Icon name="list-ordered" size={24} className="mb-2" />
                        <span className="font-bold text-sm">順序播放</span>
                      </button>
                      <button onClick={() => setPracticeMode('random')} className={`flex flex-col items-center justify-center py-4 rounded-2xl border-2 transition-all ${practiceMode === 'random' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-100 bg-white text-slate-500'}`}>
                        <Icon name="shuffle" size={24} className="mb-2" />
                        <span className="font-bold text-sm">隨機播放</span>
                      </button>
                      <button onClick={() => setIsLargeFont(false)} className={`flex flex-col items-center justify-center py-4 rounded-2xl border-2 transition-all ${!isLargeFont ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-100 bg-white text-slate-500'}`}>
                        <span className="font-bold text-lg mb-1">A</span>
                        <span className="font-bold text-sm">一般字體</span>
                      </button>
                      <button onClick={() => setIsLargeFont(true)} className={`flex flex-col items-center justify-center py-4 rounded-2xl border-2 transition-all ${isLargeFont ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-100 bg-white text-slate-500'}`}>
                        <span className="font-black text-2xl mb-1">A</span>
                        <span className="font-bold text-sm">放大字體</span>
                      </button>
                    </div>
                  </div>

                </div>
              </details>

            </div>
          </div>
        </div>
      )}

      <main className="flex-1 min-h-0 relative flex flex-col bg-slate-50">
        <div className="h-full flex flex-col overflow-hidden relative">
          {currentCard ? (
            <>
              <div className="shrink-0 p-4 pt-2">
                <div className="w-full flex items-center gap-3 px-1 max-w-sm mx-auto">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">{currentCard.unit}</span>
                  <div className="flex-1 bg-slate-200 h-1 rounded-full overflow-hidden shadow-inner relative">
                    <div className={`bg-${themePrimary}-500 h-full transition-all duration-300`} style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}></div>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">{currentIndex + 1} / {cards.length}</span>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center p-4 min-h-0">
                <FlashCard card={currentCard} isLargeFont={isLargeFont} onSpeak={(c) => speak([c.reading || c.primary, c.secondaryReading || c.secondary].filter(Boolean) as string[], playbackRate)} />
              </div>

              <div className="shrink-0 p-4 pb-8 relative">
                <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                  <button 
                    onClick={() => setCurrentIndex(p => Math.max(0, p - 1))} 
                    disabled={currentIndex === 0} 
                    className="bg-white border-2 py-4 rounded-[1.5rem] font-black text-slate-400 disabled:opacity-30 active:scale-95 transition-all text-sm uppercase tracking-widest text-center"
                  >
                    上一張
                  </button>
                  <button 
                    onClick={() => setCurrentIndex(p => (p + 1) % cards.length)} 
                    disabled={cards.length <= 1}
                    className={`bg-${themePrimary}-600 text-white py-4 rounded-[1.5rem] font-black shadow-lg active:scale-95 transition-all text-sm uppercase tracking-widest text-center disabled:opacity-50 relative overflow-hidden`}
                  >
                    下一張
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-slate-300 font-bold space-y-4 text-center">
              <Icon name="inbox" size={64} />
              <p className="text-lg">沒有符合篩選條件的卡片。</p>
              <button onClick={() => setIsSettingsOpen(true)} className="bg-slate-200 text-slate-500 px-10 py-4 rounded-full text-sm font-black uppercase tracking-widest mb-4">
                更改篩選條件
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
