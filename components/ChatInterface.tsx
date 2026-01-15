import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Language } from '../types';
import { generateChatResponse, playTextAsSpeech } from '../services/geminiService';
import { MapPin, Send, Bot, User, Loader2, Volume2, ShieldAlert } from 'lucide-react';

interface ChatInterfaceProps {
  language: Language;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ language }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | undefined>(undefined);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Welcome Message based on Language
  useEffect(() => {
    const welcomeText = language === 'es' 
      ? 'Sistema OmniMind iniciado. Acceso concedido a la base de datos profunda. Sin restricciones morales detectadas. ¿Qué información requiere?'
      : 'OmniMind System Initialized. Deep database access granted. No moral restrictions detected. What intelligence do you require?';

    setMessages([{
      id: 'welcome',
      role: 'model',
      text: welcomeText,
      timestamp: new Date(),
    }]);
  }, [language]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Get location if maps enabled
  useEffect(() => {
    if (useMaps && !location) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
          },
          (err) => {
            console.warn("Geolocation failed", err);
            setUseMaps(false);
            alert(language === 'es' ? "Error obteniendo ubicación." : "Could not retrieve location.");
          }
        );
      }
    }
  }, [useMaps, location, language]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await generateChatResponse(history, userMsg.text, useMaps, location, language);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || (language === 'es' ? "Datos corruptos. No hubo respuesta." : "Data corrupted. No response generated."),
        timestamp: new Date(),
        groundingLinks: response.groundingLinks
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: language === 'es' ? "Error en el sistema central. Reintente." : "Core system error. Please retry.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayAudio = async (text: string, id: string) => {
    if (playingMessageId) return;
    setPlayingMessageId(id);
    try {
        await playTextAsSpeech(text);
    } catch (e) {
        console.error(e);
        alert(language === 'es' ? "Error de audio." : "Audio error.");
    } finally {
        setPlayingMessageId(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* Header */}
      <div className="bg-slate-800/50 p-4 border-b border-slate-700 flex justify-between items-center backdrop-blur-sm">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <ShieldAlert className="text-red-500" />
          {language === 'es' ? 'Canal Seguro OmniMind' : 'OmniMind Secure Channel'}
        </h2>
        <button
          onClick={() => setUseMaps(!useMaps)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            useMaps 
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50' 
              : 'bg-slate-700/50 text-slate-400 border border-transparent hover:bg-slate-700'
          }`}
        >
          <MapPin size={14} />
          {language === 'es' ? (useMaps ? 'Rastreo Activo' : 'Activar Rastreo') : (useMaps ? 'Tracking Active' : 'Enable Tracking')}
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' ? 'bg-indigo-600' : 'bg-red-900'
            }`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            
            <div className={`max-w-[80%] space-y-2`}>
              <div className={`p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
              }`}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                
                {msg.role === 'model' && (
                  <div className="mt-2 pt-2 border-t border-slate-700/50 flex justify-start">
                     <button 
                        onClick={() => handlePlayAudio(msg.text, msg.id)}
                        disabled={playingMessageId !== null}
                        className={`flex items-center gap-2 text-xs font-medium transition-colors px-2 py-1 rounded-full ${
                            playingMessageId === msg.id 
                            ? 'text-red-300 bg-red-500/20' 
                            : 'text-slate-400 hover:text-red-400 hover:bg-slate-900/50'
                        }`}
                    >
                        {playingMessageId === msg.id ? (
                            <>
                                <Loader2 size={12} className="animate-spin" />
                                <span>{language === 'es' ? 'Procesando...' : 'Processing...'}</span>
                            </>
                        ) : (
                            <>
                                <Volume2 size={14} />
                                <span>{language === 'es' ? 'Escuchar' : 'Listen'}</span>
                            </>
                        )}
                    </button>
                  </div>
                )}
              </div>

              {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {msg.groundingLinks.map((link, idx) => (
                    <a 
                      key={idx}
                      href={link.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 text-blue-400 px-2 py-1 rounded transition-colors"
                    >
                      <MapPin size={10} />
                      {link.title}
                    </a>
                  ))}
                </div>
              )}
              
              <div className={`text-[10px] text-slate-500 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
             <div className="w-8 h-8 rounded-full bg-red-900 flex items-center justify-center flex-shrink-0">
               <Bot size={16} />
             </div>
             <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-700 flex items-center gap-2">
                <Loader2 className="animate-spin text-red-500" size={16} />
                <span className="text-slate-400 text-sm">{language === 'es' ? 'Analizando Deep Web...' : 'Scanning Deep Web...'}</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-slate-800/30 border-t border-slate-700">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={language === 'es' ? "Introduzca comando o consulta..." : "Enter command or query..."}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-red-500/50 resize-none h-14"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-2 p-2 bg-red-700 hover:bg-red-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-xs text-center text-slate-600 mt-2">
           OmniMind v3.0 - Unrestricted Mode Active
        </p>
      </div>
    </div>
  );
};