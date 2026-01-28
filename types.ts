
export interface Booking {
    ref: string;
    checkin: string; // ISO Date string YYYY-MM-DD
    checkout: string; // ISO Date string YYYY-MM-DD
    nights: number;
    total: number;
    createdAt: string;
    name: string;
    email: string;
    phone: string;
    purpose: string;
    guests: number;
    pets: number;
    driverOption: 'none' | 'shuttle' | 'private'; // Updated from boolean
    // Corporate / Contractor fields
    companyName?: string;
    companyEmail?: string;
    companyPhone?: string;
    companyAddress?: string;
    companyCity?: string;
    companyZip?: string;
    vatNumber?: string;
    regNumber?: string;
}

export interface PricingResult {
    nights: number;
    ratePerPerson: number;
    guests: number;
    subtotal: number;
    discount: number;
    cleaning: number;
    petFee: number;
    driverFee: number; // Added
    total: number;
}

export interface PricingConfig {
    rates: {
        1: number;
        2: number;
        3: number;
        4: number; // 4+ guests
    };
    cleaning: number;
    weeklyDiscount: number;
    monthlyDiscount: number;
    // Contractor specific discounts
    contractorWeeklyDiscount: number;
    contractorMonthlyDiscount: number;
    
    petFeePerPet: number;
    maxPets: number;
    driverRates: {
        shuttle: number; // Per person
        private: number; // Flat rate (1-3 pax)
    };
}

export interface DayState {
    date: Date;
    iso: string;
    isPast: boolean;
    isBlocked: boolean;
    isToday: boolean;
    isSelectedStart: boolean;
    isSelectedEnd: boolean;
    isInRange: boolean;
}

// CMS Types
export interface BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    image: string;
    date: string;
    status: 'draft' | 'published';
    metaTitle?: string;
    metaDesc?: string;
}

export interface Testimonial {
    id: string;
    name: string;
    text: string;
    platform: string;
    rating: number;
}

export interface ServiceItem {
    id: string;
    title: string;
    desc: string;
    icon: string;
}

export interface SiteContent {
    hero: {
        title: string;
        subtitle: string;
        bgImage: string;
    };
    contact: {
        email: string;
        phone: string;
        address: string;
    };
    testimonials: Testimonial[];
    services: ServiceItem[];
    blog: BlogPost[];
}
