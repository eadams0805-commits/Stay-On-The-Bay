import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PRICING, STATIC_BLOCKED_DATES, STORAGE_KEY } from '../constants';
import { Booking, PricingResult } from '../types';
import { Footer } from './Footer';

const WHATSAPP_LINK = 'https://wa.me/27683821846';
const VENDOR_DOCS_LINK = 'https://forms.gle/KBJbnYkZxm2m6TMf9';
const FORMSPREE_URL = 'https://formspree.io/f/mzdpboea';
const fmtMoney = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 });

const MAX_GUESTS = 7;

const BANKING_DETAILS = {
    bank: "Capitec",
    holder: "MR. E.G Adams",
    type: "Savings",
    account: "2079501808",
    branch: "470010"
};

const POP_EMAIL = "stayonthebay89@gmail.com";

const TERMS_CONTENT = `STAY ON THE BAY - BOOKING TERMS AND CONDITIONS

1. CANCELLATION & REFUND POLICY
   1.1. Free Cancellation: Guests may cancel their reservation free of charge up to 48 hours before the scheduled check-in time (14:00 SAST).
   1.2. Late Cancellation: Cancellations made within 48 hours of check-in will incur a charge equal to 100% of the booking total.
   1.3. No-Show: Failure to arrive on the scheduled check-in date without prior notice will result in the forfeiture of the full booking amount.
   1.4. Early Departure: No refunds will be issued for early departures once the stay has commenced.
   1.5. Refunds: Approved refunds are processed within 5-7 business days to the original payment method.

2. PAYMENT
   2.1. A 50% deposit is required to secure your reservation dates.
   2.2. The remaining 50% balance is due 7 days prior to arrival.
   2.3. Proof of payment must be emailed to ${POP_EMAIL}.

3. HOUSE RULES
   3.1. Check-in is from 14:00. Check-out is by 10:00.
   3.2. Smoking is strictly prohibited inside the property. Designated outdoor areas are available.
   3.3. No parties, events, or loud music. Quiet hours are from 22:00 to 07:00.
   3.4. Maximum occupancy is strictly limited to the number of guests declared in the booking (Max 7).
   3.5. Pets are allowed (max 2) only if pre-arranged and the pet fee has been paid.

4. LIABILITY & DAMAGES
   4.1. Guests are responsible for any damage caused to the property or its contents during their stay.
   4.2. Stay on the Bay reserves the right to charge the guest's card or deposit for any damages or missing items.
   4.3. Stay on the Bay accepts no liability for loss, damage, or injury to guests or their personal property.
`;

const toISODate = (d: Date) => {
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 10);
};

