"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import ChatbotButton from "./ChatbotButton";
import ChatMessage from "./ChatMessage";
import SuggestedQuestions from "./SuggestedQuestions";

import useChatbot from "./hooks/useChatbot";

import type {
  ActionType,
  ChatbotAction,
} from "./types/chatbot";

interface ChatbotProps {
  companyName?: string;
  actionLinks?: Partial<Record<ActionType, string>>;
}

export default function Chatbot({
  companyName = "Nexus Assistant",
  actionLinks = {},
}: ChatbotProps) {

  const router = useRouter();

  // ==========================================
  // CONVERSATION ENGINE
  // ==========================================

  const {
    isOpen,
    isReplyPending,
    messages,
    currentQuestionId,
    suggestedQuestions,
    toggleChat,
    closeChat,
    selectQuestion,
    restartChat,
  } = useChatbot();

  const messagesRef = useRef<HTMLDivElement>(null);

  const latestMessageRef = useRef<HTMLDivElement>(null);

  const [actionMessage, setActionMessage] = useState("");

  // ==========================================
  // SMART AUTOMATIC SCROLLING
  // ==========================================

  useEffect(() => {

    if (!isOpen || !messagesRef.current) return;

    const container = messagesRef.current;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const frame = requestAnimationFrame(() => {

      const latestMessage = latestMessageRef.current;

      let scrollPosition = container.scrollHeight;

      // If the latest answer is longer than the visible
      // conversation area, scroll to its beginning.

      if (
        !isReplyPending &&
        latestMessage &&
        latestMessage.offsetHeight > container.clientHeight - 32
      ) {

        const containerRect =
          container.getBoundingClientRect();

        const messageRect =
          latestMessage.getBoundingClientRect();

        scrollPosition =
          container.scrollTop +
          messageRect.top -
          containerRect.top -
          16;
      }

      container.scrollTo({
        top: Math.max(0, scrollPosition),
        behavior: reducedMotion ? "instant" : "smooth",
      });

    });

    return () => cancelAnimationFrame(frame);

  }, [messages, isOpen, isReplyPending]);

  // ==========================================
  // BUSINESS ACTIONS
  // ==========================================

  const handleAction = (action: ChatbotAction) => {

    const link = actionLinks[action.type]?.trim();

    if (!link) {
      setActionMessage(
        `${action.label} will be available after website integration.`
      );
      return;
    }

    setActionMessage("");

    // Internal website navigation

    if (
      link.startsWith("/") &&
      !link.startsWith("//") &&
      !link.includes("\\")
    ) {
      router.push(link);
      return;
    }

    // External website or WhatsApp

    if (link.startsWith("https://")) {
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }

    // Phone and email actions

    if (
      link.startsWith("tel:") ||
      link.startsWith("mailto:")
    ) {
      window.location.href = link;
      return;
    }

    setActionMessage(
      "This action is currently unavailable."
    );
  };

  // ==========================================
  // QUESTION SELECTION
  // ==========================================

  const handleQuestion = (questionId: string) => {

    if (isReplyPending) return;

    setActionMessage("");

    selectQuestion(questionId);
  };

  // ==========================================
  // RESTART CONVERSATION
  // ==========================================

  const handleRestart = () => {

    setActionMessage("");

    restartChat();
  };

  return (
    <div className="property-chatbot font-body">

      {isOpen && (
        <section
          aria-label="Nexus property assistance chatbot"
          className="
            chatbot-panel
            flex flex-col
            overflow-hidden
            rounded-[24px]
            border border-[#e1e3e7]
            bg-white
            text-[#111318]
          "
        >

          {/* ================================= */}
          {/* NEXUS HEADER */}
          {/* ================================= */}

          <header
            className="
              flex shrink-0
              items-center justify-between
              border-b-2 border-[#d4a64a]
              bg-[#07152f]
              px-5 py-5
              text-white
            "
          >

            <div className="flex min-w-0 items-center gap-3">

              {/* Nexus Monogram */}

              <div
                className="
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-xl
                  border border-[#d4a64a]/60
                  bg-white/5
                  transition-transform duration-300
                  hover:scale-105
                "
              >
                <span
                  className="
                    font-heading text-3xl
                    font-bold leading-none
                    text-[#d4a64a]
                  "
                >
                  N
                </span>
              </div>

              {/* Header Information */}

              <div className="min-w-0">

                <h2
                  className="
                    truncate font-heading
                    text-[17px] font-semibold
                    tracking-tight text-white
                  "
                >
                  {companyName}
                </h2>

                <p
                  className="
                    mt-1 text-[11px]
                    font-medium text-[#d4a64a]
                  "
                >
                  Your property discovery guide
                </p>

              </div>

            </div>

            {/* Close Button */}

            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chatbot"
              className="
                group
                ml-2 flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg
                text-[#d4a64a]
                transition-all duration-300
                hover:bg-white/10
                hover:text-white
                active:scale-90
              "
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                aria-hidden="true"
                className="
                  transition-transform duration-300
                  group-hover:rotate-90
                "
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

          </header>

          {/* ================================= */}
          {/* RESTART CONTROL */}
          {/* ================================= */}

          <div
            className="
              flex shrink-0
              items-center justify-end
              border-b border-[#e1e3e7]
              bg-[#f7f6f2]
              px-5 py-2.5
            "
          >

            <button
              type="button"
              onClick={handleRestart}
              className="
                group
                flex items-center gap-1.5
                text-xs font-medium
                text-[#07152f]
                transition-colors duration-200
                hover:text-[#003b91]
              "
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="
                  transition-transform duration-500
                  group-hover:-rotate-45
                "
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>

              Restart

            </button>

          </div>

          {/* ================================= */}
          {/* CONVERSATION AREA */}
          {/* ================================= */}

          <div
            ref={messagesRef}
            role="log"
            aria-live="polite"
            aria-label="Conversation messages"
            className="
              flex min-h-0 flex-1
              flex-col gap-4
              overflow-y-auto
              overscroll-contain
              bg-white
              px-4 py-5
            "
          >

            {messages.map((message, index) => (
              <div
                key={message.id}
                ref={
                  index === messages.length - 1
                    ? latestMessageRef
                    : undefined
                }
                className="w-full shrink-0"
              >
                <ChatMessage
                  message={message}
                  onAction={handleAction}
                />
              </div>
            ))}

            {/* ================================= */}
            {/* ANIMATED RESPONSE INDICATOR */}
            {/* ================================= */}

            {isReplyPending && (

              <div
                className="
                  nexus-reply-indicator
                  flex w-full shrink-0
                  items-start gap-2.5
                "
              >

                {/* Nexus Avatar */}

                <div
                  aria-hidden="true"
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-xl
                    border border-[#d4a64a]/50
                    bg-[#07152f]
                  "
                >
                  <span
                    className="
                      font-heading text-xl
                      font-bold text-[#d4a64a]
                    "
                  >
                    N
                  </span>
                </div>

                {/* Preparing Reply Bubble */}

                <div
                  className="
                    rounded-[18px]
                    rounded-tl-[5px]
                    border border-[#e1e3e7]
                    bg-[#f7f6f2]
                    px-4 py-3
                  "
                >

                  {/* Animated Gold Dots */}

                  <div
                    aria-hidden="true"
                    className="
                      mb-2 flex h-4
                      items-center gap-1.5
                    "
                  >

                    <span
                      className="
                        nexus-reply-dot
                        h-2 w-2 rounded-full
                        bg-[#d4a64a]
                      "
                    />

                    <span
                      className="
                        nexus-reply-dot
                        h-2 w-2 rounded-full
                        bg-[#d4a64a]
                      "
                    />

                    <span
                      className="
                        nexus-reply-dot
                        h-2 w-2 rounded-full
                        bg-[#d4a64a]
                      "
                    />

                  </div>

                  <p
                    className="
                      text-[11px]
                      font-medium
                      text-[#686d76]
                    "
                  >
                    Preparing your reply...
                  </p>

                </div>

              </div>

            )}

          </div>

          {/* ================================= */}
          {/* ACTION FEEDBACK */}
          {/* ================================= */}

          {actionMessage && (
            <div
              role="status"
              className="
                nexus-bot-message
                mx-4 mb-3
                rounded-xl
                border border-[#d4a64a]/40
                bg-[#f7f6f2]
                px-3 py-3
                text-xs leading-relaxed
                text-[#07152f]
              "
            >
              {actionMessage}
            </div>
          )}

          {/* ================================= */}
          {/* SUGGESTED QUESTIONS */}
          {/* ================================= */}

          {!isReplyPending &&
            suggestedQuestions.length > 0 && (

              <div
                className="
                  max-h-[35%]
                  shrink-0
                  overflow-y-auto
                  overscroll-contain
                  border-t border-[#e1e3e7]
                  bg-white
                "
              >

                <SuggestedQuestions
                  key={`${currentQuestionId ?? "welcome"}-${suggestedQuestions
                    .map((question) => question.id)
                    .join("-")}`}
                  questions={suggestedQuestions}
                  onSelect={handleQuestion}
                />

              </div>

            )}

        </section>
      )}

      {/* ================================= */}
      {/* NEXUS FLOATING LAUNCHER */}
      {/* ================================= */}

      <ChatbotButton
        isOpen={isOpen}
        onToggle={toggleChat}
      />

    </div>
  );
}