import React from 'react';
import { Reveal } from './ui/Reveal';

interface ProblemSolutionProps {
    onReserve?: () => void;
}

export const ProblemSolution: React.FC<ProblemSolutionProps> = ({ onReserve }) => {
    return (
        <>
            {/* The Problem Section */}
            <section className="py-16 md:py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="relative order-2 md:order-1">
                            <Reveal>
                                <div className="absolute -top-4 -left-4 w-28 h-28 bg-brand-sky/10 rounded-full -z-10"></div>
                                <img
                                    src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
                                    alt="Travelers"
                                    className="rounded-3xl shadow-xl w-full object-cover h-[420px]"
                                    loading="lazy"
                                />
                            </Reveal>
                        </div>
                        <div className="order-1 md:order-2">
                            <Reveal delay={200}>
                                <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                                    When Your Stay Is Stressful, You Can’t Really Switch Off
                                </h2>
                                <p className="text-lg text-slate-600 mb-6">
                                    You deserve a stay that feels simple — not cramped, noisy, and complicated.
                                </p>
                                <ul className="space-y-4 mb-8">
                                    {[
                                        { title: 'Expensive dining:', desc: 'No kitchen means paying more to eat out.' },
                                        { title: 'Transport hassles:', desc: 'Getting around can be a mission.' },
                                        { title: 'Weak Wi‑Fi:', desc: 'Work and streaming become frustrating.' }
                                    ].map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-3">
                                            <i className="fa-regular fa-circle-xmark text-brand-coral mt-1"></i>
                                            <span className="text-slate-700"><strong>{item.title}</strong> {item.desc}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <button onClick={onReserve} className="inline-flex items-center justify-center gap-2 bg-brand-sky text-white px-6 py-3 rounded-2xl font-extrabold shadow hover:shadow-lg transition">
                                        <i className="fa-solid fa-arrow-right"></i> Check availability
                                    </button>
                                </div>
                            </Reveal>
                        </div>
                    </div>
                </div>
            </section>

            {/* The Solution / About Section - Updated to Features & Benefits Version */}
            <section id="about" className="py-24 bg-slate-50 scroll-mt-24 relative overflow-hidden">
                {/* Decorative background line */}
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <Reveal>
                        <div className="text-center mb-16 max-w-4xl mx-auto">
                            <span className="text-brand-sun font-bold tracking-widest uppercase text-xs mb-3 block">About Us</span>
                            <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#004a7c] mb-6">Affordable Stays. Flexible Terms. Pet Friendly.</h2>
                            <p className="text-xl text-slate-900 font-medium mb-6">
                                The honest choice for Contractors and Holidaymakers seeking short or long-term accommodation.
                            </p>
                            <p className="text-lg text-slate-600 leading-relaxed max-w-3xl mx-auto">
                                We built <strong>Stay On The Bay</strong> to solve a problem we saw in the market: it’s hard to find a place that is affordable, high-quality, and pet friendly. We offer a sanctuary that prioritizes peace of mind without breaking the budget.
                            </p>
                        </div>
                    </Reveal>

                    <div className="grid md:grid-cols-2 gap-8 mb-12">
                        {/* Holiday Card */}
                        <Reveal delay={100}>
                            <div className="bg-white p-10 rounded-[2rem] border-t-8 border-[#ff9f1c] shadow-lg hover:shadow-2xl transition-all duration-300 h-full flex flex-col group">
                                <div className="mb-6">
                                    <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-[#ff9f1c] text-2xl mb-4 group-hover:scale-110 transition duration-300">
                                        <i className="fa-solid fa-umbrella-beach"></i>
                                    </div>
                                    <h3 className="text-3xl font-serif font-bold text-slate-900 group-hover:text-[#ff9f1c] transition-colors">For the Holidaymaker</h3>
                                </div>
                                <ul className="space-y-5 text-slate-700 flex-grow text-lg">
                                    <li className="flex items-start gap-3">
                                        <i className="fa-solid fa-check text-[#ff9f1c] mt-1.5 shrink-0"></i>
                                        <span><strong>Relaxing Environment:</strong> A quiet atmosphere perfect for unwinding.</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <i className="fa-solid fa-check text-[#ff9f1c] mt-1.5 shrink-0"></i>
                                        <span><strong>Pet Friendly:</strong> Because it’s not a family holiday without the dog.</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <i className="fa-solid fa-check text-[#ff9f1c] mt-1.5 shrink-0"></i>
                                        <span><strong>Peace of Mind:</strong> Safe, secure, and managed by trustworthy locals.</span>
                                    </li>
                                </ul>
                            </div>
                        </Reveal>

                        {/* Contractor Card */}
                        <Reveal delay={200}>
                            <div className="bg-white p-10 rounded-[2rem] border-t-8 border-[#004a7c] shadow-lg hover:shadow-2xl transition-all duration-300 h-full flex flex-col group">
                                <div className="mb-6">
                                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-[#004a7c] text-2xl mb-4 group-hover:scale-110 transition duration-300">
                                        <i className="fa-solid fa-briefcase"></i>
                                    </div>
                                    <h3 className="text-3xl font-serif font-bold text-slate-900 group-hover:text-[#004a7c] transition-colors">For the Contractor</h3>
                                </div>
                                <ul className="space-y-5 text-slate-700 flex-grow text-lg">
                                    <li className="flex items-start gap-3">
                                        <i className="fa-solid fa-check text-[#004a7c] mt-1.5 shrink-0"></i>
                                        <span><strong>Budget-Friendly:</strong> Rates designed for the working professional.</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <i className="fa-solid fa-check text-[#004a7c] mt-1.5 shrink-0"></i>
                                        <span><strong>Flexible Terms:</strong> Short lets or long-term arrangements to suit your contract.</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <i className="fa-solid fa-check text-[#004a7c] mt-1.5 shrink-0"></i>
                                        <span><strong>Convenient Location:</strong> Get to your site easily, then come home to quiet.</span>
                                    </li>
                                </ul>
                            </div>
                        </Reveal>
                    </div>

                    <Reveal delay={300}>
                        <div className="text-center">
                            <a 
                                href="#gallery" 
                                className="inline-flex items-center justify-center gap-2 bg-[#004a7c] text-white px-10 py-5 rounded-2xl font-extrabold hover:bg-slate-800 transition shadow-xl hover:-translate-y-1 text-lg"
                            >
                                <i className="fa-regular fa-images"></i> View Our Rooms
                            </a>
                        </div>
                    </Reveal>
                </div>
            </section>
        </>
    );
};