const parseISODate = (s: string) => {
    if (!s) return null;
    const [y, m, d] = s.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const diffNights = (start: Date, end: Date) => {
    return Math.round((startOfDay(end).getTime() - startOfDay(start).getTime()) / 86400000);
};

interface BookingPageProps {
    onBack: () => void;
    logoUrl: string | null;
    mode?: 'guest' | 'contractor';
    onOpenAdmin?: () => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({ onBack, logoUrl, mode = 'guest', onOpenAdmin }) => {
    const isContractor = mode === 'contractor';
    
    // Theme configurations
    const theme = {
        primary: isContractor ? 'bg-amber-500' : 'bg-brand-sky',
        primaryHover: isContractor ? 'hover:bg-amber-400' : 'hover:bg-brand-sky/90',
        textPrimary: isContractor ? 'text-slate-900' : 'text-brand-sky',
        bgPage: isContractor ? 'bg-slate-100' : 'bg-slate-50',
        
        // Card Styles with more color
        cardDates: isContractor 
            ? 'bg-gradient-to-br from-white via-amber-50/20 to-white border border-amber-100 shadow-md' 
            : 'bg-gradient-to-br from-white via-blue-50/40 to-white border border-blue-100 shadow-sm hover:shadow-md transition-shadow',
        
        cardDetails: isContractor 
            ? 'bg-gradient-to-br from-white via-slate-50 to-white border border-slate-200 shadow-md' 
            : 'bg-gradient-to-br from-white via-purple-50/20 to-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow',
            
        cardTerms: isContractor 
            ? 'bg-white border border-slate-200 shadow-md' 
            : 'bg-gradient-to-br from-white via-orange-50/20 to-white border border-orange-100 shadow-sm hover:shadow-md transition-shadow',

        calSelected: isContractor ? 'bg-slate-900 text-white font-bold border-slate-900' : 'bg-brand-sky text-white font-bold border-brand-sky shadow-md shadow-brand-sky/20',
        calRange: isContractor ? 'bg-amber-100 text-slate-900 font-semibold' : 'bg-blue-50 text-brand-sky font-bold',
        calToday: isContractor ? 'bg-slate-200 font-bold text-slate-700 border-slate-300' : 'bg-white font-bold border-2 border-brand-sky/30 text-brand-sky',
    };

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [selStart, setSelStart] = useState<Date | null>(null);
    const [selEnd, setSelEnd] = useState<Date | null>(null);
    const [baseMonth, setBaseMonth] = useState(new Date());
    const [price, setPrice] = useState<PricingResult | null>(null);
    const [bookingSuccessOpen, setBookingSuccessOpen] = useState(false);
    const [lastBooking, setLastBooking] = useState<Booking | null>(null);
    const [petCount, setPetCount] = useState(0);
    const [driverOption, setDriverOption] = useState<'none' | 'shuttle' | 'private'>('none');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showGuestPicker, setShowGuestPicker] = useState(false);
    const [termsAccepted, setTermsAccepted] = useState(false);
    
    // Validation State
    const [errors, setErrors] = useState<Record<string, boolean>>({});

    // Checkout Modal State
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'eft' | 'onsite'>('paypal');

    const guestPickerRef = useRef<HTMLDivElement>(null);
    
    const [formData, setFormData] = useState({
        name: '', 
        email: '', 
        phone: '', 
        purpose: isContractor ? 'Work / Business' : 'Holiday / family break',
        guests: 1, 
        message: '',
        companyName: '',
        companyEmail: '',
        companyPhone: '',
        companyAddress: '',
        companyCity: '',
        companyZip: '',
        vatNumber: '',
        regNumber: ''
    });

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                setBookings(JSON.parse(stored));
            } catch (e) {
                console.error("Failed to load bookings", e);
            }
        }
        
        const handleClickOutside = (event: MouseEvent) => {
            if (guestPickerRef.current && !guestPickerRef.current.contains(event.target as Node)) {
                setShowGuestPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const saveBookings = (newBookings: Booking[]) => {
        setBookings(newBookings);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newBookings));
    };

    const getBlockedSet = useCallback(() => {
        const set = new Set(STATIC_BLOCKED_DATES);
        bookings.forEach(b => {
            const start = parseISODate(b.checkin);
            const end = parseISODate(b.checkout);
            if (start && end) {
                const nights = diffNights(start, end);
                for (let i = 0; i < nights; i++) {
                    const d = new Date(start);
                    d.setDate(d.getDate() + i);
                    set.add(toISODate(d));
                }
            }
        });
        return set;
    }, [bookings]);

    const canSelectRange = (start: Date, end: Date, blocked: Set<string>) => {
        const nights = diffNights(start, end);
        for (let i = 0; i < nights; i++) {
            const d = new Date(start);
            d.setDate(d.getDate() + i);
            if (blocked.has(toISODate(d))) return false;
        }
        return true;
    };

    const updatePricing = useCallback(() => {
        if (!selStart || !selEnd) {
            setPrice(null);
            return;
        }
        const nights = diffNights(selStart, selEnd);
        if (nights <= 0) {
            setPrice(null);
            return;
        }

        const guests = formData.guests;
        let ratePerPerson = PRICING.rates[1]; // Default
        
        if (guests >= 4) ratePerPerson = PRICING.rates[4];
        else if (guests === 3) ratePerPerson = PRICING.rates[3];
        else if (guests === 2) ratePerPerson = PRICING.rates[2];
        
        const nightlyTotal = ratePerPerson * guests;
        const subtotal = nightlyTotal * nights;

        let discount = 0;
        
        if (isContractor) {
             if (nights >= 28) discount = subtotal * PRICING.contractorMonthlyDiscount;
             else if (nights >= 7) discount = subtotal * PRICING.contractorWeeklyDiscount;
        } else {
             if (nights >= 28) discount = subtotal * PRICING.monthlyDiscount;
             else if (nights >= 7) discount = subtotal * PRICING.weeklyDiscount;
        }

        const petFee = petCount * PRICING.petFeePerPet;
        
        let driverFee = 0;
        if (driverOption === 'shuttle') {
            driverFee = guests * PRICING.driverRates.shuttle;
        } else if (driverOption === 'private') {
            driverFee = PRICING.driverRates.private;
        }

        const total = Math.max(0, subtotal - discount + PRICING.cleaning + petFee + driverFee);

        setPrice({
            nights, 
            ratePerPerson,
            guests,
            subtotal, 
            discount, 
            cleaning: PRICING.cleaning, 
            petFee, 
            driverFee,
            total
        });
    }, [selStart, selEnd, formData.guests, petCount, driverOption, isContractor]);

    useEffect(() => {
        updatePricing();
    }, [updatePricing]);

    const handleDateClick = (d: Date, blocked: Set<string>) => {
        if (!selStart || (selStart && selEnd)) {
            setSelStart(d);
            setSelEnd(null);
            return;
        }
        if (selStart && !selEnd) {
            if (startOfDay(d) <= startOfDay(selStart)) {
                setSelStart(d);
                setSelEnd(null);
                return;
            }
            if (!canSelectRange(selStart, d, blocked)) {
                alert('Dates include blocked nights');
                return;
            }
            setSelEnd(d);
        }
    };

    const validateBooking = () => {
        const newErrors: Record<string, boolean> = {};
        
        // Basic Contact
        if (!formData.name.trim()) newErrors.name = true;
        if (!formData.email.trim()) newErrors.email = true;
        if (!formData.phone.trim()) newErrors.phone = true;

        // Contractor fields
        if (isContractor) {
            if (!formData.companyName.trim()) newErrors.companyName = true;
            if (!formData.companyEmail.trim()) newErrors.companyEmail = true;
            if (!formData.companyPhone.trim()) newErrors.companyPhone = true;
            if (!formData.companyAddress.trim()) newErrors.companyAddress = true;
            if (!formData.companyCity.trim()) newErrors.companyCity = true;
            if (!formData.companyZip.trim()) newErrors.companyZip = true;
            if (!formData.regNumber.trim()) newErrors.regNumber = true;
        }

        if (!termsAccepted) {
            newErrors.terms = true;
        }

        setErrors(newErrors);

        const errorKeys = ['name', 'email', 'phone', 'companyName', 'companyEmail', 'companyPhone', 'companyAddress', 'companyCity', 'companyZip', 'regNumber', 'terms'];
        
        for (const key of errorKeys) {
            if (newErrors[key]) {
                const element = document.getElementById(`field-${key}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    // Optionally focus if it's an input
                    if (element.tagName === 'INPUT') element.focus();
                }
                return false;
            }
        }

        if (!selStart || !selEnd || !price) {
            alert('Please select valid dates');
            return false;
        }
        
        const blocked = getBlockedSet();
        if(!canSelectRange(selStart, selEnd, blocked)) {
            alert('These dates were just taken! Please select others.');
            return false;
        }

        return true;
    };

    const handleInitiateBooking = () => {
        if (!validateBooking()) return;

        if (isContractor) {
            // Contractors skip the payment checkout modal and go straight to "Request Invoice" processing
            handleFinalizeBooking();
        } else {
            // Guests open the checkout modal
            setCheckoutOpen(true);
        }
    };

    const handleFinalizeBooking = async () => {
        setIsSubmitting(true);

        const newBooking: Booking = {
            ref: `SOTB-${Date.now().toString().slice(-6)}`,
            checkin: toISODate(selStart!),
            checkout: toISODate(selEnd!),
            nights: price!.nights,
            total: price!.total,
            createdAt: new Date().toISOString(),
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            purpose: formData.purpose,
            guests: formData.guests,
            pets: petCount,
            driverOption: driverOption,
            companyName: formData.companyName,
            companyEmail: formData.companyEmail,
            companyPhone: formData.companyPhone,
            companyAddress: formData.companyAddress,
            companyCity: formData.companyCity,
            companyZip: formData.companyZip,
            vatNumber: formData.vatNumber,
            regNumber: formData.regNumber
        };

        const formPayload = {
            _subject: isContractor ? `Contractor Quote Request: ${newBooking.ref}` : `Booking Request: ${newBooking.ref}`,
            booking_reference: newBooking.ref,
            booking_type: isContractor ? 'Contractor/Corporate' : 'Guest/Holiday',
            check_in: newBooking.checkin,
            check_out: newBooking.checkout,
            nights: newBooking.nights,
            guests: newBooking.guests,
            pets: newBooking.pets,
            total_amount: fmtMoney.format(newBooking.total),
            contact_name: newBooking.name,
            contact_email: newBooking.email,
            contact_phone: newBooking.phone,
            trip_purpose: newBooking.purpose,
            driver_service: newBooking.driverOption,
            // Contractor specific
            ...(isContractor ? {
                company_name: newBooking.companyName,
                company_email: newBooking.companyEmail,
                company_phone: newBooking.companyPhone,
                company_address: newBooking.companyAddress,
                company_city: newBooking.companyCity,
                company_zip: newBooking.companyZip,
                vat_number: newBooking.vatNumber,
                reg_number: newBooking.regNumber
            } : {}),
            payment_method: isContractor ? 'Invoice Requested' : paymentMethod
        };

        try {
            const response = await fetch(FORMSPREE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formPayload)
            });

            if (response.ok) {
                const updated = [...bookings, newBooking];
                saveBookings(updated);
                setLastBooking(newBooking);
                
                if (!isContractor && paymentMethod === 'paypal') {
                    window.open('https://paypal.me/StayOnTheBay?locale.x=en_US&country.x=ZA', '_blank');
                }

                setBookingSuccessOpen(true);
                setCheckoutOpen(false);
                setSelStart(null);
                setSelEnd(null);
            } else {
                throw new Error("Submission failed");
            }
        } catch (error) {
            console.error("Error submitting booking:", error);
            alert('Something went wrong sending your booking. Please try again or contact us via WhatsApp.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderMonth = (monthDate: Date) => {
        const blocked = getBlockedSet();
        const year = monthDate.getFullYear();
        const month = monthDate.getMonth();
        const first = new Date(year, month, 1);
        const last = new Date(year, month + 1, 0);
        const startWeekday = (first.getDay() + 6) % 7; 
        const today = startOfDay(new Date());

        const days = [];
        for (let i = 0; i < startWeekday; i++) {
            days.push(<div key={`blank-${i}`} className="h-10 sm:h-12"></div>);
        }

        for (let day = 1; day <= last.getDate(); day++) {
            const d = new Date(year, month, day);
            const iso = toISODate(d);
            const past = startOfDay(d) < today;
            const isBlocked = blocked.has(iso);
            
            let state = 'default';
            if (d.getTime() === today.getTime()) state = 'today';
            if (selStart && d.getTime() === startOfDay(selStart).getTime()) state = 'start';
            if (selEnd && d.getTime() === startOfDay(selEnd).getTime()) state = 'end';
            if (selStart && selEnd && d > selStart && d < selEnd) state = 'inrange';
            if (isBlocked) state = 'blocked';

            let btnClass = "bg-white border border-slate-100 text-slate-700 hover:bg-slate-50";
            
            if (state === 'today') btnClass = theme.calToday;
            if (state === 'start' || state === 'end') btnClass = theme.calSelected;
            if (state === 'inrange') btnClass = theme.calRange;
            
            if (past || isBlocked) btnClass = "opacity-30 cursor-not-allowed bg-slate-50 text-slate-300 decoration-slate-400 line-through";

            days.push(
                <button
                    key={iso}
                    type="button"
                    disabled={past || isBlocked}
                    onClick={() => handleDateClick(d, blocked)}
                    className={`h-10 sm:h-12 rounded-lg transition text-sm flex items-center justify-center ${btnClass}`}
                >
                    {day}
                </button>
            );
        }

        return (
            <div className={`bg-white/80 border ${isContractor ? 'border-amber-200' : 'border-blue-100'} rounded-2xl p-4 shadow-sm`}>
                <div className="text-center mb-4">
                    <p className={`font-extrabold text-lg ${isContractor ? 'text-slate-800' : 'text-slate-900'}`}>{monthDate.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric'})}</p>
                </div>
                <div className="grid grid-cols-7 gap-1 text-xs text-slate-400 font-extrabold mb-2 text-center">
                    {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <div key={d}>{d}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {days}
                </div>
            </div>
        );
    };

    const getInputClass = (hasError: boolean) => `w-full px-4 py-3 rounded-xl bg-white border focus:outline-none focus:ring-2 transition ${
        hasError 
            ? 'border-red-500 ring-1 ring-red-500' 
            : `border-slate-200 ${isContractor ? 'focus:ring-slate-900' : 'focus:ring-brand-sky'}`
    }`;

    return (
        <div className={`min-h-screen flex flex-col ${theme.bgPage} font-sans`}>
            {/* Header */}
            <header className={`${isContractor ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'} border-b sticky top-0 z-40 shadow-sm transition-colors duration-300`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={onBack} className={`w-10 h-10 rounded-full flex items-center justify-center transition ${isContractor ? 'hover:bg-slate-800 text-white' : 'hover:bg-slate-100 text-slate-600'}`}>
                            <i className="fa-solid fa-arrow-left text-lg"></i>
                        </button>
                        <span className={`font-serif text-xl font-bold ${isContractor ? 'text-white' : 'text-slate-900'}`}>
                            Stay on the Bay<span className={isContractor ? 'text-amber-500' : 'text-brand-sky'}>.</span>
                        </span>
                    </div>
                    {isContractor && (
                         <div className="flex items-center gap-2">
                             <div className="hidden sm:block text-right">
                                 <p className="text-xs font-bold text-amber-500 uppercase tracking-wider">Corporate Portal</p>
                                 <p className="text-xs text-slate-400">Contractor Rates Applied</p>
                             </div>
                             <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-900 flex items-center justify-center font-bold">
                                 <i className="fa-solid fa-hard-hat"></i>
                             </div>
                         </div>
                    )}
                </div>
            </header>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {/* Contractor Hero Info */}
                {isContractor && (
                    <div className="bg-slate-900 rounded-3xl p-8 mb-8 border border-slate-800 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
                        <div className="relative z-10">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Welcome, Contractor Team</h1>
                                    <p className="text-slate-400 max-w-2xl mb-6">
                                        Book fully equipped accommodation for your crew near Coega, Markman, and the N2. 
                                        Secure, affordable, and flexible for long-term projects.
                                    </p>
                                    <div className="flex flex-wrap gap-4 text-sm">
                                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-500 font-bold">
                                            <i className="fa-solid fa-check"></i> 7+ nights = 5% Discount
                                        </span>
                                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-500 font-bold">
                                            <i className="fa-solid fa-check"></i> 28+ nights = 11% Discount
                                        </span>
                                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-500 font-bold">
                                            <i className="fa-solid fa-check"></i> Monthly Invoices
                                        </span>
                                    </div>
                                </div>
                                <a 
                                    href={VENDOR_DOCS_LINK}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-6 py-3 rounded-xl transition shadow-lg flex items-center gap-2"
                                >
                                    <i className="fa-solid fa-file-invoice"></i> Request Vendor Docs
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid lg:grid-cols-12 gap-8">
                    
                    {/* LEFT COLUMN: Calendar & Details */}
                    <div className="lg:col-span-7 space-y-6">
                        
                        {/* SECTION 1: DATES */}
                        <section className={`${theme.cardDates} rounded-3xl p-6 sm:p-8 relative overflow-hidden`}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ring-4 ring-opacity-20 ${isContractor ? 'bg-amber-500 text-white ring-amber-500' : 'bg-brand-sky text-white ring-brand-sky'}`}>1</div>
                                <h2 className="text-xl font-bold text-slate-900">{isContractor ? 'Select Project Dates' : 'Select Dates'}</h2>
                            </div>
                            
                            <div className="flex items-center justify-between mb-4">
                                <button onClick={() => setBaseMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() - 1, 1))} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition">
                                    <i className="fa-solid fa-chevron-left"></i>
                                </button>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Availability</span>
                                <button onClick={() => setBaseMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() + 1, 1))} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition">
                                    <i className="fa-solid fa-chevron-right"></i>
                                </button>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-6">
                                {renderMonth(baseMonth)}
                                {renderMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() + 1, 1))}
                            </div>
                        </section>

                        {/* SECTION 2: DETAILS */}
                        <section className={`${theme.cardDetails} rounded-3xl p-6 sm:p-8`}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ring-4 ring-opacity-20 ${isContractor ? 'bg-amber-500 text-white ring-amber-500' : 'bg-brand-coral text-white ring-brand-coral'}`}>2</div>
                                <h2 className="text-xl font-bold text-slate-900">{isContractor ? 'Team & Company Details' : 'Your Details'}</h2>
                            </div>
                            
                            <div className="space-y-4">
                                {/* Guest & Pet Picker */}
                                <div className="relative" ref={guestPickerRef}>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Team Size / Guests</label>
                                    <button 
                                        onClick={() => setShowGuestPicker(!showGuestPicker)}
                                        className={`w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-left flex justify-between items-center hover:bg-slate-50 transition focus:outline-none focus:ring-2 ${isContractor ? 'focus:ring-slate-900' : 'focus:ring-brand-sky'}`}
                                    >
                                        <span className="font-bold text-slate-900">
                                            {formData.guests} Guest{formData.guests > 1 ? 's' : ''}
                                            {petCount > 0 ? `, ${petCount} Pet${petCount > 1 ? 's' : ''}` : ''}
                                        </span>
                                        <i className="fa-solid fa-chevron-down text-slate-400"></i>
                                    </button>

                                    {showGuestPicker && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-20 animate-in slide-in-from-top-2">
                                            {/* Guest Picker Content Same as before */}
                                            <div className="flex items-center justify-between mb-4">
                                                <div>
                                                    <span className="font-bold text-slate-700">Guests</span>
                                                    <span className="text-xs text-slate-500 block">
                                                        {formData.guests === 1 && `R${PRICING.rates[1]} per night`}
                                                        {formData.guests === 2 && `R${PRICING.rates[2]} pp/night`}
                                                        {formData.guests === 3 && `R${PRICING.rates[3]} pp/night`}
                                                        {formData.guests >= 4 && `R${PRICING.rates[4]} pp/night`}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <button onClick={() => setFormData(p => ({...p, guests: Math.max(1, p.guests - 1)}))} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">-</button>
                                                    <span className="w-4 text-center font-bold">{formData.guests}</span>
                                                    <button onClick={() => setFormData(p => ({...p, guests: Math.min(MAX_GUESTS, p.guests + 1)}))} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">+</button>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="font-bold text-slate-700 block">Pets</span>
                                                    <span className="text-xs text-slate-500">R200 / pet</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <button onClick={() => setPetCount(p => Math.max(0, p - 1))} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">-</button>
                                                    <span className="w-4 text-center font-bold">{petCount}</span>
                                                    <button onClick={() => setPetCount(p => Math.min(2, p + 1))} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">+</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Primary Contact */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Contact Name</label>
                                        <input 
                                            id="field-name"
                                            type="text" 
                                            placeholder="John Doe" 
                                            value={formData.name}
                                            onChange={e => {
                                                setFormData({...formData, name: e.target.value});
                                                if(errors.name) setErrors(prev => ({...prev, name: false}));
                                            }}
                                            className={getInputClass(!!errors.name)}
                                        />
                                        {errors.name && <span className="text-xs text-red-500 font-bold">Name is required</span>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Email</label>
                                        <input 
                                            id="field-email"
                                            type="email" 
                                            placeholder="john@example.com" 
                                            value={formData.email}
                                            onChange={e => {
                                                setFormData({...formData, email: e.target.value});
                                                if(errors.email) setErrors(prev => ({...prev, email: false}));
                                            }}
                                            className={getInputClass(!!errors.email)}
                                        />
                                        {errors.email && <span className="text-xs text-red-500 font-bold">Email is required</span>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Mobile</label>
                                        <input 
                                            id="field-phone"
                                            type="tel" 
                                            placeholder="+27 ..." 
                                            value={formData.phone}
                                            onChange={e => {
                                                setFormData({...formData, phone: e.target.value});
                                                if(errors.phone) setErrors(prev => ({...prev, phone: false}));
                                            }}
                                            className={getInputClass(!!errors.phone)}
                                        />
                                        {errors.phone && <span className="text-xs text-red-500 font-bold">Mobile is required</span>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Extras</label>
                                        <select
                                            value={driverOption}
                                            onChange={(e) => setDriverOption(e.target.value as any)}
                                            className={`w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 transition ${isContractor ? 'focus:ring-slate-900' : 'focus:ring-brand-sky'}`}
                                        >
                                            <option value="none">No Driver needed</option>
                                            <option value="shuttle">Airport Transfer (Per Person)</option>
                                            <option value="private">Airport Transfer (Private)</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Contractor Fields */}
                                {isContractor && (
                                    <div className="pt-6 border-t border-slate-100 mt-4">
                                        <h4 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wide">Company Billing Information</h4>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2 space-y-1">
                                                <input 
                                                    id="field-companyName"
                                                    type="text" 
                                                    placeholder="Registered Company Name" 
                                                    value={formData.companyName}
                                                    onChange={e => {
                                                        setFormData({...formData, companyName: e.target.value});
                                                        if(errors.companyName) setErrors(prev => ({...prev, companyName: false}));
                                                    }}
                                                    className={getInputClass(!!errors.companyName)}
                                                />
                                                {errors.companyName && <span className="text-xs text-red-500 font-bold">Company Name is required</span>}
                                            </div>
                                            <div className="space-y-1">
                                                <input 
                                                    id="field-companyEmail"
                                                    type="email" 
                                                    placeholder="Accounts Email" 
                                                    value={formData.companyEmail}
                                                    onChange={e => {
                                                        setFormData({...formData, companyEmail: e.target.value});
                                                        if(errors.companyEmail) setErrors(prev => ({...prev, companyEmail: false}));
                                                    }}
                                                    className={getInputClass(!!errors.companyEmail)}
                                                />
                                                {errors.companyEmail && <span className="text-xs text-red-500 font-bold">Accounts Email is required</span>}
                                            </div>
                                            <div className="space-y-1">
                                                <input 
                                                    id="field-companyPhone"
                                                    type="tel" 
                                                    placeholder="Company Phone" 
                                                    value={formData.companyPhone}
                                                    onChange={e => {
                                                        setFormData({...formData, companyPhone: e.target.value});
                                                        if(errors.companyPhone) setErrors(prev => ({...prev, companyPhone: false}));
                                                    }}
                                                    className={getInputClass(!!errors.companyPhone)}
                                                />
                                                {errors.companyPhone && <span className="text-xs text-red-500 font-bold">Company Phone is required</span>}
                                            </div>
                                            <div className="md:col-span-2 space-y-1">
                                                <input 
                                                    id="field-companyAddress"
                                                    type="text" 
                                                    placeholder="Street Address" 
                                                    value={formData.companyAddress}
                                                    onChange={e => {
                                                        setFormData({...formData, companyAddress: e.target.value});
                                                        if(errors.companyAddress) setErrors(prev => ({...prev, companyAddress: false}));
                                                    }}
                                                    className={getInputClass(!!errors.companyAddress)}
                                                />
                                                {errors.companyAddress && <span className="text-xs text-red-500 font-bold">Address is required</span>}
                                            </div>
                                            <div className="space-y-1">
                                                <input 
                                                    id="field-companyCity"
                                                    type="text" 
                                                    placeholder="City" 
                                                    value={formData.companyCity}
                                                    onChange={e => {
                                                        setFormData({...formData, companyCity: e.target.value});
                                                        if(errors.companyCity) setErrors(prev => ({...prev, companyCity: false}));
                                                    }}
                                                    className={getInputClass(!!errors.companyCity)}
                                                />
                                                {errors.companyCity && <span className="text-xs text-red-500 font-bold">City is required</span>}
                                            </div>
                                             <div className="space-y-1">
                                                <input 
                                                    id="field-companyZip"
                                                    type="text" 
                                                    placeholder="Postal Code" 
                                                    value={formData.companyZip}
                                                    onChange={e => {
                                                        setFormData({...formData, companyZip: e.target.value});
                                                        if(errors.companyZip) setErrors(prev => ({...prev, companyZip: false}));
                                                    }}
                                                    className={getInputClass(!!errors.companyZip)}
                                                />
                                                {errors.companyZip && <span className="text-xs text-red-500 font-bold">Postal Code is required</span>}
                                            </div>
                                            <div className="space-y-1">
                                                <input 
                                                    id="field-vatNumber"
                                                    type="text" 
                                                    placeholder="VAT Number (Optional)" 
                                                    value={formData.vatNumber}
                                                    onChange={e => setFormData({...formData, vatNumber: e.target.value})}
                                                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 transition placeholder:text-slate-400"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <input 
                                                    id="field-regNumber"
                                                    type="text" 
                                                    placeholder="Reg Number" 
                                                    value={formData.regNumber}
                                                    onChange={e => {
                                                        setFormData({...formData, regNumber: e.target.value});
                                                        if(errors.regNumber) setErrors(prev => ({...prev, regNumber: false}));
                                                    }}
                                                    className={getInputClass(!!errors.regNumber)}
                                                />
                                                {errors.regNumber && <span className="text-xs text-red-500 font-bold">Registration Number is required</span>}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>
                        
                        {/* Terms */}
                        <section id="field-terms" className={`${theme.cardTerms} rounded-3xl p-6 sm:p-8 transition-shadow ${errors.terms ? 'ring-2 ring-red-500' : ''}`}>
                             <h3 className="font-bold text-slate-900 mb-4">Terms & House Rules</h3>
                             <div className="h-32 overflow-y-auto bg-slate-50/50 rounded-xl p-4 text-xs text-slate-600 leading-relaxed border border-slate-200 mb-4 font-mono shadow-inner">
                                 <pre className="whitespace-pre-wrap font-sans">{TERMS_CONTENT}</pre>
                             </div>
                             <label className="flex items-start gap-3 cursor-pointer group">
                                <div className="relative flex items-center">
                                    <input 
                                        type="checkbox" 
                                        checked={termsAccepted} 
                                        onChange={(e) => {
                                            setTermsAccepted(e.target.checked);
                                            if(e.target.checked && errors.terms) setErrors(prev => ({...prev, terms: false}));
                                        }}
                                        className={`peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-slate-300 bg-white transition-all checked:border-transparent ${isContractor ? 'checked:bg-slate-900' : 'checked:bg-brand-sky'}`}
                                    />
                                    <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 transition-opacity peer-checked:opacity-100">
                                        <i className="fa-solid fa-check text-xs"></i>
                                    </div>
                                </div>
                                <span className={`text-sm group-hover:text-slate-900 transition select-none pt-0.5 ${errors.terms ? 'text-red-500 font-bold' : 'text-slate-600'}`}>
                                    I have read and accept the cancellation policy, house rules, and terms of stay.
                                </span>
                             </label>
                             {errors.terms && <p className="text-xs text-red-500 font-bold mt-2 ml-8">Please accept terms to continue.</p>}
                        </section>
                    </div>

                    {/* RIGHT COLUMN: Booking Summary (Sticky) */}
                    <div className="lg:col-span-5 space-y-6">
                         <div className={`rounded-3xl p-6 sm:p-8 sticky top-24 border-t-8 shadow-lg ${isContractor ? 'border-t-amber-500 bg-gradient-to-b from-white to-amber-50/20 border-x border-b border-amber-100' : 'border-t-brand-sky bg-gradient-to-b from-white to-blue-50/20 border-x border-b border-blue-100'}`}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ring-4 ring-opacity-20 ${isContractor ? 'bg-slate-900 text-white ring-slate-900' : 'bg-brand-sky text-white ring-brand-sky'}`}>3</div>
                                <h2 className="text-xl font-bold text-slate-900">Booking Summary</h2>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Check-in</label>
                                        <div className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold shadow-sm">
                                            {selStart ? selStart.toLocaleDateString() : '-'}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Check-out</label>
                                        <div className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold shadow-sm">
                                            {selEnd ? selEnd.toLocaleDateString() : '-'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Summary Price */}
                            <div className={`mt-8 pt-6 border-t ${isContractor ? 'border-amber-200/50' : 'border-blue-200/50'}`}>
                                {price ? (
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm text-slate-600">
                                            <span>
                                                {price.nights} nights x {price.guests} guest{price.guests > 1 ? 's' : ''}
                                                <span className="block text-xs text-slate-400">@ {fmtMoney.format(price.ratePerPerson)} per person</span>
                                            </span>
                                            <span className="font-bold">{fmtMoney.format(price.subtotal)}</span>
                                        </div>
                                        {price.discount > 0 && (
                                            <div className="flex justify-between text-sm text-emerald-600">
                                                <span>Long stay discount</span>
                                                <span className="font-bold">-{fmtMoney.format(price.discount)}</span>
                                            </div>
                                        )}
                                        {price.petFee > 0 && (
                                            <div className="flex justify-between text-sm text-slate-600">
                                                <span>Pet Fee</span>
                                                <span className="font-bold">{fmtMoney.format(price.petFee)}</span>
                                            </div>
                                        )}
                                        {price.driverFee > 0 && (
                                            <div className="flex justify-between text-sm text-slate-600">
                                                <span>Driver Service</span>
                                                <span className="font-bold">{fmtMoney.format(price.driverFee)}</span>
                                            </div>
                                        )}
                                        
                                        <div className={`flex justify-between items-end pt-4 mt-2 border-t border-dashed ${isContractor ? 'border-amber-300' : 'border-blue-300'}`}>
                                            <div>
                                                <span className="text-xs text-slate-400 font-bold uppercase">Total Quote</span>
                                                <div className={`text-3xl font-black ${isContractor ? 'text-slate-900' : 'text-brand-sky'}`}>{fmtMoney.format(price.total)}</div>
                                            </div>
                                            <button 
                                                onClick={handleInitiateBooking}
                                                disabled={isSubmitting}
                                                className={`px-8 py-3 rounded-xl font-bold transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${isContractor ? 'bg-slate-900 hover:bg-slate-800 text-white' : 'bg-brand-sky hover:bg-brand-sky/90 text-white'}`}
                                            >
                                                {isSubmitting ? 'Processing...' : (isContractor ? 'Request Proforma Invoice' : 'Proceed to Checkout')}
                                            </button>
                                        </div>
                                        { !isContractor && (
                                            <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800">
                                                <div className="flex justify-between font-bold mb-1">
                                                    <span>50% Deposit Due Now</span>
                                                    <span>{fmtMoney.format(price.total * 0.5)}</span>
                                                </div>
                                                <div className="flex justify-between text-blue-600/80">
                                                    <span>Balance (due 7 days before arrival)</span>
                                                    <span>{fmtMoney.format(price.total * 0.5)}</span>
                                                </div>
                                            </div>
                                        )}
                                        <p className="text-[10px] text-slate-400 text-center mt-2">
                                            {isContractor ? 'Proforma invoice will be sent to your finance email.' : 'Includes taxes and fees. Secure payment via PayPal.'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 text-slate-400 italic">
                                        Select dates to generate quote
                                    </div>
                                )}
                            </div>
                         </div>
                    </div>
                </div>
            </main>

            {/* Footer added directly to Booking Page for consistent theme */}
            {!isContractor && <Footer logoUrl={logoUrl} onOpenAdmin={onOpenAdmin} />}

            {/* CHECKOUT MODAL */}
            {checkoutOpen && price && !isContractor && (
                <div className="fixed inset-0 z-[1400] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setCheckoutOpen(false)}></div>
                    <div className="relative max-w-4xl w-full bg-slate-50 rounded-[2rem] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in slide-in-from-bottom-8 duration-300 max-h-[90vh]">
                        {/* Left: Payment Options */}
                        <div className="flex-1 p-8 overflow-y-auto">
                            <h3 className="text-2xl font-serif font-bold text-slate-900 mb-6">Secure Checkout</h3>
                            
                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Payment Method</h4>
                                    <div className="grid gap-3">
                                        <label className={`relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === 'paypal' ? 'border-[#003087] bg-white shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                                            <input type="radio" name="payment" value="paypal" checked={paymentMethod === 'paypal'} onChange={() => setPaymentMethod('paypal')} className="sr-only" />
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-bold text-slate-900">PayPal</span>
                                                    <i className="fa-brands fa-paypal text-xl text-[#003087]"></i>
                                                </div>
                                                <p className="text-xs text-slate-500">International payments (USD/EUR)</p>
                                            </div>
                                            {paymentMethod === 'paypal' && <div className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#003087] rounded-full"></div>}
                                        </label>

                                        <label className={`relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === 'eft' ? 'border-emerald-500 bg-white shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                                            <input type="radio" name="payment" value="eft" checked={paymentMethod === 'eft'} onChange={() => setPaymentMethod('eft')} className="sr-only" />
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-bold text-slate-900">EFT / Bank Transfer</span>
                                                    <i className="fa-solid fa-building-columns text-slate-400"></i>
                                                </div>
                                                <p className="text-xs text-slate-500">Manual proof of payment required</p>
                                            </div>
                                            {paymentMethod === 'eft' && <div className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-emerald-500 rounded-full"></div>}
                                        </label>

                                        <label className={`relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === 'onsite' ? 'border-brand-coral bg-white shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                                            <input type="radio" name="payment" value="onsite" checked={paymentMethod === 'onsite'} onChange={() => setPaymentMethod('onsite')} className="sr-only" />
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-bold text-slate-900">In-person / On-site</span>
                                                    <i className="fa-solid fa-shop text-slate-400"></i>
                                                </div>
                                                <p className="text-xs text-slate-500">Pay deposit now, balance on arrival (Card/Cash)</p>
                                            </div>
                                            {paymentMethod === 'onsite' && <div className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-brand-coral rounded-full"></div>}
                                        </label>
                                    </div>

                                    {(paymentMethod === 'eft' || paymentMethod === 'onsite') && (
                                        <div className={`mt-4 border rounded-xl p-4 text-sm animate-in slide-in-from-top-2 ${paymentMethod === 'onsite' ? 'bg-purple-50 border-purple-100 text-purple-900' : 'bg-emerald-50 border-emerald-100 text-emerald-900'}`}>
                                            
                                            <h5 className="font-bold mb-2 flex items-center gap-2">
                                                <i className="fa-solid fa-circle-info"></i> {paymentMethod === 'onsite' ? 'Deposit Instructions' : 'Banking Details'}
                                            </h5>
                                            
                                            <div className="mb-3 text-xs leading-relaxed space-y-2">
                                                {paymentMethod === 'eft' ? (
                                                    <>
                                                        <p>To secure your reservation, a 50% deposit is required. Please email your proof of payment to <a href={`mailto:${POP_EMAIL}`} className="font-bold underline">{POP_EMAIL}</a>.</p>
                                                        <p>Kindly transfer the funds to the banking details listed below:</p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p>
                                                            50% Deposit (proof of payment must be sent to business email <a href={`mailto:${POP_EMAIL}`} className="font-bold underline">{POP_EMAIL}</a>) is required to secure dates.
                                                        </p>
                                                        <p className="font-bold">The remaining balance is payable via Card or Cash upon arrival.</p>
                                                    </>
                                                )}
                                            </div>

                                            <div className={`grid grid-cols-2 gap-x-4 gap-y-1 text-xs bg-white/50 p-3 rounded-lg border mb-3 ${paymentMethod === 'onsite' ? 'border-purple-100' : 'border-emerald-100'}`}>
                                                <span className={paymentMethod === 'onsite' ? 'text-purple-700' : 'text-emerald-700'}>Bank:</span> <span className="font-bold">{BANKING_DETAILS.bank}</span>
                                                <span className={paymentMethod === 'onsite' ? 'text-purple-700' : 'text-emerald-700'}>Holder:</span> <span className="font-bold">{BANKING_DETAILS.holder}</span>
                                                <span className={paymentMethod === 'onsite' ? 'text-purple-700' : 'text-emerald-700'}>Account:</span> <span className="font-bold">{BANKING_DETAILS.account}</span>
                                                <span className={paymentMethod === 'onsite' ? 'text-purple-700' : 'text-emerald-700'}>Branch:</span> <span className="font-bold">{BANKING_DETAILS.branch}</span>
                                                <span className={paymentMethod === 'onsite' ? 'text-purple-700' : 'text-emerald-700'}>Type:</span> <span className="font-bold">{BANKING_DETAILS.type}</span>
                                            </div>

                                            <div className={`text-xs space-y-1 font-semibold ${paymentMethod === 'onsite' ? 'text-purple-800' : 'text-emerald-800'}`}>
                                                {paymentMethod === 'eft' && <p>Balance payment is due 7 days before check-in date.</p>}
                                                <p>Client to use their name and surname as reference.</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-xs text-slate-500">
                                    <p className="mb-2"><i className="fa-solid fa-lock mr-1"></i> Your transaction is secured with 256-bit SSL encryption.</p>
                                    <p>By clicking "Pay & Complete Booking", you agree to the Terms & Conditions and House Rules previously selected.</p>
                                </div>
                            </div>
                        </div>

                        {/* Right: Order Summary */}
                        <div className="md:w-80 bg-white border-l border-slate-200 p-8 flex flex-col">
                            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Order Summary</h4>
                            
                            <div className="flex-grow space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Accommodation</span>
                                    <span className="font-bold text-slate-900">{fmtMoney.format(price.subtotal)}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 -mt-3 mb-2">
                                    {price.nights} nights, {price.guests} guests
                                </div>

                                {price.discount > 0 && (
                                    <div className="flex justify-between text-sm text-emerald-600">
                                        <span>Discount</span>
                                        <span>-{fmtMoney.format(price.discount)}</span>
                                    </div>
                                )}
                                {price.petFee > 0 && (
                                    <div className="flex justify-between text-sm text-slate-600">
                                        <span>Pet Fee</span>
                                        <span>{fmtMoney.format(price.petFee)}</span>
                                    </div>
                                )}
                                {price.driverFee > 0 && (
                                    <div className="flex justify-between text-sm text-slate-600">
                                        <span>Driver</span>
                                        <span>{fmtMoney.format(price.driverFee)}</span>
                                    </div>
                                )}
                                
                                <div className="border-t border-slate-100 my-4"></div>
                                
                                <div className="flex justify-between items-end">
                                    <span className="font-bold text-slate-900">Total Due</span>
                                    <span className="text-2xl font-black text-slate-900">{fmtMoney.format(price.total)}</span>
                                </div>

                                <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-900 space-y-1">
                                    <div className="flex justify-between font-bold">
                                        <span>50% Deposit Due</span>
                                        <span>{fmtMoney.format(price.total * 0.5)}</span>
                                    </div>
                                    <div className="flex justify-between text-blue-700">
                                        <span>Balance Due</span>
                                        <span>{fmtMoney.format(price.total * 0.5)}</span>
                                    </div>
                                    <p className="text-[10px] text-blue-500 mt-1 italic">
                                        Balance payment is due 7 days before arrival.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 space-y-3">
                                <button 
                                    onClick={handleFinalizeBooking}
                                    disabled={isSubmitting}
                                    className={`w-full py-4 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition transform active:scale-95 flex items-center justify-center gap-2 ${
                                        paymentMethod === 'paypal' ? 'bg-[#003087] hover:bg-[#002870]' :
                                        paymentMethod === 'onsite' ? 'bg-brand-coral hover:bg-purple-600' :
                                        'bg-emerald-600 hover:bg-emerald-700'
                                    }`}
                                >
                                    {isSubmitting ? (
                                        <i className="fa-solid fa-circle-notch animate-spin"></i>
                                    ) : (
                                        <>
                                            {paymentMethod === 'paypal' ? <><i className="fa-brands fa-paypal"></i> Pay with PayPal</> : 'Pay & Complete Booking'}
                                        </>
                                    )}
                                </button>
                                <button 
                                    onClick={() => setCheckoutOpen(false)}
                                    className="w-full py-2 text-sm font-bold text-slate-400 hover:text-slate-600 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {bookingSuccessOpen && lastBooking && (
                <div className="fixed inset-0 z-[1400] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setBookingSuccessOpen(false)}></div>
                    <div className="relative max-w-lg w-full bg-white rounded-[2rem] p-8 text-center animate-in zoom-in-95 duration-200 shadow-2xl">
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-6 shadow-sm">
                            <i className="fa-solid fa-check"></i>
                        </div>
                        <h3 className="text-2xl font-serif font-bold text-slate-900 mb-2">Booking Success!</h3>
                        <p className="text-slate-600 mb-6">Ref: <span className={`font-mono font-bold ${isContractor ? 'text-slate-900' : 'text-brand-sky'}`}>{lastBooking.ref}</span></p>
                        
                        <div className="bg-slate-50 rounded-2xl p-5 text-left mb-6 border border-slate-100 text-sm">
                            <div className="flex justify-between mb-2">
                                <span className="text-slate-500">Dates</span>
                                <span className="font-bold text-slate-900">{lastBooking.checkin} to {lastBooking.checkout}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Total</span>
                                <span className="font-bold text-slate-900">{fmtMoney.format(lastBooking.total)}</span>
                            </div>
                            <div className="flex justify-between mt-2 pt-2 border-t border-slate-200">
                                <span className="text-slate-500">Method</span>
                                <span className="font-bold text-slate-900 uppercase">{isContractor ? 'Invoice' : paymentMethod}</span>
                            </div>
                        </div>

                        { !isContractor && (paymentMethod === 'eft' || paymentMethod === 'onsite') && (
                            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 mb-6 text-left">
                                <h4 className="font-bold text-slate-900 text-sm mb-3 text-center uppercase tracking-wide">Make Payment To</h4>
                                <div className="space-y-2 text-sm text-slate-600">
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>Bank</span>
                                        <span className="font-bold text-slate-900">{BANKING_DETAILS.bank}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>Account Number</span>
                                        <span className="font-bold text-slate-900 font-mono text-base">{BANKING_DETAILS.account}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>Branch Code</span>
                                        <span className="font-bold text-slate-900">{BANKING_DETAILS.branch}</span>
                                    </div>
                                     <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>Account Holder</span>
                                        <span className="font-bold text-slate-900">{BANKING_DETAILS.holder}</span>
                                    </div>
                                    <div className="flex justify-between pt-1">
                                        <span>Reference</span>
                                        <span className="font-bold text-brand-sky">Your Name and Surname</span>
                                    </div>
                                </div>
                                <div className="mt-4 text-xs text-slate-500 bg-white p-3 rounded-lg border border-slate-100 text-center">
                                     Please email Proof of Payment to <a href={`mailto:${POP_EMAIL}`} className="font-bold text-brand-sky underline">{POP_EMAIL}</a>
                                </div>
                            </div>
                        )}

                        <p className="text-sm text-slate-500 mb-6">
                            {isContractor 
                                ? "Your proforma invoice has been sent. Please arrange payment to secure dates."
                                : (paymentMethod === 'eft' || paymentMethod === 'onsite')
                                    ? "Please ensure deposit is made within 24 hours to hold your booking." 
                                    : "Payment link opened in new tab. Confirmation email sent."
                            }
                        </p>

                        <div className="grid gap-3">
                             <a 
                                href={WHATSAPP_LINK}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full bg-green-500 text-white font-bold py-3 rounded-xl hover:bg-green-600 transition flex items-center justify-center gap-2"
                             >
                                <i className="fa-brands fa-whatsapp"></i> Chat with Host
                             </a>
                            <button 
                                onClick={() => {
                                    setBookingSuccessOpen(false);
                                    onBack();
                                }}
                                className="w-full bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition">
                                Return to Home
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};