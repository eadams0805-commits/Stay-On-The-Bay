
import React from 'react';
import { Reveal } from './ui/Reveal';
import { ServiceItem } from '../types';

interface AmenitiesProps {
    onReserve?: () => void;
    services?: ServiceItem[];
}

export const Amenities: React.FC<AmenitiesProps> = ({ onReserve, services }) => {
    // Fallback defaults if CMS data is missing for some reason
    const displayServices = services || [
        { id: '1', title: "Home Comforts", desc: "Full house with lounge and equipped kitchen so you can cook like you're at home.", icon: "fa-house-chimney" },
        { id: '2', title: "Driver Service", desc: "Optional driver service for airport transfers or nights out — easy and reliable.", icon: "fa-car" },
        { id: '3', title: "Fast Wi‑Fi", desc: "Reliable Wi-Fi for work or streaming, keeping you connected during your stay.", icon: "fa-wifi" }
    ];

    return (
        <section id="amenities" className="py-20 bg-white scroll-mt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <div className="text-center max-w-3xl mx-auto mb-14">
                        <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-4">Everything You Need for an Easy Stay</h2>
                        <p className="text-lg text-slate-600">Scan it in seconds. Feel it for days.</p>
                    </div>
                </Reveal>

                <div className="grid md:grid-cols-3 gap-8">
                    {displayServices.map((service, idx) => {
                         // Alternate gradient colors based on index
                         const gradients = [
                             'from-brand-sky/10',
                             'from-brand-sun/18',
                             'from-brand-coral/14'
                         ];
                         const textColors = [
                             'text-brand-sky',
                             'text-brand-sun',
                             'text-brand-coral'
                         ];
                         const gradient = gradients[idx % gradients.length];
                         const textColor = textColors[idx % textColors.length];

                        return (
                            <Reveal key={service.id} delay={idx * 100}>
                                <div className={`rounded-3xl overflow-hidden border border-slate-100 bg-gradient-to-b ${gradient} to-white shadow-sm hover:shadow-xl transition duration-300 group p-8 h-full`}>
                                    <div className={`w-12 h-12 bg-white rounded-2xl flex items-center justify-center ${textColor} mb-6 shadow`}>
                                        <i className={`fa-solid ${service.icon.replace('fa-solid ', '')} text-xl`}></i>
                                    </div>
                                    <h3 className="text-xl font-extrabold text-slate-900 mb-3">{service.title}</h3>
                                    <p className="text-slate-700 mb-4">
                                        {service.desc}
                                    </p>
                                </div>
                            </Reveal>
                        );
                    })}
                </div>

                <Reveal>
                    <div className="mt-16 text-center">
                        <button onClick={onReserve} className="inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-10 py-4 rounded-2xl font-extrabold hover:bg-slate-800 transition shadow-xl">
                            <i className="fa-solid fa-calendar-check"></i> Reserve My Stay
                        </button>
                    </div>
                </Reveal>
            </div>
        </section>
    );
};
