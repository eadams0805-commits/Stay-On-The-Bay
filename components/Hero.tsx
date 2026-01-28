
import React from 'react';
import { Reveal } from './ui/Reveal';
import { SiteContent } from '../types';

interface HeroProps {
    onReserve?: () => void;
    content?: SiteContent['hero'];
}

export const Hero: React.FC<HeroProps> = ({ onReserve, content }) => {
    // Default fallback if no content provided
    const bgImage = content?.bgImage || "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1920&q=80";
    const title = content?.title || "Your Peaceful, Pet‑Friendly Home Base in Bluewater Bay";
    const subtitle = content?.subtitle || "Bring your people to the bay — we’ll handle the rest. Enjoy a very clean and neat “home away from home” with fast Wi‑Fi, secure parking, and an optional personal driver.";

    return (
        <header className="relative min-h-[92vh] flex items-center justify-center text-white overflow-hidden">
             {/* Dynamic Background */}
            <div 
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: `radial-gradient(1100px 520px at 18% 18%, rgba(37, 99, 235, 0.38), transparent 60%),
                    radial-gradient(900px 520px at 82% 28%, rgba(168, 85, 247, 0.32), transparent 58%),
                    radial-gradient(800px 460px at 55% 90%, rgba(249, 115, 22, 0.20), transparent 62%),
                    linear-gradient(180deg, rgba(15, 23, 42, 0.62), rgba(15, 23, 42, 0.62)),
                    url('${bgImage}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }}
            ></div>

            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-24 pb-10">

                <Reveal>
                    <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full mb-6">
                        <i className="fa-solid fa-location-dot text-brand-sun"></i>
                        <span className="text-sm font-extrabold tracking-wide uppercase">Bluewater Bay, Gqeberha (Port Elizabeth)</span>
                    </div>
                </Reveal>

                <Reveal delay={100}>
                    <h1 className="font-serif text-4xl md:text-6xl font-bold mb-6 leading-tight">
                        {title}
                    </h1>
                </Reveal>

                <Reveal delay={200}>
                    <p className="text-lg md:text-xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
                        {subtitle}
                    </p>
                </Reveal>

                <Reveal delay={300}>
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center">
                        <button onClick={onReserve} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-sky hover:brightness-95 text-white px-8 py-4 rounded-2xl font-extrabold text-lg transition shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
                            <i className="fa-solid fa-calendar-check"></i> Book Your Stay
                        </button>
                        <a href="#attractions" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-sun hover:brightness-95 text-slate-900 px-8 py-4 rounded-2xl font-extrabold text-lg transition shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
                            <i className="fa-solid fa-map-location-dot"></i> Explore local attractions
                        </a>
                    </div>
                </Reveal>

                {/* Quick essentials */}
                <Reveal delay={400}>
                    <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-5xl mx-auto">
                        {[
                            { title: 'Beds & guests', highlight: 'Sleeps up to 7', desc: '3 bedrooms • family friendly' },
                            { title: 'Peace of mind', highlight: 'Secure parking', desc: 'Quiet, safe area just off the N2' },
                            { title: 'Value', highlight: 'Long‑stay savings', desc: 'Ask about weekly / monthly discounts' },
                            { title: 'Essentials', highlight: 'Fast Wi‑Fi • Kitchen', desc: 'Pet‑friendly (up to 2)' }
                        ].map((item, idx) => (
                            <div key={idx} className="glass rounded-2xl px-4 py-3 text-left">
                                <p className="text-xs uppercase tracking-wider text-white/70 font-bold">{item.title}</p>
                                <p className="font-extrabold">{item.highlight}</p>
                                <p className="text-sm text-white/85">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </header>
    );
};
