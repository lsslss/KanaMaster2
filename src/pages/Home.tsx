import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';

export function Home() {
  return (
    <div className="w-full h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-slate-100 overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/40 via-slate-900 to-slate-900"></div>
      
      <div className="relative z-10 w-full max-w-md flex flex-col gap-10 items-center animate-in fade-in slide-in-from-bottom-8 duration-1000">
        
        <div className="text-center space-y-4">
          <div className="bg-indigo-600 w-24 h-24 mx-auto rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 rotate-3 hover:rotate-0 transition-transform">
            <span className="text-6xl font-black text-white mix-blend-overlay">あ</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter">Kana Master <span className="text-indigo-400">v2</span></h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">離線雲端雙效引擎</p>
        </div>

        <div className="w-full space-y-4">
          <Link 
            to="/stable" 
            className="group relative w-full bg-white/5 border border-white/10 p-6 rounded-[2rem] flex flex-col items-center hover:bg-indigo-600 hover:border-indigo-500 transition-all active:scale-95 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-1000"></div>
            <Icon name="check-circle-2" size={32} className="text-indigo-400 group-hover:text-white mb-3 transition-colors" />
            <span className="font-black text-xl tracking-tight">穩定版</span>
            <span className="text-[10px] text-slate-400 group-hover:text-indigo-200 uppercase font-black tracking-widest mt-1 transition-colors">官方精選課程</span>
          </Link>

          <Link 
            to="/lab" 
            className="group relative w-full bg-white/5 border border-white/10 p-6 rounded-[2rem] flex flex-col items-center hover:bg-rose-600 hover:border-rose-500 transition-all active:scale-95 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-1000"></div>
            <Icon name="test-tube-2" size={32} className="text-rose-400 group-hover:text-white mb-3 transition-colors" />
            <span className="font-black text-xl tracking-tight">實驗室</span>
            <span className="text-[10px] text-slate-400 group-hover:text-rose-200 uppercase font-black tracking-widest mt-1 transition-colors">實驗性單字卡</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
