
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GeminiService, GroundingLink } from '../geminiService';
import { Message, ViewMode, AppLanguage, Appointment, SessionStatus } from '../types';
import { TESTIMONIALS, CLUB_LOCATIONS, CLUB_SERVICES } from '../constants';
import VoiceInterface from './VoiceInterface';

interface ExtendedMessage extends Message {
  groundingLinks?: GroundingLink[];
  isPaymentCard?: boolean;
  isTestimonialCard?: boolean;
  isBookingForm?: boolean;
}

const LANGUAGES: { code: AppLanguage, label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'de', label: 'Deutsch' },
  { code: 'ja', label: '日本語' }
];

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Chat);
  const [appLang, setAppLang] = useState<AppLanguage>('en');
  const [messages, setMessages] = useState<ExtendedMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Namaste and Welcome to Elevate Global. I am your personal wellness concierge. How can I guide your journey to excellence today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const geminiRef = useRef(new GeminiService());

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen, isTyping]);

  // Rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonialIdx(prev => (prev + 1) % TESTIMONIALS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const getUserLocation = (): Promise<{ latitude: number, longitude: number } | undefined> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) resolve(undefined);
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        () => resolve(undefined),
        { timeout: 5000 }
      );
    });
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: ExtendedMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = inputValue;
    setInputValue('');
    setIsTyping(true);

    const lowerInput = currentInput.toLowerCase();
    const isPaymentQuery = ['pay', 'card', 'price', 'cost', 'fee', 'membership', 'visa', 'mastercard', 'trial'].some(k => lowerInput.includes(k));
    const isBookingQuery = ['book', 'appointment', 'session', 'reserve', 'schedule'].some(k => lowerInput.includes(k));
    const isTestimonialQuery = ['review', 'testimonial', 'happy', 'satisfied', 'result'].some(k => lowerInput.includes(k));
    
    let latLng;
    if (['near', 'location', 'km', 'travel', 'reach', 'auto', 'taxi', 'metro'].some(k => lowerInput.includes(k))) {
      latLng = await getUserLocation();
    }

    const { text, groundingLinks } = await geminiRef.current.sendMessage(currentInput, latLng);
    
    const assistantMsg: ExtendedMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: text,
      timestamp: new Date(),
      groundingLinks: groundingLinks,
      isPaymentCard: isPaymentQuery,
      isBookingForm: isBookingQuery,
      isTestimonialCard: isTestimonialQuery || (!isBookingQuery && Math.random() > 0.7)
    };

    setMessages(prev => [...prev, assistantMsg]);
    setIsTyping(false);
  };

  const addAppointment = (appt: Appointment) => {
    setAppointments(prev => [...prev, appt]);
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content: `Your appointment is confirmed for ${appt.date} at ${appt.timeSlot}. A confirmation email has been sent to ${appt.email}.`,
      timestamp: new Date()
    }]);
  };

  const cancelAppointment = (id: string) => {
    setAppointments(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="fixed bottom-6 right-6 w-[95vw] md:w-[500px] max-h-[850px] h-[90vh] bg-[#050505] rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.95)] border border-white/10 flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-20 duration-500 ease-out">
      {/* Platinum Header */}
      <div className="p-8 pb-4 bg-gradient-to-b from-gold/15 to-transparent">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-5">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gold flex items-center justify-center rotate-3 shadow-2xl shadow-gold/20">
                <span className="text-white font-serif text-3xl font-bold -rotate-3">E</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-[#050505] rounded-full"></div>
            </div>
            <div>
              <h3 className="font-serif text-white text-2xl tracking-tight leading-none mb-2">Concierge Elite</h3>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-gold animate-pulse"></span>
                <p className="text-[9px] text-gold uppercase tracking-[0.4em] font-black opacity-80">Global Network Status: Active</p>
              </div>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-3 text-gray-500 hover:text-white transition-colors bg-white/5 rounded-full">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth={2.5}/></svg>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/5 rounded-3xl border border-white/5 mb-6">
          <button onClick={() => setViewMode(ViewMode.Chat)} className={`py-3 text-[10px] uppercase tracking-[0.3em] font-black rounded-2xl transition-all ${viewMode === ViewMode.Chat ? 'bg-gold text-white shadow-xl' : 'text-gray-500 hover:text-gray-300'}`}>Text Assistant</button>
          <button onClick={() => setViewMode(ViewMode.Voice)} className={`py-3 text-[10px] uppercase tracking-[0.3em] font-black rounded-2xl transition-all ${viewMode === ViewMode.Voice ? 'bg-gold text-white shadow-xl' : 'text-gray-500 hover:text-gray-300'}`}>Voice Concierge</button>
        </div>

        <div className="relative">
          <select 
            value={appLang}
            onChange={(e) => setAppLang(e.target.value as AppLanguage)}
            className="w-full bg-white/5 border border-white/10 text-[10px] text-gray-400 rounded-2xl px-5 py-3 focus:outline-none appearance-none font-black uppercase tracking-widest cursor-pointer hover:bg-white/10 transition-all text-center"
          >
            {LANGUAGES.map(l => <option key={l.code} value={l.code} className="bg-[#050505]">{l.label}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {viewMode === ViewMode.Chat ? (
          <div className="h-full flex flex-col px-8">
            <div className="flex-1 overflow-y-auto space-y-8 pr-2 no-scrollbar pb-12">
              {/* Active Sessions Dashboard */}
              {appointments.length > 0 && (
                <div className="space-y-4">
                  <p className="text-[9px] text-gold uppercase tracking-[0.4em] font-black">Active Member Dashboard</p>
                  {appointments.map(appt => (
                    <SessionCard key={appt.id} appt={appt} onCancel={() => cancelAppointment(appt.id)} />
                  ))}
                </div>
              )}

              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
                  <div className="flex flex-col space-y-4 max-w-[94%]">
                    <div className={`rounded-[2rem] px-7 py-5 text-[15px] leading-[1.6] shadow-2xl ${msg.role === 'user' ? 'bg-gold text-white rounded-tr-none' : 'bg-white/[0.04] text-gray-200 rounded-tl-none border border-white/10 backdrop-blur-xl font-light'}`}>
                      {msg.content}
                    </div>
                    {msg.isBookingForm && (
                      <BookingForm onConfirm={addAppointment} />
                    )}
                    {msg.isTestimonialCard && (
                      <TestimonialCard testimonial={TESTIMONIALS[activeTestimonialIdx]} />
                    )}
                    {msg.isPaymentCard && (
                      <PaymentCard />
                    )}
                    {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                      <div className="space-y-3">
                        {msg.groundingLinks.map((link, idx) => (
                          <GroundingLinkCard key={idx} link={link} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            
            <form onSubmit={handleSend} className="mb-12 flex items-center space-x-4 bg-white/[0.04] border border-white/10 rounded-[2.5rem] p-3 shadow-2xl focus-within:border-gold/60 transition-all backdrop-blur-md">
              <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="Inquire or book elite wellness..." className="flex-1 bg-transparent px-8 py-4 text-base text-white focus:outline-none placeholder:text-gray-700 font-light" />
              <button type="submit" className="w-16 h-16 bg-gold rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-105 active:scale-95 transition-all shadow-gold/20"><svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 12h14M12 5l7 7-7 7" /></svg></button>
            </form>
          </div>
        ) : (
          <VoiceInterface onClose={() => setViewMode(ViewMode.Chat)} />
        )}
      </div>
      
      <div className="px-12 py-6 text-center border-t border-white/5 bg-black/50 backdrop-blur-md">
        <p className="text-[9px] text-gray-700 uppercase tracking-[0.6em] font-black">Platinum Global Standards • Secure Concierge Interface</p>
      </div>
    </div>
  );
};

// Sub-components for better organization

const SessionCard: React.FC<{ appt: Appointment, onCancel: () => void }> = ({ appt, onCancel }) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [status, setStatus] = useState<SessionStatus>(appt.status);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const diff = appt.startTime.getTime() - now.getTime();
      
      if (diff > 0) {
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
        setStatus('Upcoming');
      } else if (diff > -2700000) { // 45 minutes
        setTimeLeft('Active Session');
        setStatus('Ongoing');
      } else {
        setTimeLeft('Completed');
        setStatus('Completed');
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [appt.startTime]);

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-[2rem] p-6 space-y-4 animate-in fade-in zoom-in duration-500">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className={`w-2 h-2 rounded-full ${status === 'Ongoing' ? 'bg-green-500 animate-pulse' : 'bg-gold'}`}></span>
            <p className="text-[10px] text-white uppercase tracking-widest font-black">{status}</p>
          </div>
          <h4 className="text-white font-serif">{appt.service}</h4>
          <p className="text-[10px] text-gray-500">{appt.location}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-serif text-gold">{timeLeft}</p>
          <p className="text-[8px] text-gray-600 uppercase tracking-widest">Duration: 45m</p>
        </div>
      </div>
      <div className="flex space-x-2 pt-2 border-t border-white/5">
        {status === 'Upcoming' && (
          <button onClick={onCancel} className="text-[8px] uppercase tracking-widest text-red-400 hover:text-red-300 font-black">Cancel Appointment</button>
        )}
        <div className="flex-1" />
        <div className="flex items-center space-x-1">
          <svg className="w-3 h-3 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeWidth={2}/></svg>
          <span className="text-[8px] uppercase tracking-widest text-gold font-black">Alerts Active</span>
        </div>
      </div>
    </div>
  );
};

const BookingForm: React.FC<{ onConfirm: (a: Appointment) => void }> = ({ onConfirm }) => {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', city: 'Mumbai', location: CLUB_LOCATIONS[0].address, service: CLUB_SERVICES[0].name, date: '', time: '09:00'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const [h, m] = form.time.split(':').map(Number);
    const dateObj = new Date(form.date);
    dateObj.setHours(h, m, 0, 0);

    onConfirm({
      id: Math.random().toString(36).substr(2, 9),
      ...form,
      country: 'India',
      status: 'Upcoming',
      timeSlot: form.time,
      startTime: dateObj
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white/[0.03] border border-gold/30 rounded-[2.5rem] p-8 space-y-6 animate-in zoom-in-95 duration-500">
      <h4 className="text-white font-serif text-xl italic">Reserve Your Session</h4>
      <div className="grid grid-cols-1 gap-4">
        <input required type="text" placeholder="Full Name" className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-gold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        <input required type="email" placeholder="Email Address" className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-gold" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
        <div className="grid grid-cols-2 gap-4">
          <select className="bg-white/5 border border-white/10 rounded-xl p-4 text-[10px] text-white focus:outline-none" value={form.service} onChange={e => setForm({...form, service: e.target.value})}>
            {CLUB_SERVICES.map(s => <option key={s.name} value={s.name} className="bg-black">{s.name}</option>)}
          </select>
          <select className="bg-white/5 border border-white/10 rounded-xl p-4 text-[10px] text-white focus:outline-none" value={form.location} onChange={e => setForm({...form, location: e.target.value})}>
            {CLUB_LOCATIONS.map(l => <option key={l.city} value={l.address} className="bg-black">{l.city}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <input required type="date" className="bg-white/5 border border-white/10 rounded-xl p-4 text-[10px] text-white focus:outline-none" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
          <select className="bg-white/5 border border-white/10 rounded-xl p-4 text-[10px] text-white focus:outline-none" value={form.time} onChange={e => setForm({...form, time: e.target.value})}>
            {['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'].map(t => <option key={t} value={t} className="bg-black">{t}</option>)}
          </select>
        </div>
      </div>
      <button type="submit" className="w-full py-4 bg-gold text-white text-[10px] uppercase tracking-widest font-black rounded-full shadow-2xl hover:bg-white hover:text-black transition-all">Confirm Appointment</button>
    </form>
  );
};

const TestimonialCard: React.FC<{ testimonial: any }> = ({ testimonial }) => (
  <div className="bg-gold/5 border border-gold/20 rounded-[2.2rem] p-8 space-y-4 animate-in fade-in duration-1000 italic">
    <div className="flex items-center space-x-1 mb-2">
      {[1,2,3,4,5].map(i => <svg key={i} className="w-3 h-3 text-gold fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>)}
    </div>
    <p className="text-gray-300 text-sm leading-relaxed">"{testimonial.feedback}"</p>
    <div>
      <p className="text-white text-[10px] uppercase tracking-widest font-black not-italic">{testimonial.name}</p>
      <p className="text-gold text-[8px] uppercase tracking-widest font-bold not-italic">{testimonial.city} • {testimonial.service}</p>
    </div>
  </div>
);

const PaymentCard: React.FC = () => (
  <div className="bg-white/[0.03] border border-gold/40 rounded-[2.5rem] p-10 space-y-8 animate-in zoom-in-95 duration-700 shadow-2xl relative overflow-hidden group">
    <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
    <div className="relative flex justify-between items-start">
      <div>
        <p className="text-[10px] text-gold uppercase tracking-[0.4em] font-black mb-2">Global Passport</p>
        <h4 className="text-white text-2xl font-serif italic mb-1">Elite Membership</h4>
        <p className="text-[11px] text-gray-500 leading-relaxed max-w-[200px]">Unlock all 17 global hubs including Indian metros and NYC.</p>
      </div>
      <div className="grid grid-cols-2 gap-1.5 opacity-60">
        {['VISA', 'MC', 'AMEX', 'DISC', 'MAES'].map(card => (
          <div key={card} className="px-1.5 py-0.5 border border-white/20 rounded text-[7px] font-black text-white text-center">{card}</div>
        ))}
      </div>
    </div>
    <div className="relative space-y-4">
      <button className="w-full py-5 bg-gold text-white text-[11px] uppercase tracking-[0.3em] font-black rounded-full hover:bg-white hover:text-black transition-all shadow-2xl shadow-gold/20 active:scale-95">Start 1-Week Free Trial</button>
      <div className="flex items-center justify-between px-2">
        <span className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">Pricing: Regional tiers active</span>
        <span className="text-[9px] text-gold font-black uppercase tracking-widest">Secured by SSL</span>
      </div>
    </div>
  </div>
);

const GroundingLinkCard: React.FC<{ link: GroundingLink }> = ({ link }) => (
  <a href={link.uri} target="_blank" className="flex items-center space-x-5 bg-white/[0.03] border border-gold/30 p-6 rounded-[2.2rem] hover:bg-gold/15 transition-all group shadow-xl">
    <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center group-hover:scale-110 transition-transform"><svg className="w-6 h-6 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg></div>
    <div className="flex-1 overflow-hidden"><p className="text-[10px] text-gold uppercase tracking-[0.2em] font-black mb-1 italic">Transit & Arrival</p><p className="text-sm text-white truncate font-medium group-hover:translate-x-1 transition-transform">{link.title}</p></div>
    <svg className="w-5 h-5 text-gray-700 group-hover:text-gold transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7-7 7" /></svg>
  </a>
);

export default ChatWidget;
