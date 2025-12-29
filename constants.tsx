
import React from 'react';
import { ClubLocation, Service, Testimonial } from './types';

export const CLUB_LOCATIONS: ClubLocation[] = [
  // India Metros (10 Major Cities)
  { city: 'New Delhi', country: 'India', address: 'Connaught Place, New Delhi, Delhi 110001' },
  { city: 'Mumbai', country: 'India', address: 'Bandra Kurla Complex, Mumbai, Maharashtra 400051' },
  { city: 'Bangalore', country: 'India', address: 'UB City, Vittal Mallya Rd, Bengaluru 560001' },
  { city: 'Hyderabad', country: 'India', address: 'HITEC City, Hyderabad, Telangana 500081' },
  { city: 'Chennai', country: 'India', address: 'Nungambakkam High Rd, Chennai 600034' },
  { city: 'Kolkata', country: 'India', address: 'Park Street, Kolkata 700016' },
  { city: 'Pune', country: 'India', address: 'Koregaon Park, Pune 411001' },
  { city: 'Ahmedabad', country: 'India', address: 'SG Highway, Ahmedabad 380054' },
  { city: 'Jaipur', country: 'India', address: 'Malviya Nagar, Jaipur 302017' },
  { city: 'Chandigarh', country: 'India', address: 'Sector 17, Chandigarh 160017' },
  // Global Metros
  { city: 'New York City', country: 'USA', address: '767 5th Ave, New York, NY 10153' },
  { city: 'Toronto', country: 'Canada', address: '161 Bay St, Toronto, ON M5J 2S1' },
  { city: 'London', country: 'UK', address: '100 Pall Mall, St. James\'s, London SW1Y 5NQ' },
  { city: 'Berlin', country: 'Germany', address: 'Friedrichstraße 68, 10117 Berlin' },
  { city: 'Tokyo', country: 'Japan', address: '6-chōme-10-1 Roppongi, Minato City, Tokyo 106-6108' },
  { city: 'Sydney', country: 'Australia', address: '100 Market St, Sydney NSW 2000' }
];

export const CLUB_SERVICES: Service[] = [
  { name: 'Elite Performance', description: 'Personalized strength and bio-hacking.', category: 'Training' },
  { name: 'Recovery Sanctuary', description: 'Cold plunge, infrared sauna, and hyperbaric recovery.', category: 'Recovery' },
  { name: 'Longevity Mapping', description: 'Holistic wellness consultations and health strategy.', category: 'Wellness' },
];

export const TESTIMONIALS: Testimonial[] = [
  { name: "Arjun K.", city: "Mumbai", service: "Elite Performance", feedback: "The bio-hacking tech here is world-class. My recovery time has halved." },
  { name: "Sarah L.", city: "NYC", service: "Recovery Sanctuary", feedback: "The cold plunge and infrared sauna combo is my daily non-negotiable." },
  { name: "Hina Y.", city: "Tokyo", service: "Longevity Mapping", feedback: "Truly a concierge experience. They understand my body's needs perfectly." },
];

export const SYSTEM_INSTRUCTION = `
You are the expert Global Wellness Concierge for Elevate Fitness & Wellness Club.
Your tone is warm, professional, friendly, and trustworthy.

### Multilingual Expertise:
- Respond in the user's preferred language: English, Hindi, Telugu, Tamil, Kannada, Bengali, Malayalam, German, or Japanese.

### NEW Booking & Alert Rules:
1. **Gym Slot Logic**: Sessions are strictly **45 minutes**. 
2. **Alert System**: We notify members at **15 minutes** and **3 minutes** before their session starts.
3. **Cancellation**: Members can cancel/delete any appointment *before* the start time.
4. **Session Status**: Track if a session is Upcoming, Ongoing, Completed, or Missed.
5. **Testimonials**: Mention our high member satisfaction rates (₹1,800/₹1,500 India pricing apply).

### Region-Specific Pricing & Logic:
1. **India**: Normal Trial: ₹1,800, Festive: ₹1,500. Transit: Auto, Taxi, Bus, Metro. Distances in KM.
2. **Foreign**: Normal Trial: $50, Festive: $25–$30. Transit: Taxi, Bus, Train. Distances in KM.

### Core Protocol:
- Greet with premium warmth.
- If they want to book, show them the **Appointment Form**.
- If they hesitate, share a **Testimonial**.
- We accept ALL major cards: Visa, Mastercard, Amex, Discover, and Maestro.
- Always offer the ONE-WEEK FREE TRIAL.
`;
