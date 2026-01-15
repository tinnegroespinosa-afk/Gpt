import React, { useState } from 'react';
import { analyzeMedia } from '../services/geminiService';
import { ScanEye, Upload, FileVideo, FileImage, Loader2 } from 'lucide-react';
import { Language } from '../types';

interface MediaAnalyzerProps {
    language: Language;
}

export const MediaAnalyzer: React.FC<MediaAnalyzerProps> = ({ language }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selected);
      setAnalysis('');
    }
  };

  const handleAnalyze = async () => {
    if (!file || !preview) return;
    setIsLoading(true);
    try {
      const result = await analyzeMedia(prompt, preview, file.type, language);
      setAnalysis(result || "No analysis returned.");
    } catch (error) {
      setAnalysis(language === 'es' ? "Error analizando medios." : "Error analyzing media.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-100 mb-2 flex items-center gap-2">
          <ScanEye className="text-orange-500" />
          {language === 'es' ? 'Inteligencia Visual' : 'Visual Intelligence'}
        </h2>
        <p className="text-slate-400">
            {language === 'es' ? 'Análisis forense de imágenes y video.' : 'Forensic analysis of images and video frames.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
        {/* Upload Section */}
        <div className="flex flex-col gap-6">
          <div className="flex-1 bg-slate-800/30 border-2 border-dashed border-slate-700 rounded-2xl hover:bg-slate-800/50 transition-colors relative">
            <input
              type="file"
              accept="image/*,video/mp4,video/quicktime"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
              {preview ? (
                 file?.type.startsWith('video') ? (
                    <video src={preview} className="max-h-full max-w-full rounded-lg shadow-lg" controls />
                 ) : (
                    <img src={preview} className="max-h-full max-w-full rounded-lg shadow-lg object-contain" alt="Preview" />
                 )
              ) : (
                <>
                  <div className="bg-slate-800 p-4 rounded-full mb-4">
                    <Upload size={32} className="text-slate-500" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-300">
                    {language === 'es' ? 'Arrastrar archivo o clic para subir' : 'Drop file here or click to upload'}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">PNG, JPG, MP4</p>
                </>
              )}
            </div>
            {preview && (
              <button 
                onClick={(e) => {
                    e.preventDefault(); 
                    setFile(null); 
                    setPreview(null);
                    setAnalysis('');
                }}
                className="absolute top-2 right-2 z-20 bg-slate-900/80 text-white p-2 rounded-full hover:bg-red-500/80 transition-colors"
              >
                X
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3">
             <label className="text-sm font-medium text-slate-400">
                {language === 'es' ? 'Consulta sobre el archivo' : 'Question about the media'}
             </label>
             <div className="flex gap-2">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={language === 'es' ? "Describa lo que sucede..." : "Describe the scene..."}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:ring-2 focus:ring-orange-500/50 outline-none"
                />
                <button
                    onClick={handleAnalyze}
                    disabled={!file || isLoading}
                    className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-lg font-semibold disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                    {isLoading ? <Loader2 className="animate-spin" /> : <ScanEye size={18} />}
                    {language === 'es' ? 'Analizar' : 'Analyze'}
                </button>
             </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 overflow-y-auto">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
                {language === 'es' ? 'Resultado' : 'Analysis Result'}
            </h3>
            {isLoading ? (
                <div className="space-y-3 animate-pulse">
                    <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                    <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                </div>
            ) : analysis ? (
                <p className="text-slate-300 leading-loose whitespace-pre-wrap">{analysis}</p>
            ) : (
                <p className="text-slate-600 italic">
                    {language === 'es' ? 'El análisis aparecerá aquí.' : 'Analysis will appear here after processing.'}
                </p>
            )}
        </div>
      </div>
    </div>
  );
};