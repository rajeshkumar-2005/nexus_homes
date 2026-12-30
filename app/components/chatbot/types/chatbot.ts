export type QuestionCategory =
  | "property"
  | "specifications"
  | "pricing"
  | "location"
  | "documentation"
  | "customer-support";

export type ActionType =
  | "view-properties"
  | "enquiry"
  | "site-visit"
  | "whatsapp"
  | "call";

export type QuestionPair = [string, string];

export interface ChatbotAction {
  type: ActionType;
  label: string;
}

export interface ChatbotQuestion {
  id: string;
  category: QuestionCategory;
  question: string;
  answer: string;
  nextQuestions: QuestionPair;
  actions?: ChatbotAction[];
}

export interface Message {
  id: string;
  role: "user" | "bot";
  content: string;
  actions?: ChatbotAction[];
}

export interface ConversationState {
  messages: Message[];
  currentQuestionId: string | null;
  suggestedQuestions: QuestionPair;
}