import { useState, type FormEvent } from 'react';
import {
  AlertOctagon,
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
      text: 'Ask anything privately about covert drug exposure, warning signs, bystander safety, toxicology testing windows, or campus Medical Amnesty. You never need to share your name or personal details.',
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-teal-800">
            Private AI Guidance Assistant · Zero Personal Disclosure · Instant Session Clear
          </p>
          <h1
            id="assistant-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]"
          >
            Ask a Private Safety Question
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Get calm, factual, non-judgmental answers about warning signs, prevention, and medical
            support without disclosing personal experiences.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearSession}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-end cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Clear Conversation</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Conversation Panel (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
          <div
            aria-live="polite"
            className="p-5 sm:p-6 space-y-4 min-h-[340px] max-h-[520px] overflow-y-auto"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-800 mb-1">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>NEXUS SAFE Educator</span>
                    </div>
                  )}
                  <p>{msg.text}</p>

                  {msg.urgentEmergency && (
                    <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-200 space-y-2">
                      <p className="text-xs font-semibold text-red-900 flex items-center gap-1.5">
                        <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Active Emergency Detected — Get Immediate Help</span>
                      </p>
                      <button
                        type="button"
                        onClick={onOpenEmergency}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors cursor-pointer"
                      >
                        <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open Get Help Now Protocol</span>
                      </button>
                    </div>
                  )}

                  {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap gap-2">
                      {msg.followUpQuestions.map((fq) => (
                        <button
                          key={fq}
                          type="button"
                          onClick={() => sendQuestion(fq)}
                          disabled={isLoading}
                          className="text-left text-xs font-medium text-teal-900 bg-white border border-teal-200 hover:bg-teal-50 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer"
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
                <div className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm bg-slate-50 border border-slate-200 text-slate-600">
                  <Loader2 className="w-4 h-4 text-teal-700 animate-spin shrink-0" aria-hidden="true" />
                  <span>Preparing factual guidance...</span>
                </div>
              </div>
            )}
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div role="alert" className="mx-5 mb-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {errorMsg}
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row gap-2.5"
          >
            <label htmlFor="ai-question-input" className="sr-only">
              Ask a private campus safety question
            </label>
            <input
              id="ai-question-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, toxicology timing, bystander steps, or Medical Amnesty..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Ask Safely</span>
            </button>
          </form>
        </div>

        {/* Starter Questions & Privacy Guarantee Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Common Student Questions
            </h2>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  disabled={isLoading}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-teal-50/50 hover:border-teal-300 text-xs sm:text-sm text-slate-800 font-medium transition-colors leading-snug cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-teal-800">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900">Built for Kiosk Privacy</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This assistant is an educational tool—not a substitute for emergency medical care. No
              student ID, login, or personal history is requested or saved. Tap{' '}
              <strong className="text-slate-800">Clear Conversation</strong> before stepping away.
            </p>
            <button
              type="button"
              onClick={onOpenEmergency}
              className="text-xs font-semibold text-red-700 hover:text-red-800 underline underline-offset-4 cursor-pointer"
            >
              Need immediate help for yourself or a friend? Open Get Help Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
