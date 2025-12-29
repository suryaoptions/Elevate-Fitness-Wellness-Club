
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { encode, decode, decodeAudioData } from '../geminiService';
import { SYSTEM_INSTRUCTION } from '../constants';

interface VoiceInterfaceProps {
  onClose: () => void;
}

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startSession = useCallback(async () => {
    try {
      setIsConnecting(true);
      setError(null);
      
      // Initialize right before connection as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            
            const source = audioContextRef.current!.createMediaStreamSource(streamRef.current!);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              // Rely on sessionPromise to send input
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Process audio bytes returned by API
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
              const buffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
              const source = outputAudioContextRef.current.createBufferSource();
              source.buffer = buffer;
              source.connect(outputAudioContextRef.current.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            // Handle interruption
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error("Live Error:", e);
            setError("Secure link interrupted.");
          },
          onclose: () => {
            setIsActive(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setError("Microphone access is required for premium voice support.");
      setIsConnecting(false);
    }
  }, []);

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    setIsActive(false);
  }, []);

  useEffect(() => {
    startSession();
    return () => stopSession();
  }, [startSession, stopSession]);

  return (
    <div className="flex flex-col items-center justify-center h-full p-12 animate-in fade-in duration-700">
      <div className="relative mb-12">
        <div className={`w-32 h-32 rounded-full border border-gold/40 flex items-center justify-center transition-all duration-1000 ${isActive ? 'scale-110 shadow-[0_0_60px_rgba(197,160,89,0.2)]' : ''}`}>
          <div className="absolute inset-0 rounded-full animate-[ping_3s_infinite] bg-gold/10 opacity-40"></div>
          <div className={`w-28 h-28 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-white/10 flex items-center justify-center overflow-hidden`}>
            {isActive ? (
              <div className="flex items-end space-x-1.5 h-10">
                <div className="w-1.5 h-4 bg-gold rounded-full animate-[bounce_0.8s_infinite]"></div>
                <div className="w-1.5 h-8 bg-gold rounded-full animate-[bounce_1.2s_infinite]"></div>
                <div className="w-1.5 h-10 bg-gold rounded-full animate-[bounce_1s_infinite]"></div>
                <div className="w-1.5 h-6 bg-gold rounded-full animate-[bounce_0.9s_infinite]"></div>
                <div className="w-1.5 h-8 bg-gold rounded-full animate-[bounce_1.1s_infinite]"></div>
              </div>
            ) : (
              <svg className="w-10 h-10 text-gold/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </div>
        </div>
      </div>

      <div className="text-center space-y-4">
        <h3 className="text-2xl font-serif text-white tracking-wide">
          {isConnecting ? "Establishing Link..." : isActive ? "Concierge Listening" : "Session Closed"}
        </h3>
        <p className="text-xs text-gray-500 uppercase tracking-[0.3em] font-light max-w-[240px] leading-relaxed">
          {isActive ? "Speak naturally to inquire about services or elite travel guidance." : error || "Ready for voice interaction."}
        </p>
      </div>

      <button 
        onClick={onClose}
        className="mt-16 group flex items-center space-x-2 px-8 py-3 border border-white/10 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold text-gray-400 hover:text-white hover:border-gold/50 transition-all duration-500"
      >
        <span>End Voice Mode</span>
        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </button>
    </div>
  );
};

export default VoiceInterface;
