import React, { useState, useEffect } from 'react';

interface NavbarProps {
    logoUrl?: string | null;
    onReserveClick?: () => void;
    onContractorClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ logoUrl, onReserveClick, onContractorClick }) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [imgSrc, setImgSrc] = useState<string | undefined>(logoUrl || undefined);

    useEffect(() => {
        setImgSrc(logoUrl || undefined);
    }, [logoUrl]);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 18);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        const element = document.querySelector(href);
        if (element) {
            // Calculate position with offset for fixed navbar
            const navHeight = 80; // approximate navbar height
            const elementPosition = element.getBoundingClientRect().top + window.scrollY;
            const offsetPosition = elementPosition - navHeight;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
            
            // Update URL hash without triggering a jump
            window.history.pushState(null, '', href);
        }
        
        if (isMobileMenuOpen) {
            setIsMobileMenuOpen(false);
        }
    };

    const handleError = () => {
        setImgSrc(undefined);
    };

    const navLinks = [
        { name: 'About', href: '#about' },
        { name: 'Gallery', href: '#gallery' },
        { name: 'Amenities', href: '#amenities' },
        { name: 'Reviews', href: '#reviews' },
    ];

    return (
        <nav className={`fixed w-full z-50 transition-all duration-300 border-b border-white/40 ${isScrolled ? 'bg-white/96 shadow-lg' : 'bg-white/92 backdrop-blur-md'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <button onClick={scrollToTop} className="flex-shrink-0 flex items-center cursor-pointer group" aria-label="Back to top">
                        {imgSrc ? (
                            <div className="relative h-16 w-auto aspect-[3/2] overflow-visible group-hover:scale-105 transition duration-300 flex items-center">
                                <img 
                                    src={imgSrc} 
                                    onError={handleError}
                                    alt="Stay on the Bay" 
                                    className="h-full w-full object-contain" 
                                />
                            </div>
                        ) : (
                            <span className="font-serif text-2xl font-bold text-slate-900">
                                Stay on the Bay<span className="text-brand-coral">.</span>
                            </span>
                        )}
                    </button>

                    <div className="hidden md:flex space-x-7 items-center">
                        {navLinks.map((link) => (
                            <a
                                key={link.name}
                                href={link.href}
                                onClick={(e) => handleLinkClick(e, link.href)}
                                className="text-slate-700 hover:text-brand-sky font-semibold transition"
                            >
                                {link.name}
                            </a>
                        ))}
                        <div className="flex items-center gap-2">
                             <button onClick={onContractorClick} className="inline-flex items-center justify-center gap-2 bg-brand-ink hover:bg-slate-800 text-white px-5 py-2.5 rounded-full font-bold transition shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                                <i className="fa-solid fa-briefcase"></i> Contractors
                            </button>
                            <button onClick={onReserveClick} className="inline-flex items-center justify-center gap-2 bg-brand-sky hover:brightness-95 text-white px-6 py-2.5 rounded-full font-extrabold transition shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                                <i className="fa-solid fa-calendar-check"></i> Book Your Stay
                            </button>
                        </div>
                    </div>

                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="text-slate-800 hover:text-brand-sky focus:outline-none p-2"
                        >
                            <i className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-2xl`}></i>
                        </button>
                    </div>
                </div>
            </div>

            {isMobileMenuOpen && (
                <div className="md:hidden bg-white border-t border-slate-100 absolute w-full shadow-lg">
                    <div className="px-4 pt-2 pb-6 space-y-1">
                        {navLinks.map((link) => (
                            <a
                                key={link.name}
                                href={link.href}
                                onClick={(e) => handleLinkClick(e, link.href)}
                                className="block px-3 py-3 text-base font-semibold text-slate-700 hover:text-brand-sky hover:bg-slate-50 rounded-md"
                            >
                                {link.name}
                            </a>
                        ))}
                        <button
                            onClick={() => { setIsMobileMenuOpen(false); if(onContractorClick) onContractorClick(); }}
                            className="w-full mt-3 text-center bg-brand-ink text-white hover:bg-slate-800 px-3 py-3 rounded-xl font-bold transition shadow-md"
                        >
                            Contractor / Corporate
                        </button>
                        <button
                            onClick={() => { setIsMobileMenuOpen(false); if(onReserveClick) onReserveClick(); }}
                            className="w-full mt-3 text-center bg-brand-sky text-white px-3 py-3 rounded-xl font-extrabold shadow"
                        >
                            Book Your Stay
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
};