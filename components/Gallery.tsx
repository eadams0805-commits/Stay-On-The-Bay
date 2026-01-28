
import React, { useState } from 'react';
import { Reveal } from './ui/Reveal';

const GALLERY_ITEMS = [
    {
        src: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
        thumb: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80",
        caption: "Comfortable bedrooms for a good rest",
        title: "Good rest",
        desc: "Quiet rooms and calm nights."
    },
    {
        src: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1600&q=80",
        thumb: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        caption: "Fully equipped kitchen: everything you need",
        title: "Equipped with everything you need",
        desc: "Cook, braai, and save on dining out."
    },
    {
        src: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1600&q=80",
        thumb: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1200&q=80",
        caption: "Dedicated workspace with fast Wi-Fi and coffee spot",
        title: "Remote Work Ready",
        desc: "Work comfortably with reliable internet."
    },
    {
        src: "https://images.unsplash.com/photo-1599696803029-21b22570077c?auto=format&fit=crop&w=1600&q=80",
        thumb: "https://images.unsplash.com/photo-1599696803029-21b22570077c?auto=format&fit=crop&w=1200&q=80",
        caption: "Relax outside with a private braai area",
        title: "Outdoor Patio Braai Ready",
        desc: "Undercover patio & braai facilities."
    }
];

interface GalleryProps {
    onReserve?: () => void;
}

export const Gallery: React.FC<GalleryProps> = ({ onReserve }) => {
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentImage, setCurrentImage] = useState<{ src: string, caption: string } | null>(null);

    const openLightbox = (src: string, caption: string) => {
        setCurrentImage({ src, caption });
        setLightboxOpen(true);
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        setLightboxOpen(false);
        setCurrentImage(null);
        document.body.style.overflow = '';
    };

    return (
        <section id="gallery" className="py-16 bg-white scroll-mt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8">
                        <div className="max-w-2xl">
                            <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">A Quick Look Around</h2>
                            <p className="text-slate-600">Bright, clean, and relaxed — the kind of space guests describe as “<strong>home away from home</strong>.”</p>
                        </div>
                        <button onClick={onReserve} className="inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-extrabold hover:bg-slate-800 transition shadow">
                            <i className="fa-solid fa-calendar-check"></i> Reserve your dates
                        </button>
                    </div>
                </Reveal>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {GALLERY_ITEMS.map((item, idx) => (
                        <Reveal key={idx} delay={idx * 100}>
                            <button
                                onClick={() => openLightbox(item.src, item.caption)}
                                className="w-full group rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition text-left"
                            >
                                <img
                                    className="h-52 w-full object-cover group-hover:scale-[1.02] transition"
                                    src={item.thumb}
                                    alt={item.title}
                                    loading="lazy"
                                />
                                <div className="p-4">
                                    <p className="font-extrabold text-slate-900">{item.title}</p>
                                    <p className="text-sm text-slate-600">{item.desc}</p>
                                </div>
                            </button>
                        </Reveal>
                    ))}
                </div>

                {lightboxOpen && currentImage && (
                    <div className="fixed inset-0 z-[1100]" aria-hidden="true">
                        <div className="absolute inset-0 bg-black/70" onClick={closeLightbox}></div>
                        <div className="relative min-h-full flex items-center justify-center p-4">
                            <figure className="w-full max-w-4xl">
                                <img src={currentImage.src} className="w-full max-h-[78vh] object-contain rounded-3xl shadow-2xl bg-black" alt="Gallery detail" />
                                <figcaption className="text-white/90 text-sm mt-3 text-center">{currentImage.caption}</figcaption>
                                <div className="mt-3 flex justify-end">
                                    <button onClick={closeLightbox} className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-extrabold">
                                        Close
                                    </button>
                                </div>
                            </figure>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};
