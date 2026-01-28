import React, { useState, useEffect, useCallback } from 'react';
import { Reveal } from './ui/Reveal';
import { PRICING, STATIC_BLOCKED_DATES, STORAGE_KEY } from '../constants';
import { Booking, PricingResult } from '../types';

const FORMSPREE_URL = 'https://formspree.io/f/mzdpboea';
const fmtMoney = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 });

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

export const BookingSection: React.FC = () => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [selStart, setSelStart] = useState<Date | null>(null);
    const [selEnd, setSelEnd] = useState<Date | null>(null);
    const [baseMonth, setBaseMonth] = useState(new Date());
    const [price, setPrice] = useState<PricingResult | null>(null);
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [bookingSuccessOpen, setBookingSuccessOpen] = useState(false);
    const [lastBooking, setLastBooking] = useState<Booking | null>(null);
    const [petCount, setPetCount] = useState(0);
    const [driverOption, setDriverOption] = useState<'none' | 'shuttle' | 'private'>('none');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Form state
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', purpose: 'Holiday / family break',
        guests: 1, message: ''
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
        if (nights >= 28) discount = subtotal * PRICING.monthlyDiscount;
        else if (nights >= 7) discount = subtotal * PRICING.weeklyDiscount;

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
    }, [selStart, selEnd, formData.guests, petCount, driverOption]);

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

    const handleFinalizeBooking = async () => {
        if (!formData.name || !formData.email || !formData.phone) {
            alert('Please fill in all contact details');
            return;
        }
        if (!selStart || !selEnd || !price) {
            alert('Please select valid dates');
            return;
        }
        
        const blocked = getBlockedSet();
        if(!canSelectRange(selStart, selEnd, blocked)) {
            alert('These dates were just taken! Please select others.');
            setCheckoutOpen(false);
            return;
        }

        setIsSubmitting(true);

        const newBooking: Booking = {
            ref: `SOTB-${Date.now().toString().slice(-6)}`,
            checkin: toISODate(selStart),
            checkout: toISODate(selEnd),
            nights: price.nights,
            total: price.total,
            createdAt: new Date().toISOString(),
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            purpose: formData.purpose,
            guests: formData.guests,
            pets: petCount,
            driverOption: driverOption
        };

        const formPayload = {
            _subject: `Booking Request (Homepage): ${newBooking.ref}`,
            booking_reference: newBooking.ref,
            booking_type: 'Guest/Holiday (Homepage Widget)',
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
            payment_method: 'PayPal / Card'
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
                setCheckoutOpen(false);
                setBookingSuccessOpen(true);
                setSelStart(null);
                setSelEnd(null);
                
                // PayPal Redirect
                window.open('https://paypal.me/StayOnTheBay?locale.x=en_US&country.x=ZA', '_blank');
            } else {
                throw new Error('Submission failed');
            }
        } catch (error) {
            console.error(error);
            alert('Something went wrong submitting your booking. Please try again.');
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
            days.push(<div key={`blank-${i}`} className="h-10 sm:h-11"></div>);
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

            days.push(
                <button
                    key={iso}
                    type="button"
                    disabled={past || isBlocked}
                    onClick={() => handleDateClick(d, blocked)}
                    data-state={state}
                    className={`cal-day h-10 sm:h-11 rounded-2xl border border-white/10 bg-white/5 transition font-extrabold text-sm flex items-center justify-center
                        ${(past || isBlocked) ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/10'}
                    `}
                >
                    {day}
                </button>
            );
        }

        return (
            <div className="bg-white/8 border border-white/12 rounded-3xl p-3 sm:p-4">
                <div className="flex justify-between mb-2">
                    <p className="font-extrabold text-white">{monthDate.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric'})}</p>
                </div>
                <div className="grid grid-cols-7 gap-1 text-xs text-white/70 font-extrabold mb-1 text-center">
                    {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <div key={d} className="py-1">{d}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {days}
                </div>
            </div>
        );
    };

    // Helper to get display rate
    const getRate = (cnt: number) => {
        if (cnt >= 4) return PRICING.rates[4];
        if (cnt === 3) return PRICING.rates[3];
        if (cnt === 2) return PRICING.rates[2];
        return PRICING.rates[1];
    };

    return (
        <section id="book" className="py-20 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(37,99,235,.55),transparent_60%),radial-gradient(800px_500px_at_85%_30%,rgba(168,85,247,.48),transparent_60%),linear-gradient(180deg,rgba(15,23,42,.92),rgba(15,23,42,.92))] text-white relative scroll-mt-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                <Reveal>
                    <h2 className="font-serif text-3xl md:text-5xl font-bold mb-5">Reserve Your Stay</h2>
                    <p className="text-lg md:text-xl text-white/90 mb-10 max-w-3xl mx-auto">
                        Check live availability, get immediate pricing, and secure your booking in just a few clicks.
                    </p>
                </Reveal>

                <div className="grid lg:grid-cols-5 gap-6 items-start">
                    <div className="lg:col-span-3 bg-white/12 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-white/20 shadow-2xl">
                        {/* Calendar */}
                        <div className="text-left">
                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                                <div>
                                    <p className="text-sm font-extrabold uppercase tracking-wider text-white/80">Check Availability</p>
                                    <h3 className="text-xl font-extrabold">1. Select your dates</h3>
                                </div>
                                <div className="inline-flex items-center gap-2 text-sm font-semibold bg-white/10 border border-white/15 rounded-2xl px-3 py-2">
                                    <span className="inline-flex items-center gap-2 text-xs"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> Available</span>
                                    <span className="inline-flex items-center gap-2 text-xs"><span className="w-2 h-2 rounded-full bg-white"></span> Selected</span>
                                </div>
                            </div>

                            <div className="bg-white/10 border border-white/15 rounded-3xl p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-3 mb-3">
                                    <button onClick={() => setBaseMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() - 1, 1))} className="p-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10">
                                        <i className="fa-solid fa-chevron-left"></i>
                                    </button>
                                    <div className="text-center text-sm font-extrabold text-white/85">
                                        Choose check-in & check-out
                                    </div>
                                    <button onClick={() => setBaseMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() + 1, 1))} className="p-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10">
                                        <i className="fa-solid fa-chevron-right"></i>
                                    </button>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    {renderMonth(baseMonth)}
                                    {renderMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() + 1, 1))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <aside className="lg:col-span-2 text-left">
                         <div className="bg-white/12 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-white/20 shadow-2xl sticky top-24">
                            <h3 className="text-xl font-extrabold mb-4 border-b border-white/10 pb-2">Booking Summary</h3>
                            
                            {!price ? (
                                <div className="py-8 text-center opacity-60 italic">
                                    <i className="fa-solid fa-calendar-days text-3xl mb-3 block"></i>
                                    Select dates on the calendar to see rate details.
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                                            <p className="text-[10px] uppercase font-bold text-white/60">Check-in</p>
                                            <p className="font-extrabold text-sm">{selStart?.toLocaleDateString()}</p>
                                        </div>
                                        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                                            <p className="text-[10px] uppercase font-bold text-white/60">Check-out</p>
                                            <p className="font-extrabold text-sm">{selEnd?.toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm items-start">
                                            <div>
                                                <span className="text-white/70 font-semibold block">{price.guests} Guest(s) x {price.nights} nights</span>
                                                <span className="text-[10px] text-white/50 block mt-0.5">Rate: {fmtMoney.format(price.ratePerPerson)} pp/night</span>
                                            </div>
                                            <span className="font-extrabold">{fmtMoney.format(price.subtotal)}</span>
                                        </div>
                                        {price.discount > 0 && (
                                            <div className="flex justify-between text-sm text-emerald-400">
                                                <span className="font-semibold">Special Discount</span>
                                                <span className="font-extrabold">-{fmtMoney.format(price.discount)}</span>
                                            </div>
                                        )}
                                        {price.petFee > 0 && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-white/70 font-semibold">Pet Fee ({petCount}x)</span>
                                                <span className="font-extrabold">{fmtMoney.format(price.petFee)}</span>
                                            </div>
                                        )}
                                        {price.driverFee > 0 && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-white/70 font-semibold">Driver ({driverOption})</span>
                                                <span className="font-extrabold">{fmtMoney.format(price.driverFee)}</span>
                                            </div>
                                        )}
                                        <div className="pt-3 border-t border-white/10 flex justify-between items-end">
                                            <div>
                                                <p className="text-xs font-bold text-white/50">Total Stay Price</p>
                                                <p className="text-2xl font-extrabold">{fmtMoney.format(price.total)}</p>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-bold mb-1 uppercase tracking-widest">Incl. VAT</span>
                                        </div>
                                    </div>

                                    {/* Quick Config */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <label className="text-xs font-bold text-white/70 flex-1">Guests:</label>
                                            <select 
                                                value={formData.guests}
                                                onChange={(e) => setFormData({...formData, guests: parseInt(e.target.value)})}
                                                className="bg-white/10 border border-white/20 rounded-lg text-xs font-bold px-2 py-1 focus:outline-none focus:border-brand-sky w-full"
                                            >
                                                {[1,2,3,4,5,6,7].map(g => (
                                                    <option key={g} value={g} className="text-slate-900">
                                                        {g} Guest{g > 1 ? 's' : ''} (R{getRate(g)} pp)
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <label className="text-xs font-bold text-white/70 flex-1">Pets (R200/ea):</label>
                                            <select 
                                                value={petCount}
                                                onChange={(e) => setPetCount(parseInt(e.target.value))}
                                                className="bg-white/10 border border-white/20 rounded-lg text-xs font-bold px-2 py-1 focus:outline-none focus:border-brand-sky w-full"
                                            >
                                                <option value={0} className="text-slate-900">No Pets</option>
                                                <option value={1} className="text-slate-900">1 Pet (+R200)</option>
                                                <option value={2} className="text-slate-900">2 Pets (+R400)</option>
                                            </select>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={() => setCheckoutOpen(true)}
                                        className="w-full bg-brand-sky hover:bg-brand-sky/90 text-white font-extrabold py-4 rounded-2xl shadow-xl transition transform active:scale-95 flex items-center justify-center gap-2">
                                        Continue to Booking <i className="fa-solid fa-arrow-right text-xs"></i>
                                    </button>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </div>

            {/* Step 2: Checkout / Reservation Overlay */}
            {checkoutOpen && price && (
                <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={() => setCheckoutOpen(false)}></div>
                    <div className="relative w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in slide-in-from-bottom-8 duration-300 max-h-[95vh]">
                        {/* Reservation Details */}
                        <div className="flex-1 p-6 md:p-10 overflow-y-auto">
                            <h3 className="text-2xl font-serif font-bold text-slate-900 mb-6">Complete Your Reservation</h3>
                            
                            <div className="space-y-6">
                                <section>
                                    <h4 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider mb-4">1. Your Details</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-700 ml-1">Full Name</label>
                                            <input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} type="text" placeholder="John Doe" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-brand-sky outline-none" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-700 ml-1">Email Address</label>
                                            <input value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} type="email" placeholder="john@example.com" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-brand-sky outline-none" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-700 ml-1">Phone Number</label>
                                            <input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} type="tel" placeholder="+27 ..." className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-brand-sky outline-none" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-700 ml-1">Trip Purpose</label>
                                            <select value={formData.purpose} onChange={(e) => setFormData({...formData, purpose: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-brand-sky outline-none">
                                                <option>Holiday / Family break</option>
                                                <option>Work / Business</option>
                                                <option>Moving / Relocation</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-700 ml-1">Total Guests</label>
                                            <select 
                                                value={formData.guests}
                                                onChange={(e) => setFormData({...formData, guests: parseInt(e.target.value)})}
                                                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-brand-sky outline-none"
                                            >
                                                {[1,2,3,4,5,6,7].map(g => (
                                                    <option key={g} value={g}>{g} Guest{g > 1 ? 's' : ''} (R{getRate(g)} pp)</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-700 ml-1">Pets</label>
                                            <select 
                                                value={petCount}
                                                onChange={(e) => setPetCount(parseInt(e.target.value))}
                                                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-brand-sky outline-none"
                                            >
                                                <option value={0}>No Pets</option>
                                                <option value={1}>1 Pet (+R200)</option>
                                                <option value={2}>2 Pets (+R400)</option>
                                            </select>
                                        </div>
                                    </div>
                                </section>

                                <section>
                                    <h4 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider mb-4">2. Extras</h4>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                                             <label className="block text-xs font-bold text-slate-700 mb-2">Driver / Airport Transfer</label>
                                             <select
                                                value={driverOption}
                                                onChange={(e) => setDriverOption(e.target.value as any)}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky transition"
                                            >
                                                <option value="none">No, I have transport</option>
                                                <option value="shuttle">Airport Transfer (Per Person) @ R{PRICING.driverRates.shuttle}</option>
                                                <option value="private">Airport Transfer (1-3 people) @ R{PRICING.driverRates.private}</option>
                                            </select>
                                        </div>
                                    </div>
                                </section>

                                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-4">
                                    <i className="fa-solid fa-circle-info text-amber-500 mt-1"></i>
                                    <p className="text-xs text-amber-900 leading-normal">
                                        <strong>Rate & Cancellation Detail:</strong> Your reservation is held for 30 minutes. 
                                        Additional taxes and surcharges may apply depending on your specific requirements. 
                                        Final payment is required to confirm booking.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Full Payout Sidebar */}
                        <div className="w-full md:w-80 bg-slate-50 border-l border-slate-200 p-8 flex flex-col justify-between">
                            <div>
                                <h4 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider mb-6">Full Payout</h4>
                                
                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Accommodation</span>
                                        <span className="font-bold text-slate-900">{fmtMoney.format(price.subtotal)}</span>
                                    </div>
                                    <div className="text-[10px] text-slate-400 text-right -mt-3 italic">
                                        {price.guests} guest(s) @ {fmtMoney.format(price.ratePerPerson)} pp
                                    </div>
                                    
                                    {price.discount > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-emerald-600 font-bold italic">Promo Discount</span>
                                            <span className="text-emerald-600 font-bold">-{fmtMoney.format(price.discount)}</span>
                                        </div>
                                    )}
                                    {price.petFee > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">Pet Fee</span>
                                            <span className="font-bold text-slate-900">{fmtMoney.format(price.petFee)}</span>
                                        </div>
                                    )}
                                    {price.driverFee > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">Driver ({driverOption})</span>
                                            <span className="font-bold text-slate-900">{fmtMoney.format(price.driverFee)}</span>
                                        </div>
                                    )}
                                    <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                                        <span className="text-slate-900 font-extrabold">Total Amount</span>
                                        <span className="text-xl font-black text-slate-900">{fmtMoney.format(price.total)}</span>
                                    </div>
                                </div>
                                
                                <div className="text-[10px] text-slate-400 space-y-2 mb-8">
                                    <p>Disclaimer: Additional taxes and surcharges may apply. The total estimated cost is only available in the currency applicable to the hotel (ZAR).</p>
                                    <p>Confirming your stay constitutes agreement to our house rules and cancellation policy.</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <button 
                                    onClick={handleFinalizeBooking}
                                    disabled={isSubmitting}
                                    className="w-full bg-slate-900 text-white font-black py-4 rounded-xl shadow-lg hover:shadow-xl transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                    {isSubmitting ? 'Processing...' : 'Confirm & Pay Securely'}
                                </button>
                                <button 
                                    onClick={() => setCheckoutOpen(false)}
                                    className="w-full text-slate-500 font-bold text-sm py-2 hover:text-slate-900 transition">
                                    Go Back
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Success State */}
            {bookingSuccessOpen && lastBooking && (
                <div className="fixed inset-0 z-[1300] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-brand-ink/95" onClick={() => setBookingSuccessOpen(false)}></div>
                    <div className="relative max-w-lg w-full bg-white rounded-[2rem] p-8 text-center animate-in zoom-in-95 duration-200 shadow-2xl">
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-6">
                            <i className="fa-solid fa-check-double"></i>
                        </div>
                        <h3 className="text-2xl font-serif font-bold text-slate-900 mb-2">Reservation Initiated!</h3>
                        <p className="text-slate-600 mb-6">Reference: <span className="font-mono font-bold text-brand-sky">{lastBooking.ref}</span></p>
                        
                        <div className="bg-slate-50 rounded-2xl p-5 text-left mb-6 border border-slate-100">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-3">Booking Details</p>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                <span className="text-slate-500">Dates:</span> <span className="font-bold text-slate-900">{lastBooking.checkin} - {lastBooking.checkout}</span>
                                <span className="text-slate-500">Guest:</span> <span className="font-bold text-slate-900">{lastBooking.name}</span>
                                <span className="text-slate-500">Amount Paid:</span> <span className="font-bold text-slate-900">{fmtMoney.format(lastBooking.total)}</span>
                            </div>
                        </div>

                        <p className="text-sm text-slate-500 mb-8 italic">If the payment window didn't open automatically, please check your pop-up blocker or contact us directly.</p>

                        <button 
                            onClick={() => setBookingSuccessOpen(false)}
                            className="w-full bg-brand-sky text-white font-extrabold py-4 rounded-2xl">
                            Return to Homepage
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
};