"use client";

import { useEffect, useRef, useState } from "react";

import {
  chatbotData,
  initialQuestions,
  welcomeMessage,
} from "../data/chatbotData";

import type {
  Message,
  ConversationState,
} from "../types/chatbot";

// Response delay in milliseconds

const RESPONSE_DELAY = 2500;

// Pending response structure

interface PendingReply {
  questionId: string;
  messageId: string;
}

interface ChatbotState extends ConversationState {
  pendingReply: PendingReply | null;
}

// Initial conversation

const createInitialState = (): ChatbotState => ({
  messages: [
    {
      id: "welcome",
      role: "bot",
      content: welcomeMessage,
    },
  ],

  currentQuestionId: null,

  suggestedQuestions: [...initialQuestions],

  pendingReply: null,
});

export default function useChatbot() {

  // Chatbot visibility

  const [isOpen, setIsOpen] = useState(false);

  // Conversation state

  const [state, setState] = useState<ChatbotState>(
    createInitialState
  );

  // Unique message identifiers

  const messageCounter = useRef(0);

  // Pending response

  const pendingReply = state.pendingReply;

  const isReplyPending = pendingReply !== null;

  // ==========================================
  // OPEN CHATBOT
  // ==========================================

  const openChat = () => {
    setIsOpen(true);
  };

  // ==========================================
  // CLOSE CHATBOT
  // ==========================================

  const closeChat = () => {
    setIsOpen(false);
  };

  // ==========================================
  // TOGGLE CHATBOT
  // ==========================================

  const toggleChat = () => {
    setIsOpen((previous) => !previous);
  };

  // ==========================================
  // QUESTION SELECTION
  // ==========================================

  const selectQuestion = (questionId: string) => {

    const selectedQuestion = chatbotData[questionId];

    if (!selectedQuestion) return;

    messageCounter.current += 1;

    const messageId = `message-${messageCounter.current}`;

    const userMessage: Message = {
      id: `${messageId}-user`,
      role: "user",
      content: selectedQuestion.question,
    };

    setState((previousState) => {

      // Prevent multiple simultaneous questions

      if (previousState.pendingReply) {
        return previousState;
      }

      // Accept only currently suggested questions

      if (
        !previousState.suggestedQuestions.includes(questionId)
      ) {
        return previousState;
      }

      // Display user message immediately

      return {
        ...previousState,

        messages: [
          ...previousState.messages,
          userMessage,
        ],

        pendingReply: {
          questionId,
          messageId,
        },
      };
    });
  };

  // ==========================================
  // DELAYED BOT RESPONSE
  // ==========================================

  useEffect(() => {

    if (!pendingReply) return;

    const timer = window.setTimeout(() => {

      const selectedQuestion =
        chatbotData[pendingReply.questionId];

      setState((previousState) => {

        // Prevent outdated replies after restart

        if (
          previousState.pendingReply?.messageId !==
          pendingReply.messageId
        ) {
          return previousState;
        }

        // Safety check

        if (!selectedQuestion) {
          return {
            ...previousState,
            pendingReply: null,
          };
        }

        // Create chatbot response

        const botMessage: Message = {
          id: `${pendingReply.messageId}-bot`,
          role: "bot",
          content: selectedQuestion.answer,
          actions: selectedQuestion.actions,
        };

        // Display answer and next two questions

        return {
          messages: [
            ...previousState.messages,
            botMessage,
          ],

          currentQuestionId:
            pendingReply.questionId,

          suggestedQuestions: [
            ...selectedQuestion.nextQuestions,
          ],

          pendingReply: null,
        };
      });

    }, RESPONSE_DELAY);

    // Cancel timer when conversation restarts
    // or component is unmounted

    return () => window.clearTimeout(timer);

  }, [pendingReply]);

  // ==========================================
  // RESTART CONVERSATION
  // ==========================================

  const restartChat = () => {
    setState(createInitialState());
  };

  // ==========================================
  // EXPOSE CHATBOT FUNCTIONS
  // ==========================================

  return {
    isOpen,

    isReplyPending,

    messages: state.messages,

    currentQuestionId: state.currentQuestionId,

    suggestedQuestions: isReplyPending
      ? []
      : state.suggestedQuestions.map(
          (id) => chatbotData[id]
        ),

    openChat,
    closeChat,
    toggleChat,
    selectQuestion,
    restartChat,
  };
}