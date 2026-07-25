import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  Mic,
  Brain,
  Radio,
  Image as ImageIcon,
  Volume2,
  Send,
  Loader2,
  Sparkles,
  Bot,
  Play,
  Square,
  Download,
  Copy,
  Check
} from "lucide-react";
import { ChatMessage } from "../types";

type ToolSubTab = "chat" | "transcribe" | "thinking" | "voice" | "image" | "tts";

export const AiTools: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolSubTab>("chat");

  // 1. Chatbot state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "model",
      text: "Salam! Main Atlas AI hoon. Aap mujhse kisi bhi Donghua (Chinese Anime), Urdu/Hindi dubbing episodes, ya Cultivation novels ke baare mein poochna chahte hain?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatModel, setChatModel] = useState<"gemini-3.5-flash" | "gemini-3.1-pro-preview" | "gemini-3.1-flash-lite">("gemini-3.5-flash");
  const [chatRole, setChatRole] = useState("Donghua & Anime Expert");
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // 2. Transcribe state
  const [isRecordingTranscribe, setIsRecordingTranscribe] = useState(false);
  const [transcribeResult, setTranscribeResult] = useState<string | null>(null);
  const [transcribeLoading, setTranscribeLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // 3. High Thinking state
  const [thinkInput, setThinkInput] = useState("");
  const [thinkResult, setThinkResult] = useState<string | null>(null);
  const [thinkLoading, setThinkLoading] = useState(false);

  // 4. Live Voice state
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [liveLogs, setLiveLogs] = useState<string[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const audioCtxInputRef = useRef<AudioContext | null>(null);
  const audioCtxOutputRef = useRef<AudioContext | null>(null);

  // 5. Image Gen state
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);

  // 6. TTS state
  const [ttsText, setTtsText] = useState("");
  const [ttsVoice, setTtsVoice] = useState("Kore");
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [ttsLoading, setTtsLoading] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // ================= 1. CHATBOT LOGIC =================
  const handleSendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newHistory = [...chatMessages, userMsg];
    setChatMessages(newHistory);
    setChatInput("");
    setChatLoading(true);

    try {
      const systemInst = `System Role: ${chatRole}. You are Atlas AI assistant for Atlas Dubs platform. Always give helpful, accurate, friendly answers in clean English/Hindi/Urdu as suited to the user request.`;
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.text })),
          model: chatModel,
          systemInstruction: systemInst,
        }),
      });

      const data = await res.json();
      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: data.text || "Apologies, I couldn't generate a response. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setChatMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "model",
          text: "Connection error. Please try sending your prompt again.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // ================= 2. AUDIO TRANSCRIBE LOGIC =================
  const startTranscribeRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64data = (reader.result as string).split(",")[1];
          setTranscribeLoading(true);
          try {
            const res = await fetch("/api/gemini/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ audioBase64: base64data, mimeType: "audio/webm" }),
            });
            const data = await res.json();
            setTranscribeResult(data.text || "No transcription text returned.");
          } catch (err) {
            setTranscribeResult("Failed to transcribe audio. Please check microphone permissions.");
          } finally {
            setTranscribeLoading(false);
          }
        };
      };

      mediaRecorder.start();
      setIsRecordingTranscribe(true);
    } catch (err) {
      alert("Microphone access denied or unavailable.");
    }
  };

  const stopTranscribeRecording = () => {
    if (mediaRecorderRef.current && isRecordingTranscribe) {
      mediaRecorderRef.current.stop();
      setIsRecordingTranscribe(false);
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }
  };

  // ================= 3. HIGH THINKING LOGIC =================
  const handleRunThinking = async () => {
    if (!thinkInput.trim() || thinkLoading) return;
    setThinkLoading(true);
    setThinkResult(null);

    try {
      const res = await fetch("/api/gemini/think", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: thinkInput.trim() }),
      });
      const data = await res.json();
      setThinkResult(data.text || "High Thinking complete, but no output received.");
    } catch (err) {
      setThinkResult("Error during High Thinking processing.");
    } finally {
      setThinkLoading(false);
    }
  };

  // ================= 4. LIVE VOICE LOGIC =================
  const startLiveVoice = async () => {
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/live`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      setLiveLogs(["Connecting to Gemini Live API WebSocket..."]);

      ws.onopen = async () => {
        setLiveLogs((prev) => [...prev, "Connected to Gemini Live! Recording mic input..."]);
        setIsLiveActive(true);

        const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        audioCtxInputRef.current = inputCtx;
        const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        audioCtxOutputRef.current = outputCtx;

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);

        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            const inputData = e.inputBuffer.getChannelData(0);
            // Convert Float32Array to Int16 PCM Base64
            const pcm16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              pcm16[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7fff;
            }
            const buffer = pcm16.buffer;
            let binary = "";
            const bytes = new Uint8Array(buffer);
            for (let i = 0; i < bytes.byteLength; i++) {
              binary += String.fromCharCode(bytes[i]);
            }
            const base64Audio = btoa(binary);
            ws.send(JSON.stringify({ audio: base64Audio }));
          }
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = async (event) => {
        const msg = JSON.parse(event.data);
        if (msg.audio) {
          setLiveLogs((prev) => [...prev, "🔊 Received voice response chunk from Gemini Live..."]);
          // Play audio output at 24kHz
          if (audioCtxOutputRef.current) {
            const binary = atob(msg.audio);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            const int16 = new Int16Array(bytes.buffer);
            const float32 = new Float32Array(int16.length);
            for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

            const buffer = audioCtxOutputRef.current.createBuffer(1, float32.length, 24000);
            buffer.getChannelData(0).set(float32);
            const source = audioCtxOutputRef.current.createBufferSource();
            source.buffer = buffer;
            source.connect(audioCtxOutputRef.current.destination);
            source.start(0);
          }
        }
      };

      ws.onerror = (err) => {
        setLiveLogs((prev) => [...prev, "WebSocket Error encountered."]);
      };

      ws.onclose = () => {
        setLiveLogs((prev) => [...prev, "Live voice connection closed."]);
        setIsLiveActive(false);
      };
    } catch (err) {
      alert("Failed to initialize Live Voice connection.");
    }
  };

  const stopLiveVoice = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    if (audioCtxInputRef.current) {
      audioCtxInputRef.current.close();
    }
    if (audioCtxOutputRef.current) {
      audioCtxOutputRef.current.close();
    }
    setIsLiveActive(false);
  };

  // ================= 5. IMAGE GEN LOGIC =================
  const handleGenerateImage = async () => {
    if (!imagePrompt.trim() || imageLoading) return;
    setImageLoading(true);
    setGeneratedImage(null);

    try {
      const res = await fetch("/api/gemini/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: imagePrompt.trim(), imageSize, aspectRatio: "1:1" }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
      } else {
        alert(data.error || "Failed to generate image.");
      }
    } catch (err) {
      alert("Error generating image.");
    } finally {
      setImageLoading(false);
    }
  };

  // ================= 6. TTS LOGIC =================
  const handleGenerateTts = async () => {
    if (!ttsText.trim() || ttsLoading) return;
    setTtsLoading(true);
    setTtsAudioUrl(null);

    try {
      const res = await fetch("/api/gemini/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: ttsText.trim(), voiceName: ttsVoice }),
      });
      const data = await res.json();
      if (data.audioBase64) {
        // Convert PCM or base64 to data URL
        const blob = new Blob([Uint8Array.from(atob(data.audioBase64), (c) => c.charCodeAt(0))], {
          type: "audio/wav",
        });
        const url = URL.createObjectURL(blob);
        setTtsAudioUrl(url);
      } else {
        alert("Failed to generate speech.");
      }
    } catch (err) {
      alert("TTS generation failed.");
    } finally {
      setTtsLoading(false);
    }
  };

  const toolTabs = [
    { id: "chat", label: "Chatbot", icon: MessageSquare },
    { id: "transcribe", label: "Transcribe", icon: Mic },
    { id: "thinking", label: "High Thinking", icon: Brain },
    { id: "voice", label: "Voice Live", icon: Radio },
    { id: "image", label: "Gen Image", icon: ImageIcon },
    { id: "tts", label: "Text to Speech", icon: Volume2 },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      {/* Title Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500">
          <Bot className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
            Atlas Gemini AI Studio
          </h2>
          <p className="text-xs text-gray-400">
            Multi-turn Chatbot, Transcribe, High Thinking, Voice Live, Image Gen & TTS tools.
          </p>
        </div>
      </div>

      {/* Tools Selector Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-900">
        {toolTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTool(tab.id as ToolSubTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 active:scale-95 ${
                isActive
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
                  : "bg-slate-950 hover:bg-slate-900 text-gray-400 border border-slate-900"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= 1. MULTI-TURN CHATBOT TOOL ================= */}
      {activeTool === "chat" && (
        <div className="bg-slate-950 rounded-2xl border border-slate-900 p-4 space-y-4 shadow-2xl flex flex-col h-[550px]">
          {/* Controls bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-900">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                SELECT GEMINI MODEL
              </label>
              <select
                value={chatModel}
                onChange={(e) => setChatModel(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-2 outline-none"
              >
                <option value="gemini-3.5-flash">gemini-3.5-flash (General Tasks)</option>
                <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Complex Reasoning)</option>
                <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast Execution)</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                SYSTEM ROLE INSTRUCTION
              </label>
              <select
                value={chatRole}
                onChange={(e) => setChatRole(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-2 outline-none"
              >
                <option value="Donghua & Anime Expert">Donghua & Anime Expert</option>
                <option value="Hindi/Urdu Translator">Hindi / Urdu Translator</option>
                <option value="Plot & Cultivation Explainer">Plot & Cultivation Realm Explainer</option>
              </select>
            </div>
          </div>

          {/* Chat Thread Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "model" && (
                  <div className="w-8 h-8 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-red-500" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] p-3.5 rounded-2xl text-xs leading-relaxed space-y-1 relative group ${
                    msg.role === "user"
                      ? "bg-red-600 text-white rounded-tr-none"
                      : "bg-slate-900 text-gray-200 border border-slate-800 rounded-tl-none"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <div className="flex items-center justify-between text-[9px] opacity-70 pt-1">
                    <span>{msg.timestamp}</span>
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="hover:opacity-100 opacity-60 ml-2"
                      title="Copy text"
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex gap-2 items-center text-xs text-amber-400 p-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Gemini chatbot is typing...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Input Row */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-900">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
              placeholder="Ask anything about Donghua, episodes, cultivation realms..."
              className="flex-1 bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-3 outline-none focus:border-red-500 placeholder-gray-500"
            />
            <button
              onClick={handleSendChat}
              disabled={chatLoading}
              className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold p-3 rounded-xl transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= 2. TRANSCRIBE AUDIO TOOL ================= */}
      {activeTool === "transcribe" && (
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 space-y-5 shadow-2xl text-center">
          <div className="w-16 h-16 bg-red-600/20 border border-red-500/40 rounded-full flex items-center justify-center mx-auto text-red-500">
            <Mic className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Gemini Audio Transcription</h3>
            <p className="text-xs text-gray-400">
              Record voice audio via microphone to transcribe into text using model <span className="text-red-400 font-bold">gemini-3.5-flash</span>.
            </p>
          </div>

          <div className="flex justify-center">
            {!isRecordingTranscribe ? (
              <button
                onClick={startTranscribeRecording}
                disabled={transcribeLoading}
                className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold px-8 py-3.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg transition disabled:opacity-50"
              >
                <Mic className="w-4 h-4" />
                <span>START RECORDING</span>
              </button>
            ) : (
              <button
                onClick={stopTranscribeRecording}
                className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-extrabold px-8 py-3.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg animate-pulse transition"
              >
                <Square className="w-4 h-4 fill-black" />
                <span>STOP & TRANSCRIBE</span>
              </button>
            )}
          </div>

          {transcribeLoading && (
            <div className="flex items-center justify-center gap-2 text-xs text-amber-400 font-bold">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Transcribing audio with gemini-3.5-flash...</span>
            </div>
          )}

          {transcribeResult && (
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-left text-xs text-gray-200 space-y-2">
              <span className="font-bold text-red-400 uppercase text-[10px] tracking-wider block">
                TRANSCRIPTION OUTPUT:
              </span>
              <p className="leading-relaxed whitespace-pre-wrap">{transcribeResult}</p>
            </div>
          )}
        </div>
      )}

      {/* ================= 3. HIGH THINKING TOOL ================= */}
      {activeTool === "thinking" && (
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/20 border border-amber-500/40 rounded-xl flex items-center justify-center text-amber-400">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">High Thinking Mode</h3>
              <p className="text-xs text-gray-400">
                Uses model <span className="text-amber-400 font-bold">gemini-3.1-pro-preview</span> with <span className="text-amber-400 font-bold">thinkingLevel: ThinkingLevel.HIGH</span> for complex reasoning.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <textarea
              value={thinkInput}
              onChange={(e) => setThinkInput(e.target.value)}
              placeholder="Ask complex queries e.g. Explain step-by-step the entire cultivation ranking system in Soul Land, Perfect World, and Renegade Immortal compared..."
              rows={4}
              className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-3 outline-none focus:border-amber-500 placeholder-gray-500"
            />
            <button
              onClick={handleRunThinking}
              disabled={thinkLoading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-90 active:scale-95 text-black font-extrabold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {thinkLoading ? <Loader2 className="w-4 h-4 animate-spin text-black" /> : <Brain className="w-4 h-4 text-black" />}
              <span>{thinkLoading ? "THINKING DEEPLY..." : "RUN HIGH THINKING"}</span>
            </button>
          </div>

          {thinkResult && (
            <div className="bg-slate-900 p-5 rounded-2xl border border-amber-500/30 text-xs text-gray-200 space-y-2 leading-relaxed">
              <span className="font-bold text-amber-400 uppercase text-[10px] tracking-wider block">
                🧠 REASONING & DETAILED RESPONSE:
              </span>
              <p className="whitespace-pre-wrap">{thinkResult}</p>
            </div>
          )}
        </div>
      )}

      {/* ================= 4. LIVE VOICE CONVERSATIONS ================= */}
      {activeTool === "voice" && (
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 space-y-5 shadow-2xl text-center">
          <div className="w-16 h-16 bg-amber-500/20 border border-amber-500/40 rounded-full flex items-center justify-center mx-auto text-amber-400">
            <Radio className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Live Voice Conversations</h3>
            <p className="text-xs text-gray-400">
              Real-time voice streaming using model <span className="text-amber-400 font-bold">gemini-3.1-flash-live-preview</span>.
            </p>
          </div>

          <div className="flex justify-center">
            {!isLiveActive ? (
              <button
                onClick={startLiveVoice}
                className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-extrabold px-8 py-3.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg transition"
              >
                <Radio className="w-4 h-4" />
                <span>START LIVE VOICE SESSION</span>
              </button>
            ) : (
              <button
                onClick={stopLiveVoice}
                className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold px-8 py-3.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg transition"
              >
                <Square className="w-4 h-4 fill-white" />
                <span>END VOICE SESSION</span>
              </button>
            )}
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-left text-xs space-y-2 h-48 overflow-y-auto">
            <span className="font-bold text-gray-400 uppercase text-[10px] tracking-wider block">
              LIVE SESSION LOGS:
            </span>
            {liveLogs.map((log, i) => (
              <p key={i} className="text-gray-300 font-mono text-[11px]">
                {log}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* ================= 5. HIGH QUALITY IMAGE GEN TOOL ================= */}
      {activeTool === "image" && (
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 space-y-5 shadow-2xl">
          <div>
            <h3 className="text-lg font-bold text-white">High-Quality Image Generation</h3>
            <p className="text-xs text-gray-400">
              Generate Donghua wallpaper or character art using model <span className="text-red-400 font-bold">gemini-3-pro-image</span>.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                IMAGE SIZE AFFORDANCE
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["1K", "2K", "4K"] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setImageSize(sz)}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      imageSize === sz
                        ? "bg-red-600 text-white border-red-500"
                        : "bg-slate-900 text-gray-400 border-slate-800"
                    }`}
                  >
                    {sz} Resolution
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              placeholder="e.g., Ultra detailed 3D Donghua warrior holding glowing golden sword, cinematic lighting..."
              className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-3 outline-none focus:border-red-500 placeholder-gray-500"
            />

            <button
              onClick={handleGenerateImage}
              disabled={imageLoading}
              className="w-full bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {imageLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              <span>{imageLoading ? "GENERATING HIGH RES IMAGE..." : "GENERATE IMAGE"}</span>
            </button>
          </div>

          {generatedImage && (
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3 text-center">
              <img
                src={generatedImage}
                alt="Gemini Generated"
                className="w-full max-h-[400px] object-cover rounded-xl shadow-2xl"
              />
              <a
                href={generatedImage}
                download="donghua_gemini_art.png"
                className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                <Download className="w-4 h-4" />
                <span>Download Generated Image</span>
              </a>
            </div>
          )}
        </div>
      )}

      {/* ================= 6. TEXT TO SPEECH (TTS) TOOL ================= */}
      {activeTool === "tts" && (
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 space-y-5 shadow-2xl">
          <div>
            <h3 className="text-lg font-bold text-white">Convert Text to Speech</h3>
            <p className="text-xs text-gray-400">
              Uses model <span className="text-red-400 font-bold">gemini-3.1-flash-tts-preview</span> for high quality speech synthesis.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                PREBUILT VOICE NAME
              </label>
              <select
                value={ttsVoice}
                onChange={(e) => setTtsVoice(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-3 outline-none"
              >
                <option value="Kore">Kore (Clear Female)</option>
                <option value="Puck">Puck (Energetic Male)</option>
                <option value="Zephyr">Zephyr (Warm Male)</option>
                <option value="Fenrir">Fenrir (Deep Male)</option>
                <option value="Charon">Charon (Smooth Male)</option>
              </select>
            </div>

            <textarea
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
              placeholder="Enter text to speak aloud e.g. Welcome to Atlas Dubs! Enjoy the latest Land of Warriors episodes..."
              rows={3}
              className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-3 outline-none focus:border-red-500 placeholder-gray-500"
            />

            <button
              onClick={handleGenerateTts}
              disabled={ttsLoading}
              className="w-full bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {ttsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
              <span>{ttsLoading ? "GENERATING AUDIO..." : "GENERATE SPEECH"}</span>
            </button>
          </div>

          {ttsAudioUrl && (
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center space-y-2">
              <p className="text-xs text-gray-300 font-bold">Generated Speech Audio Playback:</p>
              <audio src={ttsAudioUrl} controls className="w-full" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
