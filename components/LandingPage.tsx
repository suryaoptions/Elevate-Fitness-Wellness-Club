
import React from 'react';
import { CLUB_SERVICES, CLUB_LOCATIONS } from '../constants';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden">
      <nav className="fixed w-full z-40 bg-black/40 backdrop-blur-2xl border-b border-white/5 py-6 px-12 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <span className="text-2xl font-serif font-bold tracking-tighter">E L E V A T E</span>
        </div>
        <div className="hidden lg:flex space-x-12 text-[10px] uppercase tracking-[0.3em] font-black text-gray-500">
          <a href="#services" className="hover:text-gold transition-colors">Global Hubs</a>
          <a href="#recovery" className="hover:text-gold transition-colors">Modalities</a>
          <a href="#membership" className="hover:text-gold transition-colors">Founding Membership</a>
        </div>
        <button className="px-8 py-2.5 bg-gold text-white text-[10px] uppercase tracking-widest font-black rounded-full shadow-xl shadow-gold/20 hover:bg-white hover:text-black transition-all">
          Join the Elite
        </button>
      </nav>

      <section className="relative h-screen flex items-center justify-center">
        <div className="absolute inset-0 grayscale opacity-30">
          <img src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=2070&auto=format&fit=crop" className="w-full h-full object-cover" alt="Elite Gym" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 text-center px-6 max-w-5xl">
          <p className="text-gold text-xs uppercase tracking-[0.5em] mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">Now Open in London • Tokyo • Mumbai • NYC</p>
          <h1 className="text-6xl md:text-[10rem] font-serif leading-[0.85] mb-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            A Global <span className="italic block md:inline">Legacy.</span>
          </h1>
          <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
            <button className="w-full md:w-auto px-16 py-5 bg-white text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-full hover:bg-gold hover:text-white transition-all shadow-2xl">Start Free Week</button>
            <button className="w-full md:w-auto px-16 py-5 border border-white/20 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-full hover:bg-white/10 transition-all">Explore Locations</button>
          </div>
        </div>
      </section>

      {/* AdSense / Partners Section */}
      <section className="py-20 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-12">
          <p className="text-[9px] text-gray-600 uppercase tracking-widest text-center mb-12">Curated Global Partners</p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 items-center opacity-40 grayscale hover:grayscale-0 transition-all">
            <div className="h-8 flex items-center justify-center font-serif text-xl italic font-bold">VOGUE</div>
            <div className="h-8 flex items-center justify-center font-serif text-xl italic font-bold">ROLEX</div>
            <div className="h-8 flex items-center justify-center font-serif text-xl italic font-bold">EQUINOX</div>
            <div className="h-8 flex items-center justify-center font-serif text-xl italic font-bold">PELOTON</div>
            <div className="h-8 flex items-center justify-center font-serif text-xl italic font-bold">WHOOP</div>
            <div className="h-8 flex items-center justify-center font-serif text-xl italic font-bold">APPLE</div>
          </div>
          <div className="mt-20 w-full h-[250px] bg-white/[0.01] border border-white/5 rounded-[3rem] flex items-center justify-center group overflow-hidden relative">
            <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-xs text-gray-700 uppercase tracking-widest group-hover:text-gold transition-colors">Premium Ad Placement Space</p>
          </div>
        </div>
      </section>

      <section id="services" className="py-40 px-12">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-32 items-center">
          <div className="space-y-12">
            <h2 className="text-5xl md:text-7xl font-serif leading-tight">The Foundation <br/> of <span className="italic text-gold">Longevity.</span></h2>
            <div className="space-y-10">
              {CLUB_SERVICES.map((s, i) => (
                <div key={i} className="flex space-x-8 group">
                  <span className="text-gold font-serif text-3xl opacity-30 group-hover:opacity-100 transition-opacity">0{i+1}</span>
                  <div>
                    <h4 className="text-xl font-serif mb-2">{s.name}</h4>
                    <p className="text-gray-500 text-sm leading-relaxed max-w-md">{s.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[3/4] rounded-[4rem] overflow-hidden border border-white/10 grayscale hover:grayscale-0 transition-all duration-1000">
              <img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2070&auto=format&fit=crop" className="w-full h-full object-cover" alt="Performance" />
            </div>
            <div className="absolute -bottom-12 -right-12 bg-gold p-12 rounded-[3rem] shadow-2xl hidden xl:block">
              <p className="text-4xl font-serif italic mb-2">Global</p>
              <p className="text-[10px] uppercase tracking-[0.2em] font-black">All-Access Membership</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-20 border-t border-white/5 text-center">
        <p className="text-[10px] text-gray-700 uppercase tracking-[0.4em] font-black">© 2024 Elevate Fitness & Wellness • A Global Standard of Excellence</p>
      </footer>
    </div>
  );
};

export default LandingPage;
