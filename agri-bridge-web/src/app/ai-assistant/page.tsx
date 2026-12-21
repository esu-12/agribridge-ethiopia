"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Bot,
  Clock,
  Languages,
  MapPin,
  Leaf,
  Loader2,
  MessageCircle,
  RefreshCw,
  Send,
  User,
  Wifi,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  askAssistant,
  getAiConversations,
} from "@/lib/services/ai-assistant.service";
import type {
  AiConversation,
  AssistantAnswer,
  AssistantLanguage,
  AskAssistantInput,
} from "@/types/ai-assistant";

const languages: { value: AssistantLanguage; label: string }[] = [
  { value: "ENGLISH", label: "English" },
  { value: "AMHARIC", label: "Amharic" },
  { value: "AFAAN_OROMO", label: "Afaan Oromo" },
  { value: "TIGRINYA", label: "Tigrinya" },
];

const suggestions = [
  "How can I improve my soil fertility?",
  "What are common signs of crop disease?",
  "How should I prepare my land for planting?",
  "How can I manage pests in my farm?",
];

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export default function AiAssistantPage() {
  const [question, setQuestion] = useState("");
  const [language, setLanguage] = useState<AssistantLanguage>("ENGLISH");
  const [cropName, setCropName] = useState("");
  const [region, setRegion] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [showContext, setShowContext] = useState(false);

  const [answers, setAnswers] = useState<AssistantAnswer[]>([]);
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const history = await getAiConversations();
      setConversations(Array.isArray(history) ? history : []);
    } catch (err) {
      setHistoryError(
        err instanceof Error ? err.message : "Could not load conversation history.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();
    if (trimmedQuestion.length < 5) {
      setError("Please enter a question containing at least 5 characters.");
      return;
    }

    setError("");
    setLoading(true);

    const input: AskAssistantInput = {
      question: trimmedQuestion,
      language,
      cropName: cropName.trim() || undefined,
      region: region.trim() || undefined,
      additionalContext: additionalContext.trim() || undefined,
    };

    try {
      const response = await askAssistant(input);
      setAnswers((previous) => [...previous, response]);
      setQuestion("");
      await loadHistory();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to get an answer. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSuggestion(value: string) {
    setQuestion(value);
    setError("");
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 p-6 text-white shadow-sm sm:p-8">
          <div className="flex items-center gap-2 text-emerald-100">
            <Bot size={21} />
            <span className="text-sm font-medium">AgriBridge Smart Farming Support</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
            Agricultural AI Assistant
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50 sm:text-base">
            Ask questions about crop production, soil management, pests, diseases,
            and farming practices. You can ask in your preferred supported language.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white">
              <Languages size={14} /> Four supported languages
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white">
              <Leaf size={14} /> Agriculture-focused support
            </span>
          </div>
        </section>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <Bot size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">Farming assistant</h2>
                    <p className="text-xs text-slate-500">Ask a new question</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                  <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Ready
                </span>
              </div>

              <div className="space-y-5 p-5">
                {answers.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                      <MessageCircle size={27} />
                    </div>
                    <h3 className="mt-4 font-semibold text-slate-900">
                      How can I help your farm?
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Describe a farming challenge or ask a question. Add your crop
                      and location for more relevant context.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {answers.map((answer, index) => (
                      <article
                        key={answer.id || index}
                        className="space-y-3"
                      >
                        <div className="flex justify-end">
                          <div className="max-w-[90%] rounded-2xl rounded-br-sm bg-emerald-700 px-4 py-3 text-sm leading-6 text-white">
                            <div className="mb-1 flex items-center gap-2 text-xs text-emerald-100">
                              <User size={13} /> Your question
                            </div>
                            {index === answers.length - 1
                              ? "Your latest question"
                              : "Previous question"}
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                            <Bot size={19} />
                          </div>
                          <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                AgriBridge Assistant
                              </span>
                              {answer.isSimulated ? (
                                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                                  Simulated response
                                </span>
                              ) : (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                                  AI response
                                </span>
                              )}
                            </div>
                            <div className="prose prose-sm max-w-none break-words text-slate-700 prose-headings:font-semibold prose-headings:text-slate-900 prose-p:leading-7 prose-li:my-1 prose-strong:text-slate-900 prose-a:text-emerald-700 prose-a:underline prose-table:block prose-table:overflow-x-auto">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                skipHtml
                              >
                                {answer.answer}
                              </ReactMarkdown>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-400">
                              <span>{answer.provider}</span>
                              <span>{answer.model}</span>
                              <span>{formatDate(answer.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {loading && (
                  <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                    <Loader2 size={19} className="animate-spin" />
                    Preparing your agricultural guidance...
                  </div>
                )}

                {answers.length === 0 && (
                  <div>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Suggested questions
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => handleSuggestion(suggestion)}
                          className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={submitQuestion} className="space-y-4 border-t border-slate-100 bg-slate-50 p-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Response language
                    </label>
                    <select
                      value={language}
                      onChange={(event) =>
                        setLanguage(event.target.value as AssistantLanguage)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                    >
                      {languages.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Crop (optional)
                    </label>
                    <input
                      value={cropName}
                      onChange={(event) => setCropName(event.target.value)}
                      placeholder="e.g. Teff, maize, wheat"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Region (optional)
                  </label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      value={region}
                      onChange={(event) => setRegion(event.target.value)}
                      placeholder="e.g. Oromia, East Shewa"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowContext((value) => !value)}
                    className="text-xs font-semibold text-emerald-800 hover:text-emerald-950"
                  >
                    {showContext ? "− Hide additional context" : "+ Add additional context"}
                  </button>
                  {showContext && (
                    <textarea
                      value={additionalContext}
                      onChange={(event) => setAdditionalContext(event.target.value)}
                      rows={3}
                      maxLength={2000}
                      placeholder="Describe symptoms, soil conditions, weather, or what you have already tried..."
                      className="mt-3 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <textarea
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={3}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="Ask your agricultural question..."
                    className="min-h-20 flex-1 resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={loading || question.trim().length < 5}
                    className="inline-flex items-center justify-center gap-2 self-stretch rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 sm:self-end"
                  >
                    {loading ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Send size={17} />
                    )}
                    Send
                  </button>
                </div>
                <p className="text-right text-xs text-slate-400">
                  {question.length}/2000 characters
                </p>
              </form>
            </section>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-900">
                Agricultural guidance disclaimer
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                AI-generated guidance may be incomplete or inaccurate. Verify important
                decisions with a qualified agricultural expert or local extension
                worker. Do not use this assistant as a substitute for professional
                diagnosis or emergency advice.
              </p>
            </div>
          </div>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-slate-900">Conversation history</h2>
                <button
                  type="button"
                  onClick={() => void loadHistory()}
                  disabled={historyLoading}
                  aria-label="Refresh conversation history"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                >
                  <RefreshCw size={16} className={historyLoading ? "animate-spin" : ""} />
                </button>
              </div>

              {historyError && (
                <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                  {historyError}
                </p>
              )}

              {historyLoading ? (
                <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
                  <Loader2 size={17} className="animate-spin" />
                  Loading history...
                </div>
              ) : conversations.length === 0 ? (
                <div className="py-8 text-center">
                  <Clock size={25} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-600">
                    No saved conversations
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Your conversations will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  {conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className="rounded-xl border border-slate-100 p-3"
                    >
                      <div className="flex items-start gap-2">
                        <MessageCircle
                          size={16}
                          className="mt-0.5 shrink-0 text-emerald-700"
                        />
                        <div className="min-w-0">
                          <p className="break-words text-sm font-medium text-slate-800">
                            {conversation.title || "Agricultural conversation"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {formatDate(conversation.updatedAt || conversation.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Languages size={19} className="text-emerald-700" />
                <h2 className="font-bold text-slate-900">Supported languages</h2>
              </div>
              <ul className="mt-4 space-y-3">
                {languages.map((item) => (
                  <li
                    key={item.value}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-700">{item.label}</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-800">
                      Available
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-sky-200 bg-sky-50 p-5">
              <div className="flex items-center gap-2 text-sky-900">
                <Wifi size={18} />
                <h2 className="font-semibold">Need expert support?</h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-sky-900">
                For crop problems that need personal inspection, submit a crop report
                or request help from an agricultural extension worker.
              </p>
              <a
                href="/agricultural-services"
                className="mt-3 inline-flex text-sm font-semibold text-sky-800 hover:underline"
              >
                Visit Agricultural Services →
              </a>
            </section>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
