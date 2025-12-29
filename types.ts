
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export enum ViewMode {
  Landing = 'landing',
  Chat = 'chat',
  Voice = 'voice'
}

export type AppLanguage = 'en' | 'ja' | 'de' | 'hi' | 'te' | 'ta' | 'kn' | 'bn' | 'ml';

export interface ClubLocation {
  city: string;
  country: string;
  address: string;
}

export interface Service {
  name: string;
  description: string;
  category: 'Training' | 'Wellness' | 'Recovery';
}

export interface Testimonial {
  name: string;
  city: string;
  service: string;
  feedback: string;
}

export type SessionStatus = 'Upcoming' | 'Ongoing' | 'Completed' | 'Missed';

export interface Appointment {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  location: string;
  service: string;
  date: string;
  timeSlot: string;
  status: SessionStatus;
  startTime: Date;
}
