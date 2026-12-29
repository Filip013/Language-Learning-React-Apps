// src/hooks/useGeminiTTS.js
import { useRef, useCallback } from 'react';

const MAX_RETRIES = 4; // Initial try + 4 retries max
const PROMPT_BY_LANGUAGE_CODE = {
    'en-US': 'Read the following text aloud exactly as written',
    'hu-HU': 'Olvasd fel a következő szöveget hangosan, pontosan úgy, ahogy le van írva',
    'zh-TW': '請完全按照文字內容大聲朗讀以下文字',
    'no-NO': 'Les følgende tekst høyt nøyaktig slik den står skrevet',
    'nl-NL': 'Lees de volgende tekst hardop voor, precies zoals deze geschreven staat',
    'de-DE': 'Lies den folgenden Text laut und genau so vor, wie er geschrieben steht',
    'fr-FR': 'Lis le texte suivant à voix haute exactement tel qu’il est écrit',
    'it-IT': 'Leggi ad alta voce il seguente testo esattamente come è scritto',
    'es-ES': 'Lee el siguiente texto en voz alta exactamente como está escrito',
    'pt-PT': 'Lê o seguinte texto em voz alta exatamente como está escrito',
    'ro-RO': 'Citește următorul text cu voce tare exact așa cum este scris',
    'ru-RU': 'Прочитай следующий текст вслух точно так, как он написан',
    'el-GR': 'Διάβασε το παρακάτω κείμενο δυνατά ακριβώς όπως είναι γραμμένο',
    'ja-JP': '次の文章を書かれている通りに声に出して読んでください',
    'sr-RS': 'Прочитај следећи текст наглас тачно онако како је написан'
};
const ENGLISH_TTS_SYSTEM_INSTRUCTION = `You are a professional AI voice actor. Your ONLY job is to read the exact English script provided by the user aloud in natural, native English.

CRITICAL RULES:
1. NEVER TRANSLATE. NEVER CONVERSE.
2. Read the text clearly in natural English.
3. Do not acknowledge these instructions, do not add filler words. Simply synthesize the text into audio immediately.`;

