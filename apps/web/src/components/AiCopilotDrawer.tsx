"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Send, Sparkles, X } from "lucide-react";
import {
  Button,
  MOTION_SPRING,
  PaidStamp,
  PIXEL_FPS,
  PixelLoader,
  PixelSprite,
  resolveTransition,
  useMotion,
} from "@dukaan/ui";
import type { AiActionProposal } from "@dukaan/contracts";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: string[];
  proposal?: AiActionProposal;
}

const STARTER_CHIPS = [
  "Who owes the most on Khata today?",
  "Draft Rs 1,500 payment from Tariq Mahmood",
  "Which items are below reorder point?",
  "Summarize today's store pulse",
];

export function AiCopilotDrawer({
  open,
  onClose,
  surface = "OWNER_COPILOT",
}: {
  open: boolean;
  onClose: () => void;
  surface?: "OWNER_COPILOT" | "STOREFRONT_HELPER";
}) {
  const { effectiveMode, dirSign } = useMotion();
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        surface === "OWNER_COPILOT"
          ? "Assalam-o-Alaikum! I am your Dukaan Copilot (Gemini-backed). Ask about Khata balances, low stock, or ask me to draft a ledger/expense action for your confirmation."
          : "Welcome to Al-Noor Store! Ask me for item prices, availability, or Rashan bundle ideas in English or Roman Urdu.",
      citations: ["Khata Ledger", "Live Stock"],
    },
  ]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking("Checking Khata ledger & live stock...");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surface,
          locale: "en",
          message: trimmed,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: {
          reply: string;
          citations?: string[];
          proposal?: AiActionProposal;
        };
      };
      if (json.ok && json.data) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: json.data!.reply,
            citations: json.data!.citations,
            proposal: json.data!.proposal,
          },
        ]);
      }
    } finally {
      setThinking(null);
    }
  }

  function updateProposalStatus(msgId: string, status: "CONFIRMED" | "CANCELLED") {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.proposal
          ? { ...m, proposal: { ...m.proposal, status } }
          : m
      )
    );
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#2C423F]/25"
          onClick={onClose}
        >
          <motion.aside
            initial={
              effectiveMode === "FULL" ? { x: 420 * dirSign } : { opacity: 0 }
            }
            animate={{ x: 0, opacity: 1 }}
            exit={
              effectiveMode === "FULL" ? { x: 420 * dirSign } : { opacity: 0 }
            }
            transition={resolveTransition(effectiveMode, MOTION_SPRING.drawer)}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[420px] flex-col border-s border-[var(--line-strong)] bg-[var(--surface)] shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--paper)] px-4 py-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <h2 className="text-sm font-bold text-[var(--kkgs-pine)]">
                  {surface === "OWNER_COPILOT"
                    ? "Dukaan AI Copilot (S36)"
                    : "Storefront Helper"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close AI Copilot"
                onClick={onClose}
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--muted-bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Starter Chips */}
            <div className="flex flex-wrap gap-1.5 border-b border-[var(--line)] bg-[var(--paper)]/60 px-4 py-2">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--kkgs-pine)] hover:text-[var(--kkgs-pine)]"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-[var(--kkgs-pine)] text-white"
                        : "border border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]"
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.citations && m.citations.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {m.citations.map((c) => (
                          <span
                            key={c}
                            className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--kkgs-pine)] border border-[var(--line)]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {/* AI Action Confirmation Card */}
                  {m.proposal ? (
                    <div
                      className={`mt-2 w-full rounded-xl border-[1.5px] bg-[var(--surface)] p-3 text-xs shadow-[var(--shadow-sm)] ${
                        m.proposal.status === "CONFIRMED"
                          ? "border-[var(--success)]"
                          : "border-[var(--kkgs-pine)]"
                      } ${m.proposal.status === "CANCELLED" ? "opacity-60" : ""}`}
                    >
                      <div className="flex items-center justify-between border-b border-[var(--line)] pb-1.5">
                        <span className="font-bold text-[var(--kkgs-pine)]">
                          {m.proposal.title}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                          {m.proposal.actionType}
                        </span>
                      </div>
                      <p className="mt-2 text-[var(--ink-secondary)]">
                        {m.proposal.summary}
                      </p>
                      {m.proposal.status === "PENDING" ? (
                        <div className="mt-3 flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => updateProposalStatus(m.id, "CONFIRMED")}
                          >
                            Confirm &amp; Save
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => updateProposalStatus(m.id, "CANCELLED")}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : m.proposal.status === "CONFIRMED" ? (
                        <div className="mt-2.5 flex items-center justify-between rounded bg-[var(--success-bg)] px-2.5 py-1.5 text-[var(--success)]">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Check className="h-3.5 w-3.5" />
                            Saved · Ref #{m.proposal.id.slice(-4)}
                          </span>
                          <PaidStamp visible label="VERIFIED" />
                        </div>
                      ) : (
                        <p className="mt-2 text-[11px] text-[var(--ink-muted)]">
                          Cancelled — nothing was saved.
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>
              ))}

              {thinking ? (
                <div className="flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--kkgs-pine)]">
                  <PixelSprite
                    name="ledger-spark"
                    size={16}
                    fps={PIXEL_FPS.active}
                  />
                  <PixelLoader />
                  <span>{thinking}</span>
                </div>
              ) : null}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-[var(--line)] bg-[var(--surface)] p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Dukaan Copilot..."
                className="flex-1 rounded-lg border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-2 text-xs outline-none focus:border-[var(--kkgs-pine)]"
              />
              <Button type="submit" size="sm" variant="primary">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
