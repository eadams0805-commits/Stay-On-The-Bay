
import React from 'react';
import { Reveal } from './ui/Reveal';
import { Testimonial } from '../types';

interface ReviewsProps {
    testimonials?: Testimonial[];
}

export const Reviews: React.FC<ReviewsProps> = ({ testimonials }) => {
    // Fallback data if CMS data isn't loaded or passed
    const defaultReviews: Testimonial[] = [
        { id: '1', text: "Very nice place, greeted with friendliness — would definitely stay again.", name: "Origan Service8", platform: "Google Review", rating: 5 },
        { id: '2', text: "Fantastic stay! The location couldn’t be better and the service from the host was outstanding. I highly recommend!", name: "Oliver van Rooyen", platform: "Airbnb Guest", rating: 5 },
        { id: '3', text: "The place is very clean and neat… a home away from home… equipped with everything you need… very peaceful for a good rest.", name: "Anthea Johannes", platform: "Google Review", rating: 5 },
        { id: '4', text: "Lovely neighborhood and the host was very welcoming. Enjoyed my stay.", name: "Natalie Osteridge", platform: "Google Review", rating: 5 },
        { id: '5', text: "Place is clean and it gives you peace of mind. I enjoyed it.", name: "Sannie G Thusi", platform: "Google Review", rating: 5 },
        { 
            id: '6', 
            text: "From the moment we arrived, we were warmly welcomed and felt at home. Our stay was unforgettable as there is clear attention to detail, a cozy, warm atmosphere and genuine hospitality. Everything was well presented. Rooms are spacious and well maintained. We will undoubtedly be back. The price is well worth the experience.", 
            name: "Tanya Coller", 
            platform: "Google Review", 
            rating: 5 
        }
    ];

    const displayReviews = (testimonials && testimonials.length > 0) ? testimonials : defaultReviews;

    const colors = [
        "bg-brand-sky", 
        "bg-brand-coral", 
        "bg-emerald-500", 
        "bg-orange-500", 
        "bg-fuchsia-500", 
        "bg-teal-500",
        "bg-indigo-500"
    ];

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .substring(0, 2)
            .toUpperCase();
    };

    return (
        <section id="reviews" className="py-20 bg-white relative overflow-hidden scroll-mt-24">
            <div className="absolute top-0 left-0 w-80 h-80 bg-brand-sky rounded-full blur-[110px] opacity-12"></div>
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-brand-coral rounded-full blur-[110px] opacity-12"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <Reveal>
                    <div className="text-center mb-14">
                        <div className="flex justify-center gap-6 mb-4 text-slate-700">
                            <span className="text-lg font-extrabold flex items-center gap-2"><i className="fa-brands fa-google text-brand-sky"></i> Google Reviews</span>
                            <span className="text-lg font-extrabold flex items-center gap-2"><i className="fa-brands fa-airbnb text-brand-coral"></i> Airbnb</span>
                        </div>
                        <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">Guests Love the Peace, Cleanliness, and Friendly Service</h2>
                        <p className="text-slate-600">5★ stays from holidaymakers and visiting families — “<strong>host was very welcoming</strong>” and “<strong>would definitely stay again</strong>.”</p>
                    </div>
                </Reveal>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayReviews.map((rev, idx) => {
                        const color = colors[idx % colors.length];
                        const initials = getInitials(rev.name);
                        
                        return (
                            <Reveal key={rev.id || idx} delay={idx * 50}>
                                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition h-full flex flex-col">
                                    <div className="flex text-brand-sun mb-4 gap-1">
                                        {Array.from({ length: rev.rating || 5 }).map((_, i) => <i key={i} className="fa-solid fa-star"></i>)}
                                    </div>
                                    <p className="text-slate-700 mb-6 italic flex-grow text-sm leading-relaxed">“{rev.text}”</p>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 ${color} rounded-2xl flex items-center justify-center font-extrabold text-white shrink-0`}>{initials}</div>
                                        <div>
                                            <p className="font-extrabold text-sm text-slate-900">{rev.name}</p>
                                            <p className="text-xs text-slate-500">{rev.platform}</p>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};
