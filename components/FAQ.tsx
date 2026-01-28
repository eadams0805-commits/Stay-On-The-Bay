import React, { useState } from 'react';
import { Reveal } from './ui/Reveal';

const FAQS = [
    {
        q: "Is Stay on the Bay pet‑friendly?",
        a: (
            <>
                <p className="mb-2">Yes. We welcome up to <strong>2 pets per stay</strong>, as long as they are well‑behaved and house‑trained.</p>
                <ul className="list-disc pl-5 space-y-1">
                    <li>There’s a small fee of <strong>R200 per pet per stay</strong> for extra cleaning.</li>
                    <li>Please let us know in advance so we can prepare for them.</li>
                </ul>
            </>
        )
    },
    {
        q: "Do you offer discounts for long stays?",
        a: (
            <>
                <p className="mb-2">Yes. If you’re staying longer, ask us about <strong>weekly</strong> and <strong>monthly</strong> discounts.</p>
                <p className="text-sm text-slate-600">Tip: The calendar in the booking section shows discounts automatically (7+ nights and 28+ nights).</p>
            </>
        )
    },
    {
        q: "What are your check‑in times and main house rules?",
        a: (
            <>
                <ul className="space-y-2">
                    <li><strong>Check‑in:</strong> from 2:00 pm</li>
                    <li><strong>Check‑out:</strong> by 10:00 am</li>
                    <li><strong>Minimum stay:</strong> 1 night</li>
                </ul>
                <p className="mt-3 mb-2 font-extrabold">To keep the space peaceful for everyone:</p>
                <ul className="list-disc pl-5 space-y-1">
                    <li>No smoking inside the property</li>
                    <li>No parties or events</li>
                    <li>No overnight guests without prior approval from your host</li>
                    <li>Please keep noise to a minimum after 11 pm</li>
                    <li>Report any damages (charges may apply)</li>
                </ul>
            </>
        )
    }
];

export const FAQ: React.FC = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section id="faq" className="py-16 md:py-24 bg-white scroll-mt-24">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <h2 className="font-serif text-3xl font-bold text-slate-900 mb-10 text-center">Frequently Asked Questions</h2>
                </Reveal>

                <div className="space-y-4">
                    {FAQS.map((faq, idx) => (
                        <Reveal key={idx} delay={idx * 50}>
                            <div className="border border-slate-200 rounded-2xl overflow-hidden">
                                <button
                                    onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                                    className="w-full px-6 py-4 text-left bg-slate-50 hover:bg-slate-100 flex justify-between items-center transition focus:outline-none"
                                >
                                    <span className="font-extrabold text-slate-900">{faq.q}</span>
                                    <i className={`fa-solid fa-chevron-down text-slate-400 transition-transform duration-300 ${openIndex === idx ? 'rotate-180' : ''}`}></i>
                                </button>
                                {openIndex === idx && (
                                    <div className="px-6 py-4 bg-white text-slate-700 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300">
                                        {faq.a}
                                    </div>
                                )}
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
};