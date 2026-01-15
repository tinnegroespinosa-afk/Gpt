import React, { useState } from 'react';
import { ImageSize } from '../types';
import { generateImage } from '../services/geminiService';
import { Image as ImageIcon, Download, Loader2, Wand2 } from 'lucide-react';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  const [isLoading, setIsLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsLoading(true);
    try {
      const url = await generateImage(prompt, size);
      setImageUrl(url);
    } catch (error) {
      alert("Failed to generate image.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-8 p-6">
      {/* Controls */}
      <div className="w-full lg:w-96 flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 mb-2 flex items-center gap-2">
            <ImageIcon className="text-emerald-500" />
            Image Studio
          </h2>
          <p className="text-slate-400 text-sm">Create stunning visuals with Gemini Nano Banana Pro.</p>
        </div>

        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city on Mars..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-emerald-500/50 outline-none h-32 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Resolution</label>
            <div className="grid grid-cols-3 gap-2">
              {[ImageSize.SIZE_1K, ImageSize.SIZE_2K, ImageSize.SIZE_4K].map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`py-2 px-3 rounded-lg text-sm border font-medium transition-all ${
                    size === s
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg font-bold text-white shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/40 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 transition-all"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 size={18} />}
            Generate
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="flex-1 bg-black/40 rounded-2xl border border-slate-800 flex items-center justify-center p-4 relative overflow-hidden group">
        {imageUrl ? (
          <>
            <img 
              src={imageUrl} 
              alt="Generated" 
              className="max-w-full max-h-full object-contain shadow-2xl rounded-lg" 
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <a 
                href={imageUrl} 
                download={`gemini-${Date.now()}.png`}
                className="bg-white text-black px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <Download size={20} />
                Download Image
              </a>
            </div>
          </>
        ) : (
          <div className="text-center p-8">
            {isLoading ? (
               <div className="flex flex-col items-center gap-4">
                 <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
                 <p className="text-slate-500 animate-pulse">Synthesizing pixels...</p>
               </div>
            ) : (
              <>
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
                  <ImageIcon size={32} />
                </div>
                <p className="text-slate-500">Enter a prompt to start creating.</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};