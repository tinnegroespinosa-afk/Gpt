import React, { useState, useEffect } from 'react';
import { AspectRatio } from '../types';
import { generateVideo } from '../services/geminiService';
import { Video, Film, AlertTriangle, Loader2, Upload, Info, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

export const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE);
  const [isLoading, setIsLoading] = useState(false);
  const [resultVideoUrl, setResultVideoUrl] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [startImage, setStartImage] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if (window.aistudio && window.aistudio.hasSelectedApiKey) {
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(selected);
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success as per instructions
      setHasApiKey(true);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStartImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt && !startImage) return;
    
    setIsLoading(true);
    setResultVideoUrl(null);
    try {
      const url = await generateVideo(prompt, aspectRatio, startImage || undefined);
      setResultVideoUrl(url);
    } catch (error) {
      console.error(error);
      alert("Video generation failed. Ensure your API key has access to Veo.");
      // If error suggests missing key (usually 404 or 403 in specific ways), we could prompt to reselect, 
      // but simplistic alert is safer for now.
    } finally {
      setIsLoading(false);
    }
  };

  const applyExample = (text: string) => {
    setPrompt(text);
  };

  if (!hasApiKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6">
        <div className="bg-yellow-500/10 p-4 rounded-full">
          <AlertTriangle className="text-yellow-500 w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-100">Paid API Key Required</h2>
        <p className="text-slate-400 max-w-md">
          To use the Veo video generation model, you must select a paid API key from a Google Cloud Project with billing enabled.
        </p>
        <div className="flex flex-col gap-4">
          <button
            onClick={handleSelectKey}
            className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg font-semibold transition-colors"
          >
            Select API Key
          </button>
          <a
            href="https://ai.google.dev/gemini-api/docs/billing"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-400 hover:underline"
          >
            Read Billing Documentation
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 p-6 overflow-y-auto">
      <div className="flex-1 flex flex-col gap-6 max-w-xl">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 mb-2 flex items-center gap-2">
            <Video className="text-pink-500" />
            Veo Video Studio
          </h2>
          <p className="text-slate-400">Generate high-quality videos from text or animate images.</p>
        </div>

        <div className="space-y-4 bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-slate-300">Prompt</label>
              <button 
                onClick={() => setShowGuide(!showGuide)}
                className="text-xs flex items-center gap-1 text-pink-400 hover:text-pink-300 transition-colors"
              >
                <Sparkles size={12} />
                {showGuide ? 'Hide Cinematic Guide' : 'Cinematic Guide'}
                {showGuide ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>
            
            {/* Cinematic Guide Accordion */}
            {showGuide && (
              <div className="mb-4 bg-slate-900/80 border border-pink-500/20 rounded-lg p-4 text-sm space-y-3 animate-in fade-in slide-in-from-top-2">
                <div>
                  <h4 className="font-semibold text-pink-200 mb-1 flex items-center gap-2">
                    <Film size={14} /> Formula for Cinematic Results:
                  </h4>
                  <p className="text-slate-400 text-xs font-mono bg-black/30 p-2 rounded border border-slate-800">
                    [Subject + Action] + [Environment/Lighting] + [Camera Movement] + [Film Style]
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div className="bg-slate-800 p-2 rounded">
                    <span className="font-bold text-pink-400 block mb-1">Camera:</span>
                    "Drone shot", "Dolly in", "Low angle", "Close up", "Slow motion"
                  </div>
                  <div className="bg-slate-800 p-2 rounded">
                    <span className="font-bold text-pink-400 block mb-1">Lighting:</span>
                    "Golden hour", "Neon noir", "Cinematic lighting", "Volumetric fog"
                  </div>
                  <div className="bg-slate-800 p-2 rounded">
                    <span className="font-bold text-pink-400 block mb-1">Style:</span>
                    "35mm film grain", "Photorealistic", "4k", "Blade Runner style"
                  </div>
                  <div className="bg-slate-800 p-2 rounded flex flex-col justify-center">
                    <button 
                      onClick={() => applyExample("A cyberpunk detective walking in rain, neon lights reflection, 35mm film grain, shallow depth of field, cinematic lighting, slow motion.")}
                      className="text-blue-400 hover:underline text-left"
                    >
                      Click to apply example prompt
                    </button>
                  </div>
                </div>
              </div>
            )}

            <textarea
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-pink-500/50 outline-none h-32 resize-none leading-relaxed"
              placeholder="Describe your video in detail. E.g: A cinematic drone shot of a futuristic city at sunset, 4k resolution..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-300 mb-2">Starting Image (Optional)</label>
             <div className="relative">
               <input 
                 type="file" 
                 accept="image/*" 
                 onChange={handleImageUpload}
                 className="hidden" 
                 id="veo-image-upload"
               />
               <label 
                 htmlFor="veo-image-upload"
                 className="flex items-center gap-3 w-full bg-slate-900 border border-slate-700 border-dashed rounded-lg p-3 cursor-pointer hover:bg-slate-800 transition-colors"
               >
                 <div className="bg-slate-800 p-2 rounded">
                    <Upload size={18} className="text-slate-400" />
                 </div>
                 <span className="text-sm text-slate-400 truncate">
                   {startImage ? 'Image selected (Click to change)' : 'Upload an image to animate'}
                 </span>
               </label>
             </div>
             {startImage && (
               <div className="mt-2 h-32 w-full rounded-lg bg-slate-900 overflow-hidden relative border border-slate-700">
                 <img src={startImage} alt="Start" className="h-full w-full object-contain" />
                 <button 
                  onClick={() => setStartImage(null)}
                  className="absolute top-1 right-1 bg-black/50 hover:bg-red-500/80 text-white rounded-full p-1"
                 >
                   X
                 </button>
               </div>
             )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Aspect Ratio</label>
            <div className="flex gap-4">
              <button
                onClick={() => setAspectRatio(AspectRatio.LANDSCAPE)}
                className={`flex-1 py-2 px-4 rounded-lg border text-sm transition-all ${
                  aspectRatio === AspectRatio.LANDSCAPE
                    ? 'bg-pink-600 border-pink-500 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                16:9 Landscape
              </button>
              <button
                onClick={() => setAspectRatio(AspectRatio.PORTRAIT)}
                className={`flex-1 py-2 px-4 rounded-lg border text-sm transition-all ${
                  aspectRatio === AspectRatio.PORTRAIT
                    ? 'bg-pink-600 border-pink-500 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                9:16 Portrait
              </button>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading || (!prompt && !startImage)}
            className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded-lg font-bold text-white shadow-lg shadow-pink-900/20 hover:shadow-pink-900/40 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 transition-all"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Film size={20} />}
            {isLoading ? 'Generating (this may take a minute)...' : 'Generate Video'}
          </button>
        </div>
      </div>

      <div className="flex-1 bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center relative min-h-[400px]">
        {resultVideoUrl ? (
          <video 
            src={resultVideoUrl} 
            controls 
            autoPlay 
            loop 
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="text-center p-8">
            {isLoading ? (
               <div className="flex flex-col items-center gap-4">
                 <Loader2 className="w-12 h-12 text-pink-500 animate-spin" />
                 <p className="text-slate-400 animate-pulse">Creating your masterpiece...</p>
                 <p className="text-xs text-slate-600">Please wait, Veo is processing.</p>
               </div>
            ) : (
              <>
                <Film className="w-16 h-16 text-slate-800 mx-auto mb-4" />
                <p className="text-slate-600">Your generated video will appear here.</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};