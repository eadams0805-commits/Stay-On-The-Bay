
import React, { useState, useEffect } from 'react';
import { Booking, SiteContent, BlogPost, Testimonial, ServiceItem } from '../types';
import { STORAGE_KEY, CMS_STORAGE_KEY, DEFAULT_CONTENT } from '../constants';
import { LogoGenerator } from './LogoGenerator';

interface AdminDashboardProps {
    onClose: () => void;
    onLogoGenerated: (url: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose, onLogoGenerated }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState(false);

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
    
    const [view, setView] = useState<'bookings' | 'blog' | 'content' | 'settings'>('bookings');
    const [showLogoGen, setShowLogoGen] = useState(false);

    // Blog Editor State
    const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
    const [isCreatingPost, setIsCreatingPost] = useState(false);

    useEffect(() => {
        // Load Bookings
        const storedBookings = localStorage.getItem(STORAGE_KEY);
        if (storedBookings) {
            try {
                setBookings(JSON.parse(storedBookings));
            } catch (e) {
                console.error("Failed to load bookings", e);
            }
        }

        // Load CMS Content
        const storedContent = localStorage.getItem(CMS_STORAGE_KEY);
        if (storedContent) {
            try {
                setContent({...DEFAULT_CONTENT, ...JSON.parse(storedContent)});
            } catch (e) {
                console.error("Failed to load content", e);
            }
        }
    }, []);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === 'admin123') {
            setIsAuthenticated(true);
        } else {
            setLoginError(true);
        }
    };

    const saveContent = (newContent: SiteContent) => {
        setContent(newContent);
        localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(newContent));
        // Force reload to apply changes if using simple props passing, 
        // ideally App would listen to storage or use context, but for this demo a refresh is sometimes needed or we rely on App polling/context.
        // For now, we update local state which should reflect if we were using a Context.
        // Since we aren't using a Context provider in this file's scope, we rely on App.tsx to pick it up or reload.
        window.dispatchEvent(new Event('storage')); // Notify other components
    };

    const handleDeleteBooking = (ref: string) => {
        if (confirm('Are you sure you want to cancel this booking?')) {
            const updated = bookings.filter(b => b.ref !== ref);
            setBookings(updated);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
    };

    const handleSavePost = (post: BlogPost) => {
        let updatedPosts = [...content.blog];
        const existingIndex = updatedPosts.findIndex(p => p.id === post.id);
        
        if (existingIndex >= 0) {
            updatedPosts[existingIndex] = post;
        } else {
            updatedPosts.push(post);
        }

        saveContent({ ...content, blog: updatedPosts });
        setEditingPost(null);
        setIsCreatingPost(false);
    };

    const handleDeletePost = (id: string) => {
        if (confirm('Delete this post?')) {
            const updatedPosts = content.blog.filter(p => p.id !== id);
            saveContent({ ...content, blog: updatedPosts });
        }
    };

    const handleUpdateHero = (field: string, value: string) => {
        saveContent({
            ...content,
            hero: { ...content.hero, [field]: value }
        });
    };

    const fmtMoney = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 });
    const totalRevenue = bookings.reduce((sum, b) => sum + b.total, 0);

    if (!isAuthenticated) {
        return (
            <div className="fixed inset-0 z-[1400] bg-slate-900 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                    <div className="text-center mb-6">
                        <i className="fa-solid fa-lock text-4xl text-brand-sky mb-4"></i>
                        <h2 className="text-2xl font-bold text-slate-900">Admin Access</h2>
                        <p className="text-slate-500">Please enter your password to continue.</p>
                    </div>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <input 
                                type="password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-sky outline-none"
                                placeholder="Password"
                                autoFocus
                            />
                            {loginError && <p className="text-red-500 text-sm mt-2 font-bold">Incorrect password</p>}
                        </div>
                        <div className="flex gap-3">
                            <button type="submit" className="flex-1 bg-brand-sky text-white font-bold py-3 rounded-xl hover:bg-brand-sky/90 transition">Login</button>
                            <button type="button" onClick={onClose} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition">Cancel</button>
                        </div>
                    </form>
                    <p className="text-xs text-center text-slate-400 mt-6">Hint: admin123</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[1300] bg-slate-100 flex flex-col animate-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-md shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-sky rounded-lg flex items-center justify-center font-bold text-xl">
                        <i className="fa-solid fa-gauge-high"></i>
                    </div>
                    <div>
                        <h2 className="font-serif font-bold text-xl">CMS Dashboard</h2>
                        <p className="text-xs text-slate-400">Manage Content & Bookings</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <a href="/" target="_blank" className="text-xs font-bold text-slate-400 hover:text-white transition"><i className="fa-solid fa-arrow-up-right-from-square mr-1"></i> View Site</a>
                    <button onClick={onClose} className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition text-sm font-bold">
                        Close
                    </button>
                </div>
            </div>

            <div className="flex flex-grow overflow-hidden">
                {/* Sidebar */}
                <div className="w-64 bg-white border-r border-slate-200 p-4 hidden md:flex flex-col gap-2">
                    <NavBtn icon="fa-calendar-check" label="Bookings" active={view === 'bookings'} onClick={() => setView('bookings')} />
                    <NavBtn icon="fa-newspaper" label="Blog Posts" active={view === 'blog'} onClick={() => setView('blog')} />
                    <NavBtn icon="fa-pen-to-square" label="Site Content" active={view === 'content'} onClick={() => setView('content')} />
                    <NavBtn icon="fa-sliders" label="Settings" active={view === 'settings'} onClick={() => setView('settings')} />
                </div>

                {/* Main Content */}
                <div className="flex-grow overflow-y-auto p-6 md:p-10">
                    
                    {/* BOOKINGS VIEW */}
                    {view === 'bookings' && (
                        <div className="max-w-6xl mx-auto">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                                <StatCard label="Total Revenue" value={fmtMoney.format(totalRevenue)} />
                                <StatCard label="Total Bookings" value={bookings.length.toString()} />
                                <StatCard label="Pending" value={bookings.filter(b => new Date(b.checkin) >= new Date()).length.toString()} color="text-brand-sky" />
                            </div>

                            <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Reservations</h3>
                            
                            {bookings.length === 0 ? (
                                <EmptyState message="No bookings found." />
                            ) : (
                                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-6 py-4 font-bold text-slate-700">Guest</th>
                                                <th className="px-6 py-4 font-bold text-slate-700">Dates</th>
                                                <th className="px-6 py-4 font-bold text-slate-700">Amount</th>
                                                <th className="px-6 py-4 font-bold text-slate-700 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {bookings.slice().reverse().map((b) => (
                                                <tr key={b.ref} className="hover:bg-slate-50/50">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-slate-900">{b.name}</div>
                                                        <div className="text-xs text-slate-500">{b.ref}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600">
                                                        {b.checkin} <i className="fa-solid fa-arrow-right mx-1 text-xs"></i> {b.checkout}
                                                    </td>
                                                    <td className="px-6 py-4 font-bold text-slate-900">{fmtMoney.format(b.total)}</td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button onClick={() => handleDeleteBooking(b.ref)} className="text-red-500 hover:text-red-700 font-bold text-xs">Cancel</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* BLOG VIEW */}
                    {view === 'blog' && (
                        <div className="max-w-4xl mx-auto">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-bold text-slate-900">Blog Posts</h3>
                                <button 
                                    onClick={() => {
                                        setEditingPost({
                                            id: Date.now().toString(),
                                            title: '',
                                            slug: '',
                                            excerpt: '',
                                            content: '',
                                            image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
                                            date: new Date().toISOString().split('T')[0],
                                            status: 'draft'
                                        });
                                        setIsCreatingPost(true);
                                    }}
                                    className="bg-brand-sky text-white px-4 py-2 rounded-xl font-bold hover:bg-brand-sky/90 transition shadow"
                                >
                                    <i className="fa-solid fa-plus mr-2"></i> New Post
                                </button>
                            </div>

                            {(isCreatingPost || editingPost) ? (
                                <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-200 animate-in slide-in-from-right-4">
                                    <h4 className="font-bold text-lg mb-4">{isCreatingPost ? 'Create New Post' : 'Edit Post'}</h4>
                                    <div className="space-y-4">
                                        <InputGroup label="Title" value={editingPost?.title} onChange={v => setEditingPost({...editingPost!, title: v, slug: v.toLowerCase().replace(/ /g, '-')})} />
                                        <InputGroup label="Slug (URL)" value={editingPost?.slug} onChange={v => setEditingPost({...editingPost!, slug: v})} />
                                        <InputGroup label="Excerpt" value={editingPost?.excerpt} onChange={v => setEditingPost({...editingPost!, excerpt: v})} asTextarea />
                                        <InputGroup label="Content (HTML supported)" value={editingPost?.content} onChange={v => setEditingPost({...editingPost!, content: v})} asTextarea rows={6} />
                                        <InputGroup label="Image URL" value={editingPost?.image} onChange={v => setEditingPost({...editingPost!, image: v})} />
                                        
                                        <div className="flex gap-4 pt-4">
                                            <button 
                                                onClick={() => handleSavePost(editingPost!)} 
                                                className="bg-brand-sky text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-sky/90 transition"
                                            >
                                                Save Post
                                            </button>
                                            <button 
                                                onClick={() => { setEditingPost(null); setIsCreatingPost(false); }}
                                                className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-bold hover:bg-slate-200 transition"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {content.blog.length === 0 ? <EmptyState message="No blog posts yet." /> : content.blog.map(post => (
                                        <div key={post.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center group hover:shadow-md transition">
                                            <div className="flex gap-4 items-center">
                                                <img src={post.image} className="w-16 h-16 rounded-lg object-cover" alt="" />
                                                <div>
                                                    <h4 className="font-bold text-slate-900 text-lg group-hover:text-brand-sky transition">{post.title}</h4>
                                                    <div className="flex gap-2 text-xs text-slate-500 mt-1">
                                                        <span>{post.date}</span>
                                                        <span>•</span>
                                                        <span className={`uppercase font-bold ${post.status === 'published' ? 'text-emerald-500' : 'text-amber-500'}`}>{post.status}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => setEditingPost(post)} className="p-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-brand-sky hover:text-white transition"><i className="fa-solid fa-pen"></i></button>
                                                <button onClick={() => handleDeletePost(post.id)} className="p-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-red-500 hover:text-white transition"><i className="fa-solid fa-trash"></i></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* CONTENT EDIT VIEW */}
                    {view === 'content' && (
                        <div className="max-w-4xl mx-auto space-y-8">
                            <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                                <h3 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Hero Section</h3>
                                <div className="space-y-4">
                                    <InputGroup label="Main Title" value={content.hero.title} onChange={v => handleUpdateHero('title', v)} />
                                    <InputGroup label="Subtitle" value={content.hero.subtitle} onChange={v => handleUpdateHero('subtitle', v)} asTextarea />
                                    <InputGroup label="Background Image URL" value={content.hero.bgImage} onChange={v => handleUpdateHero('bgImage', v)} />
                                </div>
                            </section>

                            <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                                <h3 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Services / Amenities</h3>
                                <div className="space-y-4">
                                    {content.services.map((service, idx) => (
                                        <div key={service.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                                            <h4 className="font-bold text-sm text-slate-400 uppercase mb-2">Service #{idx + 1}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <InputGroup label="Title" value={service.title} onChange={v => {
                                                    const newServices = [...content.services];
                                                    newServices[idx].title = v;
                                                    saveContent({ ...content, services: newServices });
                                                }} />
                                                <InputGroup label="Icon Class (FontAwesome)" value={service.icon} onChange={v => {
                                                    const newServices = [...content.services];
                                                    newServices[idx].icon = v;
                                                    saveContent({ ...content, services: newServices });
                                                }} />
                                                <div className="md:col-span-2">
                                                    <InputGroup label="Description" value={service.desc} onChange={v => {
                                                        const newServices = [...content.services];
                                                        newServices[idx].desc = v;
                                                        saveContent({ ...content, services: newServices });
                                                    }} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    )}

                    {/* SETTINGS VIEW */}
                    {view === 'settings' && (
                        <div className="max-w-3xl mx-auto">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">Tools & Settings</h3>
                            
                            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between gap-6 mb-6">
                                <div>
                                    <h4 className="font-bold text-lg text-slate-900 mb-2">Logo Generator</h4>
                                    <p className="text-slate-500 text-sm mb-4">
                                        Use AI to generate a new watercolor logo for the website.
                                    </p>
                                    <button 
                                        onClick={() => setShowLogoGen(true)}
                                        className="bg-brand-sky text-white px-6 py-3 rounded-xl font-bold shadow hover:bg-brand-sky/90 transition"
                                    >
                                        Open Generator
                                    </button>
                                </div>
                                <div className="hidden sm:block text-slate-200 text-6xl">
                                    <i className="fa-solid fa-palette"></i>
                                </div>
                            </div>

                            <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                                <h3 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">SEO & Meta</h3>
                                <div className="space-y-4">
                                    <InputGroup label="Contact Email" value={content.contact.email} onChange={v => saveContent({...content, contact: {...content.contact, email: v}})} />
                                    <InputGroup label="Phone" value={content.contact.phone} onChange={v => saveContent({...content, contact: {...content.contact, phone: v}})} />
                                </div>
                            </section>
                        </div>
                    )}
                </div>
            </div>

            {showLogoGen && (
                <LogoGenerator 
                    onClose={() => setShowLogoGen(false)} 
                    onLogoGenerated={(url) => {
                        onLogoGenerated(url);
                        setShowLogoGen(false);
                    }} 
                />
            )}
        </div>
    );
};

// UI Components for Admin Dashboard
const NavBtn: React.FC<{icon: string, label: string, active: boolean, onClick: () => void}> = ({ icon, label, active, onClick }) => (
    <button 
        onClick={onClick}
        className={`text-left px-4 py-3 rounded-xl font-bold transition flex items-center gap-3 ${active ? 'bg-slate-100 text-brand-sky' : 'text-slate-600 hover:bg-slate-50'}`}
    >
        <i className={`fa-solid ${icon} w-5`}></i> {label}
    </button>
);

const StatCard: React.FC<{label: string, value: string, color?: string}> = ({ label, value, color = 'text-slate-900' }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</p>
        <p className={`text-3xl font-black ${color}`}>{value}</p>
    </div>
);

const EmptyState: React.FC<{message: string}> = ({ message }) => (
    <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
        <p className="text-slate-500">{message}</p>
    </div>
);

const InputGroup: React.FC<{label: string, value?: string, onChange: (v: string) => void, asTextarea?: boolean, rows?: number}> = ({ label, value, onChange, asTextarea, rows }) => (
    <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{label}</label>
        {asTextarea ? (
            <textarea 
                value={value} 
                onChange={e => onChange(e.target.value)} 
                rows={rows || 3}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-sky outline-none bg-slate-50"
            />
        ) : (
            <input 
                type="text" 
                value={value} 
                onChange={e => onChange(e.target.value)} 
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-sky outline-none bg-slate-50"
            />
        )}
    </div>
);
