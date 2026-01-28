
import React, { useState, useEffect } from 'react';

interface FooterProps {
    onOpenAdmin?: () => void;
    logoUrl?: string | null;
    contact?: {
        email: string;
        phone: string;
        address: string;
    };
}

const FORMSPREE_URL = 'https://formspree.io/f/mzdpboea';
const WHATSAPP_LINK = 'https://wa.me/27683821846';

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin, logoUrl, contact }) => {
    const [imgSrc, setImgSrc] = useState<string | undefined>(logoUrl || undefined);
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [showBackToTop, setShowBackToTop] = useState(false);

    // Default contact info if not provided via props
    const contactInfo = contact || {
        email: "stayonthebay89@gmail.com",
        phone: "+27 73 280 6058",
        address: "Bluewater Bay, Gqeberha"
    };

    useEffect(() => {
        setImgSrc(logoUrl || undefined);
    }, [logoUrl]);

    useEffect(() => {
        const handleScroll = () => {
            setShowBackToTop(window.scrollY > 400);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleError = () => {
        setImgSrc(undefined);
    };

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setStatus('loading');
        try {
            const response = await fetch(FORMSPREE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({ email, message: 'New Newsletter Subscription / Contact Request from Footer' })
            });

            if (response.ok) {
                setStatus('success');
                setEmail('');
                setTimeout(() => setStatus('idle'), 5000);
            } else {
                setStatus('error');
            }
        } catch (error) {
            setStatus('error');
        }
    };

    return (
        <footer className="bg-brand-ink text-slate-300 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-4 gap-12 mb-12 border-b border-white/10 pb-12">
                    <div className="col-span-1 md:col-span-2">
                        {imgSrc ? (
                            <div className="mb-6">
                                <img 
                                    src={imgSrc} 
                                    alt="Stay on the Bay" 
                                    onError={handleError}
                                    className="h-28 w-auto object-contain hover:scale-105 transition duration-300" 
                                />
                            </div>
                        ) : (
                            <span className="font-serif text-2xl font-bold text-white block mb-4">Stay on the Bay<span className="text-brand-coral">.</span></span>
                        )}
                        <p className="mb-6 max-w-sm text-slate-400 leading-relaxed text-sm">Your clean, peaceful, pet‑friendly home base in Bluewater Bay. Perfect for family breaks and professional travel alike.</p>
                        
                        <div className="flex gap-4">
                            <a href="https://www.facebook.com/share/1KTQ2z1qRo/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition" aria-label="Facebook"><i className="fa-brands fa-facebook"></i></a>
                            <a href="https://www.instagram.com/stay_p.e?igsh=MXU0MXZpcHlzejBybA==" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
                            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-green-400 hover:bg-white/10 transition" aria-label="WhatsApp"><i className="fa-brands fa-whatsapp"></i></a>
                            <a href="#" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-sky-500 hover:bg-white/10 transition" aria-label="LinkedIn"><i className="fa-brands fa-linkedin"></i></a>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-white font-extrabold mb-6 text-sm uppercase tracking-widest">Contact & Help</h4>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-center gap-3">
                                <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-white transition group">
                                    <div className="w-6 h-6 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center group-hover:bg-green-500 group-hover:text-white transition">
                                        <i className="fa-brands fa-whatsapp text-xs"></i>
                                    </div>
                                    <span>Chat with Edwin</span>
                                </a>
                            </li>
                            <li className="flex items-center gap-3"><i className="fa-solid fa-phone text-brand-sky"></i> {contactInfo.phone}</li>
                            <li className="flex items-center gap-3"><i className="fa-solid fa-envelope text-brand-sky"></i> {contactInfo.email}</li>
                            <li className="flex items-center gap-3"><i className="fa-solid fa-location-dot text-brand-sky"></i> {contactInfo.address}</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-white font-extrabold mb-6 text-sm uppercase tracking-widest">Stay Informed</h4>
                        <p className="text-xs text-slate-400 mb-4">Leave your email for special offers and availability updates.</p>
                        <form onSubmit={handleSubscribe} className="space-y-2">
                            <div className="relative">
                                <input 
                                    type="email" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com" 
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-sky outline-none transition"
                                    required
                                />
                                <button 
                                    disabled={status === 'loading'}
                                    className="absolute right-2 top-2 bottom-2 bg-brand-sky hover:brightness-110 text-white px-3 rounded-lg text-xs font-bold transition disabled:opacity-50">
                                    {status === 'loading' ? <i className="fa-solid fa-circle-notch animate-spin"></i> : 'Join'}
                                </button>
                            </div>
                            {status === 'success' && <p className="text-[10px] text-emerald-400 font-bold animate-pulse">Thanks! We've received your request.</p>}
                            {status === 'error' && <p className="text-[10px] text-brand-coral font-bold">Oops! Try again later.</p>}
                        </form>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
                    <p>&copy; {new Date().getFullYear()} Stay on the Bay. All rights reserved.</p>
                    <div className="flex gap-6 items-center">
                        <button onClick={scrollToTop} className="hover:text-white transition flex items-center gap-1">
                            Back to Top <i className="fa-solid fa-arrow-up"></i>
                        </button>
                        <a href="#" className="hover:text-white transition">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition">Terms of Stay</a>
                        {onOpenAdmin && (
                            <button onClick={onOpenAdmin} className="text-slate-700 hover:text-brand-sky transition uppercase font-black tracking-tighter">
                                OWNER ADMIN
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Floating WhatsApp Live Chat Button */}
            <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full p-4 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 group border border-white/20"
                aria-label="Chat with Host on WhatsApp"
            >
                <i className="fa-brands fa-whatsapp text-2xl"></i>
                <span className="font-bold max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out whitespace-nowrap">Chat with Host</span>
            </a>

            {/* Back to Top Floating Button */}
            <button
                onClick={scrollToTop}
                className={`fixed bottom-6 left-6 z-40 bg-white text-slate-900 rounded-full w-12 h-12 flex items-center justify-center shadow-lg hover:shadow-xl hover:bg-slate-50 transition-all duration-300 transform border border-slate-200 ${showBackToTop ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}
                aria-label="Back to top"
            >
                <i className="fa-solid fa-arrow-up text-lg"></i>
            </button>
        </footer>
    );
};
