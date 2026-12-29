"use client";

import { useState } from "react";

import {
  chatbotData,
  initialQuestions,
  welcomeMessage,
} from "../data/chatbotData";

import type {
  Message,
  ConversationState,
} from "../types/chatbot";

const createInitialState = (): ConversationState => ({
  messages: [
    {
      id: "welcome",
      role: "bot",
      content: welcomeMessage,
    },
  ],
  currentQuestionId: null,
  suggestedQuestions: [...initialQuestions],
});

export default function useChatbot() {
  const [isOpen, setIsOpen] = useState(false);

  const [history, setHistory] = useState<ConversationState[]>(
    () => [createInitialState()]
  );

  // Current conversation state
  const currentState = history[history.length - 1];

  // Open chatbot
  const openChat = () => {
    setIsOpen(true);
  };

  // Close chatbot
  const closeChat = () => {
    setIsOpen(false);
  };

  // Toggle chatbot
  const toggleChat = () => {
    setIsOpen((previous) => !previous);
  };

  // Handle question selection
  const selectQuestion = (questionId: string) => {
    const selectedQuestion = chatbotData[questionId];

    if (!selectedQuestion) return;

    const messageId = crypto.randomUUID();

    const userMessage: Message = {
      id: `${messageId}-user`,
      role: "user",
      content: selectedQuestion.question,
    };

    const botMessage: Message = {
      id: `${messageId}-bot`,
      role: "bot",
      content: selectedQuestion.answer,
      actions: selectedQuestion.actions,
    };

    setHistory((previousHistory) => {
      const previousState =
        previousHistory[previousHistory.length - 1];

      // Only accept currently suggested questions
      if (
        !previousState.suggestedQuestions.includes(questionId)
      ) {
        return previousHistory;
      }

      const newState: ConversationState = {
        messages: [
          ...previousState.messages,
          userMessage,
          botMessage,
        ],

        currentQuestionId: questionId,

        suggestedQuestions: [
          ...selectedQuestion.nextQuestions,
        ],
      };

      return [...previousHistory, newState];
    });
  };

  // Go back to previous conversation state
  const goBack = () => {
    setHistory((previousHistory) => {
      if (previousHistory.length <= 1) {
        return previousHistory;
      }

      return previousHistory.slice(0, -1);
    });
  };

  // Restart conversation
  const restartChat = () => {
    setHistory([createInitialState()]);
  };

  return {
    isOpen,

    messages: currentState.messages,

    currentQuestionId: currentState.currentQuestionId,

    suggestedQuestions:
      currentState.suggestedQuestions.map(
        (id) => chatbotData[id]
      ),

    canGoBack: history.length > 1,

    openChat,
    closeChat,
    toggleChat,
    selectQuestion,
    goBack,
    restartChat,
  };
}