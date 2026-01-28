import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

interface LogoGeneratorProps {
    onClose: () => void;
    onLogoGenerated?: (url: string) => void;
}

export const LogoGenerator: React.FC<LogoGeneratorProps> = ({ onClose, onLogoGenerated }) => {
    const [loading, setLoading] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState("Generate a professional, artistic logo for 'Stay on the Bay' guest house. The style should be watercolor on a white background, featuring a vibrant skyline silhouette of a coastal city (Gqeberha) with a lighthouse. Use colors like bright blue, turquoise, purple, orange, and yellow, splashed like ink. Below the skyline, the text 'Stay on the Bay' is written in a flowing, elegant, black handwritten script font. Minimalist, clean, high resolution, circular composition.");

    const handleGenerate = async () => {
        setLoading(true);
        try {
            // Check/Request API Key for high-quality image generation
            if ((window as any).aistudio && !await (window as any).aistudio.hasSelectedApiKey()) {
                await (window as any).aistudio.openSelectKey();
            }

            // Initialize client with the (potentially newly selected) key
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const response = await ai.models.generateContent({
                model: 'gemini-3-pro-image-preview',
                contents: {
                    parts: [
                        { text: prompt }
                    ]
                },
                config: {
                    imageConfig: {
                        aspectRatio: "1:1", // Square for logo icon
                        imageSize: "1K"
                    }
                }
            });

            // Extract image
            if (response.candidates && response.candidates[0].content.parts) {
                for (const part of response.candidates[0].content.parts) {
                    if (part.inlineData) {
                        const imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                        setGeneratedImage(imageUrl);
                        if (onLogoGenerated) {
                            onLogoGenerated(imageUrl);
                        }
                        break;
                    }
                }
            }

        } catch (error) {
            console.error("Logo generation failed:", error);
            alert("Failed to generate logo. Please try again. (Note: This requires a paid API key via the billing selection).");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[1300] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
                
                {/* Header */}
                <div className="bg-slate-50 border-b border-slate-100 p-6 flex justify-between items-center shrink-0">
                    <div>
                        <h3 className="text-xl font-extrabold text-slate-900">Logo Generator</h3>
                        <p className="text-sm text-slate-500">Create a watercolor brand asset using AI</p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 transition">
                        <i className="fa-solid fa-xmark text-slate-500"></i>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto">
                    {/* Prompt Input */}
                    <div className="mb-6">
                        <label className="block text-sm font-extrabold text-slate-700 mb-2">
                            Prompt Description
                        </label>
                        <textarea 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            rows={4}
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky resize-none"
                            placeholder="Describe your logo..."
                        />
                    </div>

                    <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl min-h-[300px] flex items-center justify-center relative overflow-hidden group">
                        {loading ? (
                            <div className="text-center">
                                <div className="w-12 h-12 border-4 border-brand-sky border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-slate-600 font-semibold animate-pulse">Painting your skyline...</p>
                            </div>
                        ) : generatedImage ? (
                            <>
                                <img src={generatedImage} alt="Generated Logo" className="w-full h-full object-contain" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                                    <a href={generatedImage} download="stay-on-the-bay-logo.png" className="bg-white text-slate-900 px-4 py-2 rounded-xl font-bold shadow-lg hover:bg-brand-sky hover:text-white transition">
                                        <i className="fa-solid fa-download mr-2"></i> Download
                                    </a>
                                </div>
                            </>
                        ) : (
                            <div className="text-center p-8 opacity-60">
                                <i className="fa-solid fa-paintbrush text-4xl text-slate-300 mb-3"></i>
                                <p className="text-slate-500">Ready to generate.</p>
                            </div>
                        )}
                    </div>
                    
                    {!loading && (
                        <div className="mt-6">
                             {!generatedImage ? (
                                <button 
                                    onClick={handleGenerate}
                                    className="w-full py-4 bg-gradient-to-r from-brand-sky to-brand-coral text-white font-extrabold rounded-2xl shadow-xl hover:shadow-2xl hover:brightness-110 transition transform hover:-translate-y-0.5"
                                >
                                    <i className="fa-solid fa-wand-magic-sparkles mr-2"></i> Generate Logo
                                </button>
                             ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={handleGenerate}
                                        className="py-3 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition"
                                    >
                                        Try Again
                                    </button>
                                    <button 
                                        onClick={onClose}
                                        className="flex items-center justify-center py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition"
                                    >
                                        Use This Logo
                                    </button>
                                </div>
                             )}
                             <p className="text-xs text-center text-slate-400 mt-4">
                                Uses Gemini 3 Pro Image Model. Requires API Key selection.
                             </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};