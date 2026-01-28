import React from 'react';
import { Reveal } from './ui/Reveal';

interface AttractionsProps {
    onReserve?: () => void;
}

export const Attractions: React.FC<AttractionsProps> = ({ onReserve }) => {
    const attractions = [
        {
            title: "Bluewater Bay Beach",
            tag: "Nearby",
            tagColor: "bg-brand-sky/15 text-brand-sky",
            desc: "Morning walks and sunsets.",
            img: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1200&q=80",
            link: "https://www.google.com/maps/search/?api=1&query=Bluewater+Bay+Beach"
        },
        {
            title: "Addo Elephant Park",
            tag: "Day trip",
            tagColor: "bg-brand-sun/22 text-slate-900",
            desc: "Iconic Eastern Cape wildlife.",
            img: "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=1200&q=80",
            link: "https://www.google.com/maps/search/?api=1&query=Addo+Elephant+National+Park"
        },
        {
            title: "The Boardwalk",
            tag: "Family fun",
            tagColor: "bg-brand-coral/18 text-brand-coral",
            desc: "Dining and entertainment.",
            img: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1200&q=80",
            link: "https://www.google.com/maps/search/?api=1&query=Boardwalk+Gqeberha"
        },
        {
            title: "Mooihoek Strawberry Picking Farm",
            tag: "Seasonal Fun",
            tagColor: "bg-rose-100 text-rose-600",
            desc: "Pick your own strawberries.",
            img: "https://images.unsplash.com/photo-1543158181-e6f9f6712055?auto=format&fit=crop&w=1200&q=80",
            link: "https://www.google.com/maps/search/?api=1&query=Mooihoek+Strawberry+Farm"
        }
    ];

    return (
        <section id="attractions" className="py-20 bg-gradient-to-b from-white via-brand-mist/55 to-brand-sky/8 scroll-mt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
                        <div className="max-w-2xl">
                            <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">Local Attractions</h2>
                            <p className="text-lg text-slate-700">You’re close to beaches and family fun, without losing that quiet neighborhood feel.</p>
                        </div>
                        <button onClick={onReserve} className="inline-flex items-center justify-center gap-2 bg-brand-coral text-white px-6 py-3 rounded-2xl font-extrabold hover:brightness-95 transition shadow">
                            <i className="fa-solid fa-suitcase-rolling"></i> Plan my stay
                        </button>
                    </div>
                </Reveal>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {attractions.map((item, idx) => (
                        <Reveal key={idx} delay={idx * 100}>
                            <article className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition overflow-hidden h-full flex flex-col">
                                <img className="h-36 w-full object-cover" src={item.img} alt={item.title} loading="lazy" />
                                <div className="p-5 flex flex-col flex-grow">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-extrabold text-slate-900">{item.title}</h3>
                                        <span className={`text-xs font-extrabold px-2 py-1 rounded-full ${item.tagColor}`}>{item.tag}</span>
                                    </div>
                                    <p className="text-sm text-slate-600 mt-2 flex-grow">{item.desc}</p>
                                    <a className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-sky mt-3" target="_blank" rel="noopener noreferrer" href={item.link}>
                                        Open in Maps <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                    </a>
                                </div>
                            </article>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
};