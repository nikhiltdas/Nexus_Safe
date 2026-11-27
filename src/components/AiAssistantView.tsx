import { useState, type FormEvent } from 'react';
import {
  AlertOctagon,
  ArrowUpRight,
  Loader2,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  urgentEmergency?: boolean;
  followUpQuestions?: string[];
}

interface AiAssistantViewProps {
  onOpenEmergency: () => void;
}

const STARTER_PROMPTS = [
  'How quickly do spiked drink symptoms usually start?',
  'Can I get in trouble with my university if I call 911 for a friend?',
  'How can I tell if someone is just tired versus possibly drugged?',
  'How long do covert sedatives stay detectable on hospital tests?',
];

export function AiAssistantView({ onOpenEmergency }: AiAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi—ask anything privately about covert drug exposure, warning signs, bystander safety, hospital testing windows, or campus Medical Amnesty. You never need to share your name or personal story.',
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (trimmed.length < 2 || isLoading) {
      if (trimmed.length < 2) {
        setErrorMsg('Please enter a question before sending.');
      }
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach the AI guidance assistant.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.answer,
        urgentEmergency: Boolean(data.urgentEmergency),
        followUpQuestions: Array.isArray(data.followUpQuestions) ? data.followUpQuestions : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to get a response right now. Use the Learn tab or Get Help Now for immediate guidance.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendQuestion(input);
  }

  function handleClearSession() {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Conversation cleared. Ask any question privately—nothing is saved to an account or tied to your identity.',
      },
    ]);
    setInput('');
    setErrorMsg(null);
  }

  return (
    <section aria-labelledby="assistant-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-teal-800">
            Private AI Guidance · Zero Judgment · Instant Session Wipe
          </p>
          <h1
            id="assistant-heading"
            className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-stone-900 leading-tight [text-wrap:balance]"
          >
            Ask a Private Safety Question
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            Get calm, clear, medically grounded answers without sharing anything personal.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearSession}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-end cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Clear Conversation</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Conversation Panel (8 cols) */}
        <div className="lg:col-span-8 kiosk-surface rounded-2xl flex flex-col overflow-hidden">
          <div
            aria-live="polite"
            className="p-5 sm:p-6 space-y-4 min-h-[360px] max-h-[520px] overflow-y-auto"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-teal-800 text-white rounded-br-md'
                      : 'bg-[#FBFBF9] border border-stone-200 text-stone-800 rounded-bl-md'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-800 mb-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>NEXUS SAFE Guide</span>
                    </div>
                  )}
                  <p>{msg.text}</p>

                  {msg.urgentEmergency && (
                    <div className="mt-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                      <p className="text-xs font-semibold text-rose-900 flex items-center gap-1.5">
                        <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Active Emergency Detected — Get Immediate Help</span>
                      </p>
                      <button
                        type="button"
                        onClick={onOpenEmergency}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open Get Help Now Protocol</span>
                      </button>
                    </div>
                  )}

                  {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-stone-200/80 flex flex-wrap gap-2">
                      {msg.followUpQuestions.map((fq) => (
                        <button
                          key={fq}
                          type="button"
                          onClick={() => sendQuestion(fq)}
                          disabled={isLoading}
                          className="text-left text-xs font-medium text-teal-900 bg-white border border-teal-200 hover:bg-teal-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm bg-[#FBFBF9] border border-stone-200 text-stone-600">
                  <Loader2 className="w-4 h-4 text-teal-700 animate-spin shrink-0" aria-hidden="true" />
                  <span>Preparing factual guidance...</span>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div role="alert" className="mx-5 mb-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {errorMsg}
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="p-4 bg-[#FBFBF9] border-t border-stone-200/80 flex flex-col sm:flex-row gap-2.5"
          >
            <label htmlFor="ai-question-input" className="sr-only">
              Ask a private campus safety question
            </label>
            <input
              id="ai-question-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about warning signs, testing windows, or Medical Amnesty..."
              className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-teal-700"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Ask Safely</span>
            </button>
          </form>
        </div>

        {/* Starter Questions & Privacy Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <div className="kiosk-surface rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-stone-900">
              Common Student Questions
            </h2>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  disabled={isLoading}
                  className="w-full text-left p-3.5 rounded-xl border border-stone-200/90 bg-[#FBFBF9] hover:bg-teal-50/55 hover:border-teal-300 hover:-translate-y-0.5 text-xs sm:text-sm text-stone-800 font-medium transition-all duration-150 leading-snug flex items-start justify-between gap-2 group cursor-pointer"
                >
                  <span>{prompt}</span>
                  <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="kiosk-surface rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-teal-800">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-stone-900">Built for Kiosk Privacy</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              This guide is purely educational—no student ID, sign-in, or personal history is ever
              requested or stored. Tap <strong className="text-stone-900">Clear Conversation</strong>{' '}
              whenever you’re ready to step away.
            </p>
            <button
              type="button"
              onClick={onOpenEmergency}
              className="text-xs font-semibold text-rose-700 hover:text-rose-800 underline underline-offset-4 cursor-pointer"
            >
              Need immediate help for yourself or a friend? Open Get Help Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
