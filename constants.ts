
import { PricingConfig, SiteContent } from './types';

export const PRICING: PricingConfig = {
    // Per person per night rates
    rates: {
        1: 480, // 1 Guest
        2: 375, // 2 Guests
        3: 345, // 3 Guests
        4: 280  // 4-6 Guests (Applied to 4+)
    },
    cleaning: 0,
    weeklyDiscount: 0.10,   // 10% for 7+ nights (Standard Guest)
    monthlyDiscount: 0.25,  // 25% for 28+ nights (Standard Guest)
    
    // Contractor specific packages
    contractorWeeklyDiscount: 0.05, // 5% for 7-28 nights
    contractorMonthlyDiscount: 0.11, // 11% for 28+ nights

    petFeePerPet: 200,      // Per pet per booking
    maxPets: 2,
    driverRates: {
        shuttle: 385, // Per person transfer
        private: 850  // Private transfer (1-3 people)
    }
};

export const STATIC_BLOCKED_DATES: string[] = [
    // '2025-05-20', example blocked dates
];

export const STORAGE_KEY = 'stay_on_bay_demo_bookings_v2';
export const CMS_STORAGE_KEY = 'stay_on_bay_cms_content_v5';

// --- LOGO CONFIGURATION ---
// We use logo.svg which is a vector recreation of the uploaded watercolor skyline logo.
export const DEFAULT_LOGO_URL = './logo.svg';

export const DEFAULT_CONTENT: SiteContent = {
    hero: {
        title: "Your Peaceful, Pet‑Friendly Home Base in Bluewater Bay",
        subtitle: "Bring your people to the bay — we’ll handle the rest. Enjoy a very clean and neat “home away from home” with fast Wi‑Fi, secure parking, and an optional personal driver.",
        bgImage: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1920&q=80"
    },
    contact: {
        email: "stayonthebay89@gmail.com",
        phone: "+27 73 280 6058",
        address: "Bluewater Bay, Gqeberha"
    },
    testimonials: [
        { id: '1', text: "Very nice place, greeted with friendliness — would definitely stay again.", name: "Origan Service8", platform: "Google Review", rating: 5 },
        { id: '2', text: "Fantastic stay! The location couldn’t be better and the service from the host was outstanding.", name: "Oliver van Rooyen", platform: "Airbnb Guest", rating: 5 },
        { id: '3', text: "The place is very clean and neat… a home away from home… equipped with everything you need.", name: "Anthea Johannes", platform: "Google Review", rating: 5 },
        { id: '4', text: "Lovely neighborhood and the host was very welcoming. Enjoyed my stay.", name: "Natalie Osteridge", platform: "Google Review", rating: 5 },
        { id: '5', text: "Place is clean and it gives you peace of mind. I enjoyed it.", name: "Sannie G Thusi", platform: "Google Review", rating: 5 },
        { 
            id: '6', 
            text: "From the moment we arrived, we were warmly welcomed and felt at home. Our stay was unforgettable as there is clear attention to detail, a cozy, warm atmosphere and genuine hospitality. Everything was well presented. Rooms are spacious and well maintained. We will undoubtedly be back. The price is well worth the experience.", 
            name: "Tanya Coller", 
            platform: "Google Review", 
            rating: 5 
        },
        { 
            id: '7', 
            text: "Please replace this text with the review content from the link provided (https://maps.app.goo.gl/zVgvseqhH27vABRN8).", 
            name: "Google Reviewer", 
            platform: "Google Review", 
            rating: 5 
        }
    ],
    services: [
        { id: '1', title: "Home Comforts", desc: "Full house with lounge and equipped kitchen so you can cook like you're at home.", icon: "fa-house-chimney" },
        { id: '2', title: "Driver Service", desc: "Optional driver service for airport transfers or nights out — easy and reliable.", icon: "fa-car" },
        { id: '3', title: "Fast Wi‑Fi", desc: "Reliable Wi-Fi for work or streaming, keeping you connected during your stay.", icon: "fa-wifi" }
    ],
    blog: [
        {
            id: '1',
            title: "Top 5 Things to Do in Bluewater Bay",
            slug: "top-5-things-bluewater-bay",
            excerpt: "Discover the hidden gems of our beautiful coastal village, from sunrise walks to river cruises.",
            content: "Bluewater Bay is more than just a stopover...",
            image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
            date: "2024-05-15",
            status: 'published'
        },
        {
            id: '2',
            title: "Why We Love Welcoming Contractors",
            slug: "welcoming-contractors",
            excerpt: "We understand the unique needs of working teams. Here is how we make your job easier.",
            content: "Long days on site require a good night's rest...",
            image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80",
            date: "2024-06-02",
            status: 'published'
        }
    ]
};