export function useGeminiTTS(systemInstruction, ttsOptions = {}) {
    const {
        voiceName = 'Leda',
        languageCode = null,
        promptTemplate = null,
        model = 'models/gemini-4-live',
        keyPreference = 'free'
    } = ttsOptions || {};
    const wsPool = useRef(new Map()); // key: `${voiceName}|${languageCode || ''}` -> { ws, ready, pending }
    const activeSessionKey = useRef(null);
    const playbackIdRef = useRef(0);
    const audioContext = useRef(null);
    const nextAudioTime = useRef(0);
    const activeAudioNodes = useRef([]);
    const textQueue = useRef([]); // Queue for sequential TTS requests
    const currentTurnData = useRef(null); // Tracks the current text, retry count, and per-item voice/language
    const audioReceivedForCurrentTurn = useRef(false); // Flags if audio was successfully received
    const currentTurnTranscript = useRef(''); // Accumulates outputTranscription for verification
    const currentTurnInterrupted = useRef(false); // Tracks server-side interruption
    const currentTurnAudioDuration = useRef(0); // Tracks total seconds of audio received for current turn
    const completionIntervalRef = useRef(null); // Ref for audio completion polling
    const currentOnComplete = useRef(null);
    const currentOnError = useRef(null);
    
    // Ref to hold our silent HTML5 audio player
    const silentAudioRef = useRef(null);

    const playPCMChunk = useCallback((base64Data) => {
        if (!audioContext.current) return;
        const binaryString = window.atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const sampleCount = Math.floor(bytes.length / 2);
        const int16Array = new Int16Array(bytes.buffer, bytes.byteOffset, sampleCount);
        const audioBuffer = audioContext.current.createBuffer(1, int16Array.length, 24000);
        const channelData = audioBuffer.getChannelData(0);
        for (let i = 0; i < int16Array.length; i++) channelData[i] = int16Array[i] / 32768.0;
        
        currentTurnAudioDuration.current += audioBuffer.duration;

        const source = audioContext.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.current.destination);
        
        const currentTime = audioContext.current.currentTime;
        if (nextAudioTime.current < currentTime) nextAudioTime.current = currentTime + 0.05;
        
        source.start(nextAudioTime.current);
        nextAudioTime.current += audioBuffer.duration;
        
        activeAudioNodes.current.push(source);
        source.onended = () => {
            activeAudioNodes.current = activeAudioNodes.current.filter(n => n !== source);
        };
    }, []);

    const closeAllSockets = useCallback(() => {
        for (const entry of wsPool.current.values()) {
            try {
                entry.ws.onopen = null;
                entry.ws.onmessage = null;
                entry.ws.onerror = null;
                entry.ws.onclose = null;
                entry.ws.close();
            } catch (e) {}
        }
        wsPool.current.clear();
        activeSessionKey.current = null;
    }, []);

    const stopSpeak = useCallback(() => {
        playbackIdRef.current += 1;

        if (completionIntervalRef.current) {
            clearInterval(completionIntervalRef.current);
            completionIntervalRef.current = null;
        }

        closeAllSockets();
        
        activeAudioNodes.current.forEach(n => {
            n.onended = null;
            try { n.stop(); } catch(e) {}
        });
        activeAudioNodes.current = [];
        textQueue.current = []; 
        currentTurnData.current = null;
        audioReceivedForCurrentTurn.current = false;
        currentTurnTranscript.current = '';
        currentTurnInterrupted.current = false;
        currentTurnAudioDuration.current = 0;
        
        // Pause the background silent audio
        if (silentAudioRef.current) {
            silentAudioRef.current.pause();
        }

        if (audioContext.current) nextAudioTime.current = audioContext.current.currentTime; 
        currentOnComplete.current = null;
        currentOnError.current = null;
    }, [closeAllSockets]);

    const handleSpeak = useCallback((input, onComplete = null, onError = null, options = null) => {
        const rawItems = Array.isArray(input) ? [...input] : [input];

        // Support flexible arguments: handleSpeak(text, { language: '...' })
        let actualOnComplete = onComplete;
        let actualOnError = onError;
        let actualOptions = options;
        if (typeof onComplete === 'object' && onComplete !== null && !options) {
            actualOptions = onComplete;
            actualOnComplete = null;
        }

        const normalizedItems = rawItems
            .map(entry => {
                if (typeof entry === 'string') {
                    const resolvedLangCode = actualOptions?.languageCode !== undefined ? actualOptions.languageCode : languageCode;
                    return {
                        text: entry,
                        retries: 0,
                        language: actualOptions?.language || null,
                        languageCode: resolvedLangCode,
                        voiceName: actualOptions?.voiceName || voiceName,
                        model: actualOptions?.model || model,
                        keyPreference: actualOptions?.keyPreference || keyPreference,
                        promptTemplate: resolvedLangCode === 'en-US' ? null : (actualOptions?.promptTemplate ?? promptTemplate),
                    };
                }
                if (entry && typeof entry === 'object') {
                    const resolvedLangCode = entry.languageCode !== undefined
                        ? entry.languageCode
                        : (actualOptions?.languageCode !== undefined ? actualOptions.languageCode : languageCode);
                    const resolvedVoice = entry.voiceName
                        || actualOptions?.voiceName
                        || (resolvedLangCode === 'en-US' ? 'Leda' : voiceName);
                    return {
                        text: String(entry.text || ''),
                        retries: 0,
                        language: entry.language ?? actualOptions?.language ?? null,
                        languageCode: resolvedLangCode,
                        voiceName: resolvedVoice,
                        model: entry.model || actualOptions?.model || model,
                        keyPreference: entry.keyPreference || actualOptions?.keyPreference || keyPreference,
                        promptTemplate: resolvedLangCode === 'en-US' ? null : (entry.promptTemplate ?? actualOptions?.promptTemplate ?? promptTemplate),
                    };
                }
                return null;
            })
            .filter(item => item && item.text.trim());

        if (normalizedItems.length === 0) return;

        const effectiveKeyPref = normalizedItems[0]?.keyPreference || keyPreference;
        const myKey = effectiveKeyPref === 'free'
            ? (localStorage.getItem('geminiApiKey') || localStorage.getItem('geminiPaidApiKey'))
            : (localStorage.getItem('geminiPaidApiKey') || localStorage.getItem('geminiApiKey'));
        if (!myKey) {
            alert("API key not found. Please set your Gemini API Key in the Hub settings.");
            if (actualOnError) actualOnError();
            return;
        }

        if (!audioContext.current) audioContext.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
        if (audioContext.current.state === 'suspended') audioContext.current.resume();
        
        stopSpeak();
        const myPlaybackId = playbackIdRef.current;

        // Initialize and play the silent audio element to keep mobile JS alive
        if (!silentAudioRef.current) {
            silentAudioRef.current = new Audio('data:audio/mp3;base64,//OExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq');
            silentAudioRef.current.loop = true;
        }
        
        silentAudioRef.current.play().catch(() => {});

        if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: 'Reading Text...',
                artist: 'AI Tutor',
            });
            navigator.mediaSession.setActionHandler('pause', () => stopSpeak());
        }

        nextAudioTime.current = audioContext.current.currentTime;
        currentOnComplete.current = actualOnComplete;
        currentOnError.current = actualOnError;
        textQueue.current = normalizedItems;

        const getSessionKey = (item) => `${item.model}|${item.voiceName}|${item.languageCode || ''}`;

        const handleServerMessage = async (sessionKey, event) => {
            if (playbackIdRef.current !== myPlaybackId) return;

            let rawData = event.data;
            if (rawData instanceof Blob) rawData = await rawData.text();
            if (playbackIdRef.current !== myPlaybackId) return;

            const msg = JSON.parse(rawData);
            const entry = wsPool.current.get(sessionKey);

            if (msg.setupComplete && entry) {
                entry.ready = true;
                const pending = entry.pending.splice(0);
                pending.forEach(cb => cb(entry.ws));
            }

            if (msg.serverContent && activeSessionKey.current === sessionKey) {
                if (msg.serverContent.interrupted) {
                    currentTurnInterrupted.current = true;
                }

                if (msg.serverContent.outputTranscription && msg.serverContent.outputTranscription.text) {
                    currentTurnTranscript.current += msg.serverContent.outputTranscription.text;
                }

                if (msg.serverContent.modelTurn) {
                    for (const part of msg.serverContent.modelTurn.parts) {
                        if (part.inlineData && part.inlineData.mimeType.startsWith("audio/pcm")) {
                            audioReceivedForCurrentTurn.current = true;
                            playPCMChunk(part.inlineData.data);
                        }
                    }
                }
                
                if (msg.serverContent.turnComplete) {
                    // CLIENT-SIDE VERIFICATION:
                    // Verify that the speech was not truncated or interrupted before accepting completion
                    const targetText = currentTurnData.current?.text || "";
                    const spokenText = currentTurnTranscript.current || "";
                    const duration = currentTurnAudioDuration.current;
                    
                    const cleanedText = targetText.trim();
                    const charCount = cleanedText.length;
                    const words = cleanedText.split(/\s+/).filter(Boolean);
                    const wordCount = words.length;

                    const isCJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/.test(cleanedText);

                    let minExpectedDuration = 0;
                    if (charCount >= 8 || wordCount >= 2) {
                        if (isCJK) {
                            minExpectedDuration = (charCount / 7.0) * 0.65;
                        } else {
                            minExpectedDuration = Math.min(charCount / 24.0, wordCount / 4.5) * 0.65;
                        }
                    } else {
                        minExpectedDuration = 0.2;
                    }

                    const isDurationShort = duration < minExpectedDuration;

                    const normalize = (s) => (s || "").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
                    const normTarget = normalize(targetText);
                    const normSpoken = normalize(spokenText);
                    const isTranscriptShort = (normSpoken.length > 0 && normTarget.length > 0)
                        ? (normSpoken.length / normTarget.length < 0.65)
                        : false;

                    const isInterrupted = currentTurnInterrupted.current;
                    const isEmpty = !audioReceivedForCurrentTurn.current || duration < 0.15;
                    const isTruncated = isDurationShort || isTranscriptShort;

                    const needsRetry = isEmpty || isInterrupted || isTruncated;

                    console.log(
                        `[Gemini TTS Turn] Session: ${sessionKey} | Duration: ${duration.toFixed(2)}s (min: ${minExpectedDuration.toFixed(2)}s) | ` +
                        `Transcript: "${spokenText}" | needsRetry: ${needsRetry}`
                    );

                    if (needsRetry && currentTurnData.current) {
                        if (currentTurnData.current.retries < MAX_RETRIES) {
                            const reason = isEmpty 
                                ? "empty response" 
                                : (isInterrupted 
                                    ? "interrupted by server" 
                                    : (isDurationShort 
                                        ? `speech cut off early (${duration.toFixed(2)}s, expected >= ${minExpectedDuration.toFixed(2)}s)`
                                        : `incomplete transcript (${normSpoken.length}/${normTarget.length} chars)`));
                            console.warn(`[Gemini TTS] ${reason} detected. Retrying... (${currentTurnData.current.retries + 1}/${MAX_RETRIES})`);
                            
                            activeAudioNodes.current.forEach(n => {
                                n.onended = null;
                                try { n.stop(); } catch(e) {}
                            });
                            activeAudioNodes.current = [];
                            if (audioContext.current) nextAudioTime.current = audioContext.current.currentTime + 0.05;

                            textQueue.current.unshift({
                                ...currentTurnData.current,
                                retries: currentTurnData.current.retries + 1,
                            });
                            
                            setTimeout(() => {
                                if (playbackIdRef.current === myPlaybackId) sendNextText();
                            }, 50);
                            return;
                        } else {
                            console.warn("[Gemini TTS] Max retries reached. Aborting playback.");
                            const errorCb = currentOnError.current;
                            currentOnComplete.current = null; 
                            currentOnError.current = null;
                            stopSpeak();
                            if (errorCb) errorCb();
                            return;
                        }
                    }

                    if (completionIntervalRef.current) {
                        clearInterval(completionIntervalRef.current);
                        completionIntervalRef.current = null;
                    }

                    completionIntervalRef.current = setInterval(() => {
                        if (playbackIdRef.current !== myPlaybackId) {
                            clearInterval(completionIntervalRef.current);
                            completionIntervalRef.current = null;
                            return;
                        }
                        if (activeAudioNodes.current.length === 0) {
                            clearInterval(completionIntervalRef.current);
                            completionIntervalRef.current = null;
                            
                            const hasMore = sendNextText();
                            if (!hasMore) {
                                if (silentAudioRef.current) silentAudioRef.current.pause();
                                closeAllSockets();

                                if (currentOnComplete.current) {
                                    const cb = currentOnComplete.current;
                                    currentOnComplete.current = null;
                                    cb();
                                }
                                currentOnError.current = null;
                            }
                        }
                    }, 100);
                }
            }
        };

        const getOrConnectSocket = (itemModel, itemVoice, itemLangCode, onReady) => {
            const sessionKey = `${itemModel}|${itemVoice}|${itemLangCode || ''}`;
            const existing = wsPool.current.get(sessionKey);

            if (existing) {
                if (existing.ws.readyState === WebSocket.OPEN && existing.ready) {
                    if (onReady) onReady(existing.ws);
                    return;
                }
                if (existing.ws.readyState === WebSocket.CONNECTING || existing.ws.readyState === WebSocket.OPEN) {
                    if (onReady) existing.pending.push(onReady);
                    return;
                }
                wsPool.current.delete(sessionKey);
            }

            const socket = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${myKey.trim()}`);
            const entry = { ws: socket, ready: false, pending: onReady ? [onReady] : [] };
            wsPool.current.set(sessionKey, entry);

            socket.onopen = () => {
                if (playbackIdRef.current !== myPlaybackId) {
                    socket.close();
                    return;
                }
                const speechConfig = {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: itemVoice } },
                    ...(itemLangCode ? { languageCode: itemLangCode } : {})
                };
                const instructionText = itemLangCode === 'en-US'
                    ? ENGLISH_TTS_SYSTEM_INSTRUCTION
                    : systemInstruction;
                const setupMessage = {
                    setup: {
                        model: itemModel,
                        generationConfig: { 
                            responseModalities: ["AUDIO"], 
                            speechConfig,
                            thinkingConfig: { thinkingLevel: "LOW" }
                        },
                        outputAudioTranscription: {},
                        systemInstruction: { parts: [{ text: instructionText }] }
                    }
                };
                console.log(`[Gemini TTS Setup] Opening new WebSocket (${sessionKey})`, {
                    model: setupMessage.setup.model,
                    speechConfig: setupMessage.setup.generationConfig.speechConfig,
                    isEnglishInstruction: itemLangCode === 'en-US'
                });
                socket.send(JSON.stringify(setupMessage));
            };

            socket.onmessage = (event) => handleServerMessage(sessionKey, event);

            socket.onclose = (event) => {
                if (wsPool.current.get(sessionKey)?.ws === socket) {
                    wsPool.current.delete(sessionKey);
                }
                if (playbackIdRef.current !== myPlaybackId) return;
                if (event.code !== 1000 && event.code !== 1005) {
                    console.warn(`Gemini TTS WebSocket Closed (${sessionKey}). Code: ${event.code}, Reason: ${event.reason || 'None'}`);
                    if (activeSessionKey.current === sessionKey && currentOnError.current) {
                        const errorCb = currentOnError.current;
                        stopSpeak();
                        errorCb();
                    }
                }
            };

            socket.onerror = (e) => {
                if (playbackIdRef.current !== myPlaybackId) return;
                console.warn(`Audio connection failed (${sessionKey}).`, e);
                if (activeSessionKey.current === sessionKey && currentOnError.current) {
                    const errorCb = currentOnError.current;
                    stopSpeak();
                    errorCb();
                }
            };
        };

        const sendNextText = () => {
            while (textQueue.current.length > 0) {
                const nextItem = textQueue.current.shift();
                
                if (nextItem && nextItem.text.trim()) {
                    const sessionKey = getSessionKey(nextItem);
                    activeSessionKey.current = sessionKey;
                    currentTurnData.current = nextItem;
                    audioReceivedForCurrentTurn.current = false;
                    currentTurnTranscript.current = '';
                    currentTurnInterrupted.current = false;
                    currentTurnAudioDuration.current = 0;

                    const localizedPrefix = nextItem.languageCode ? PROMPT_BY_LANGUAGE_CODE[nextItem.languageCode] : null;
                    const promptText = nextItem.promptTemplate
                        ? `${nextItem.promptTemplate}: "${nextItem.text}"`
                        : (localizedPrefix
                            ? `${localizedPrefix}: "${nextItem.text}"`
                            : (nextItem.language 
                                ? `Read the following ${nextItem.language} text aloud exactly as written: "${nextItem.text}"`
                                : `Read the following text aloud exactly as written: "${nextItem.text}"`));

                    const clientMsg = JSON.stringify({
                        clientContent: {
                            turns: [{
                                role: "user",
                                parts: [{ text: promptText }]
                            }],
                            turnComplete: true
                        }
                    });

                    // Pre-warm the next item's session if it uses a different voice/languageCode
                    const upcoming = textQueue.current[0];
                    if (upcoming && getSessionKey(upcoming) !== sessionKey) {
                        getOrConnectSocket(upcoming.model, upcoming.voiceName, upcoming.languageCode, null);
                    }

                    getOrConnectSocket(nextItem.model, nextItem.voiceName, nextItem.languageCode, (socket) => {
                        if (playbackIdRef.current !== myPlaybackId || activeSessionKey.current !== sessionKey) return;
                        console.log(`[Gemini TTS Send] (${sessionKey}) -> ${promptText}`);
                        socket.send(clientMsg);
                    });

                    return true;
                }
            }
            return false;
        };

        sendNextText();
    }, [playPCMChunk, stopSpeak, closeAllSockets, systemInstruction, voiceName, languageCode, promptTemplate, model, keyPreference]);

    return { handleSpeak, stopSpeak };
}
