
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProblemSolution } from './components/ProblemSolution';
import { Gallery } from './components/Gallery';
import { Amenities } from './components/Amenities';
import { Attractions } from './components/Attractions';
import { Reviews } from './components/Reviews';
import { FAQ } from './components/FAQ';
import { BookingPage } from './components/BookingPage';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { BlogList } from './components/BlogList';
import { DEFAULT_LOGO_URL, CMS_STORAGE_KEY, DEFAULT_CONTENT } from './constants';
import { SiteContent } from './types';

function App() {
  const [showAdmin, setShowAdmin] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(DEFAULT_LOGO_URL);
  const [currentView, setCurrentView] = useState<'home' | 'booking' | 'contractor' | 'blog'>('home');
  
  // CMS State
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);

  useEffect(() => {
    // Load CMS Content
    const loadContent = () => {
        const storedContent = localStorage.getItem(CMS_STORAGE_KEY);
        if (storedContent) {
            try {
                setContent({...DEFAULT_CONTENT, ...JSON.parse(storedContent)});
            } catch (e) {
                console.error("Failed to load content", e);
            }
        }
    };
    loadContent();

    // Listen for storage events (updates from AdminDashboard)
    window.addEventListener('storage', loadContent);
    return () => window.removeEventListener('storage', loadContent);
  }, []);

  // Handle back/forward navigation using hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#reserve') {
        setCurrentView('booking');
      } else if (hash === '#contractor') {
        setCurrentView('contractor');
      } else if (hash === '#blog') {
        setCurrentView('blog');
      } else {
        setCurrentView('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Check on initial load
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToBooking = () => {
    window.location.hash = 'reserve';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const navigateToContractor = () => {
    window.location.hash = 'contractor';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const navigateToHome = () => {
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (currentView === 'booking' || currentView === 'contractor') {
    return (
      <div className="font-sans text-slate-700 antialiased selection:bg-brand-sky selection:text-white bg-slate-50 min-h-screen">
        <BookingPage 
          onBack={navigateToHome} 
          logoUrl={logoUrl} 
          mode={currentView === 'contractor' ? 'contractor' : 'guest'}
          onOpenAdmin={() => setShowAdmin(true)}
        />
        {showAdmin && (
          <AdminDashboard 
            onClose={() => setShowAdmin(false)} 
            onLogoGenerated={setLogoUrl} 
          />
        )}
      </div>
    );
  }

  return (
    <div className="font-sans text-slate-700 antialiased selection:bg-brand-sky selection:text-white">
      <Navbar 
        logoUrl={logoUrl} 
        onReserveClick={navigateToBooking} 
        onContractorClick={navigateToContractor}
      />
      <main id="main">
        {currentView === 'blog' ? (
            <div className="pt-20">
                <BlogList posts={content.blog} />
            </div>
        ) : (
            <>
                <Hero onReserve={navigateToBooking} content={content.hero} />
                <ProblemSolution onReserve={navigateToBooking} />
                <Gallery onReserve={navigateToBooking} />
                <Amenities onReserve={navigateToBooking} services={content.services} />
                <Attractions onReserve={navigateToBooking} />
                <Reviews testimonials={content.testimonials} />
                <BlogList posts={content.blog} isPreview />
                <FAQ />
            </>
        )}
      </main>
      <Footer onOpenAdmin={() => setShowAdmin(true)} logoUrl={logoUrl} contact={content.contact} />
      
      {showAdmin && (
        <AdminDashboard 
          onClose={() => setShowAdmin(false)} 
          onLogoGenerated={setLogoUrl} 
        />
      )}
    </div>
  );
}

export default App;
