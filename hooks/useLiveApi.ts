import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ConnectionState, TranscriptItem, LiveConfig } from '../types';
import { base64ToBytes, decodeAudioData, createPcmBlob } from '../utils/audioUtils';

export const useLiveApi = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [error, setError] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptItem[]>([]);
  const [volume, setVolume] = useState<number>(0);

  const sessionRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const currentTranscriptRef = useRef<{ user: string; model: string }>({ user: '', model: '' });

  // Disconnect and cleanup function
  const disconnect = useCallback(() => {
    setConnectionState(ConnectionState.DISCONNECTED);
    
    // Close session if possible (API doesn't expose direct close easily on the promise, but we stop sending)
    // Ideally we would call session.close() if we had the resolved session object stored separately.
    // For this implementation, we rely on closing the audio context and cleaning up references to stop the flow.
    if (sessionRef.current) {
       sessionRef.current.then(session => {
         try {
           session.close();
         } catch (e) {
           console.warn("Error closing session", e);
         }
       });
    }
    sessionRef.current = null;

    // Close audio contexts
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.stop?.(); // Stop any global playback if applicable
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }

    // Stop all playing sources
    audioSourcesRef.current.forEach(source => {
      try {
        source.stop();
      } catch (e) { /* ignore */ }
    });
    audioSourcesRef.current.clear();
    
    nextStartTimeRef.current = 0;
    setVolume(0);
  }, []);

  const connect = useCallback(async (config: LiveConfig) => {
    try {
      setConnectionState(ConnectionState.CONNECTING);
      setError(null);

      // Initialize Audio Contexts
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      inputAudioContextRef.current = new AudioContextClass({ sampleRate: 16000 });
      outputAudioContextRef.current = new AudioContextClass({ sampleRate: 24000 });

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup Input Processing
      const inputSource = inputAudioContextRef.current.createMediaStreamSource(stream);
      const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      scriptProcessor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        
        // Calculate volume for visualizer
        let sum = 0;
        for(let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
        const rms = Math.sqrt(sum / inputData.length);
        setVolume(prev => Math.max(0.05, prev * 0.8 + rms * 5)); // Smoothing

        const pcmBlob = createPcmBlob(inputData);
        
        if (sessionRef.current) {
            sessionRef.current.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
            });
        }
      };

      inputSource.connect(scriptProcessor);
      scriptProcessor.connect(inputAudioContextRef.current.destination);

      // Initialize Gemini API
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let systemInstructionText = config.systemInstruction;
      if (config.removePII) {
        systemInstructionText += `\n\nIMPORTANT SAFETY PROTOCOL: You are strictly prohibited from storing, logging, or repeating any Personally Identifiable Information (PII) provided by the user. If the user provides names, addresses, phone numbers, or IDs, you must execute the request but redact this information from your verbal and text responses. Handle all data with maximum privacy.`;
      }

      sessionRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: config.voiceName || 'Kore' } },
          },
          systemInstruction: systemInstructionText,
          inputAudioTranscription: {}, // Enable text transcription from user audio
          outputAudioTranscription: {}, // Enable text transcription from model audio
        },
        callbacks: {
          onopen: () => {
            setConnectionState(ConnectionState.CONNECTED);
            console.log('Gemini Live Session Connected');
          },
          onmessage: async (message: LiveServerMessage) => {
            const serverContent = message.serverContent;

            // Handle Interruptions
            if (serverContent?.interrupted) {
              audioSourcesRef.current.forEach(source => source.stop());
              audioSourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              return;
            }

            // Handle Transcriptions
            if (serverContent?.outputTranscription?.text) {
                currentTranscriptRef.current.model += serverContent.outputTranscription.text;
            }
            if (serverContent?.inputTranscription?.text) {
                currentTranscriptRef.current.user += serverContent.inputTranscription.text;
            }

            if (serverContent?.turnComplete) {
                if (currentTranscriptRef.current.user) {
                    setTranscripts(prev => [...prev, {
                        id: Date.now().toString() + '-user',
                        source: 'user',
                        text: currentTranscriptRef.current.user,
                        timestamp: new Date()
                    }]);
                    currentTranscriptRef.current.user = '';
                }
                if (currentTranscriptRef.current.model) {
                    setTranscripts(prev => [...prev, {
                        id: Date.now().toString() + '-model',
                        source: 'model',
                        text: currentTranscriptRef.current.model,
                        timestamp: new Date()
                    }]);
                    currentTranscriptRef.current.model = '';
                }
            }

            // Handle Audio Output
            const base64Audio = serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
               const ctx = outputAudioContextRef.current;
               const audioBytes = base64ToBytes(base64Audio);
               const audioBuffer = await decodeAudioData(audioBytes, ctx, 24000, 1);
               
               const source = ctx.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(ctx.destination);
               
               // Schedule playback
               const currentTime = ctx.currentTime;
               const startTime = Math.max(currentTime, nextStartTimeRef.current);
               source.start(startTime);
               
               nextStartTimeRef.current = startTime + audioBuffer.duration;
               
               audioSourcesRef.current.add(source);
               source.onended = () => {
                 audioSourcesRef.current.delete(source);
               };
            }
          },
          onerror: (err) => {
            console.error("Gemini Live Error:", err);
            setError("Connection encountered an error. Please retry.");
            setConnectionState(ConnectionState.ERROR);
            disconnect();
          },
          onclose: () => {
            console.log("Gemini Live Session Closed");
            setConnectionState(ConnectionState.DISCONNECTED);
          }
        }
      });

    } catch (err: any) {
      console.error("Connection failed:", err);
      setError(err.message || "Failed to connect to audio device or API.");
      setConnectionState(ConnectionState.ERROR);
      disconnect();
    }
  }, [disconnect]);

  return {
    connectionState,
    error,
    connect,
    disconnect,
    transcripts,
    volume
  };
};
