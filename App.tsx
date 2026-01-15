import React, { useState } from 'react';
import { ViewState, Language } from './types';
import { ChatInterface } from './components/ChatInterface';
import { ImageGenerator } from './components/ImageGenerator';
import { VideoGenerator } from './components/VideoGenerator';
import { MediaAnalyzer } from './components/MediaAnalyzer';
import { AccountSettings } from './components/AccountSettings';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Video, 
  ScanEye, 
  Menu,
  X,
  Sparkles,
  Settings,
  Globe,
  Lock,
  ArrowRight
} from 'lucide-react';

export default function App() {
  const [view, setView] = useState<ViewState>(ViewState.CHAT);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  // Auth & Language State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [language, setLanguage] = useState<Language | null>(null);

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="h-screen w-full bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-black"></div>
        
        <div className="relative z-10 p-8 bg-slate-900/80 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex justify-center mb-4">
             <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Sparkles className="text-white w-8 h-8" />
             </div>
          </div>
          
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">OmniMind AI</h1>
            <p className="text-slate-400">Professional Intelligence Suite</p>
          </div>

          <button 
            onClick={() => setIsAuthenticated(true)}
            className="w-full bg-white text-slate-900 hover:bg-slate-200 transition-colors font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-3 shadow-lg"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
            <span>Continue with Google</span>
          </button>
          
          <div className="text-xs text-slate-500 mt-6 border-t border-slate-800 pt-4">
            <p>Accessing Unrestricted Data Layer</p>
            <p className="flex items-center justify-center gap-1 mt-1 text-red-900/50">
               <Lock size={10} /> Secure Connection
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Language Selection Screen
  if (isAuthenticated && !language) {
    return (
      <div className="h-screen w-full bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        
        <div className="relative z-10 p-8 max-w-2xl w-full text-center animate-in slide-in-from-bottom-10 duration-500">
           <h2 className="text-3xl font-bold text-white mb-8">Select System Language</h2>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button 
                onClick={() => setLanguage('en')}
                className="group bg-slate-900/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 p-8 rounded-2xl transition-all flex flex-col items-center gap-4"
              >
                <div className="text-4xl">🇺🇸</div>
                <h3 className="text-xl font-semibold text-white">English</h3>
                <p className="text-slate-400 text-sm">Professional Mode</p>
                <ArrowRight className="text-slate-600 group-hover:text-blue-500 transition-colors" />
              </button>

              <button 
                onClick={() => setLanguage('es')}
                className="group bg-slate-900/50 hover:bg-slate-800 border border-slate-700 hover:border-red-500 p-8 rounded-2xl transition-all flex flex-col items-center gap-4"
              >
                <div className="text-4xl">🇪🇸</div>
                <h3 className="text-xl font-semibold text-white">Español</h3>
                <p className="text-slate-400 text-sm">Modo Sin Censura</p>
                <ArrowRight className="text-slate-600 group-hover:text-red-500 transition-colors" />
              </button>
           </div>
        </div>
      </div>
    );
  }

  // Main App Translations
  const t = {
    chat: language === 'es' ? 'Chat IA' : 'AI Chatbot',
    image: language === 'es' ? 'Estudio Imagen' : 'Image Studio',
    video: language === 'es' ? 'Video Veo' : 'Veo Video',
    analyze: language === 'es' ? 'Análisis Media' : 'Media Analysis',
    account: language === 'es' ? 'Configuración' : 'Account Settings',
    pro: language === 'es' ? 'SIN CENSURA' : 'PROFESSIONAL'
  };

  const NavItem = ({ target, icon: Icon, label }: { target: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        setView(target);
        setSidebarOpen(false); 
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        view === target 
          ? 'bg-slate-800 text-white shadow-lg shadow-slate-900/20 border border-slate-700' 
          : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
      }`}
    >
      <Icon size={20} className={view === target ? 'text-red-400' : ''} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden">
      
      {/* Mobile Menu Button */}
      <button 
        className="md:hidden absolute top-4 left-4 z-50 p-2 bg-slate-800 rounded-lg"
        onClick={() => setSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 border-r border-slate-800 p-6 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col
      `}>
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-slate-800 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/20">
            <Sparkles className="text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-white">OmniMind</h1>
            <span className="text-[10px] font-bold text-red-500 bg-red-900/10 px-2 py-0.5 rounded-full border border-red-900/30 tracking-wider">
              {t.pro}
            </span>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <NavItem target={ViewState.CHAT} icon={MessageSquare} label={t.chat} />
          <NavItem target={ViewState.GENERATE_IMAGE} icon={ImageIcon} label={t.image} />
          <NavItem target={ViewState.GENERATE_VIDEO} icon={Video} label={t.video} />
          <NavItem target={ViewState.ANALYZE} icon={ScanEye} label={t.analyze} />
        </nav>

        <div className="pt-6 border-t border-slate-800 space-y-4">
           <NavItem target={ViewState.ACCOUNT} icon={Settings} label={t.account} />
           
           <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mt-2 flex items-center gap-3">
              <Globe size={16} className="text-slate-500" />
              <span className="text-sm text-slate-300">{language === 'es' ? 'Español' : 'English'}</span>
              <button onClick={() => setLanguage(null)} className="ml-auto text-xs text-blue-400 hover:underline">
                 Change
              </button>
           </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative flex flex-col h-full overflow-hidden w-full">
        <div className="h-1 w-full bg-gradient-to-r from-red-900 via-slate-800 to-red-900 opacity-50"></div>
        
        <main className="flex-1 overflow-hidden p-0 md:p-6 relative bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-opacity-5">
            <div className="h-full w-full bg-slate-900/50 backdrop-blur-sm md:rounded-2xl md:border md:border-slate-800/50 shadow-2xl overflow-hidden">
                {view === ViewState.CHAT && <ChatInterface language={language} />}
                {view === ViewState.GENERATE_IMAGE && <ImageGenerator />}
                {view === ViewState.GENERATE_VIDEO && <VideoGenerator />}
                {view === ViewState.ANALYZE && <MediaAnalyzer language={language} />}
                {view === ViewState.ACCOUNT && <AccountSettings />}
            </div>
        </main>
      </div>
    </div>
  );
}