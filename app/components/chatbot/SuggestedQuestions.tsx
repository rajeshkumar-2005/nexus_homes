import type { ChatbotQuestion } from "./types/chatbot";

interface SuggestedQuestionsProps {
  questions: ChatbotQuestion[];
  onSelect: (questionId: string) => void;
}

export default function SuggestedQuestions({
  questions,
  onSelect,
}: SuggestedQuestionsProps) {

  if (questions.length === 0) return null;

  return (
    <div
      className="
        flex flex-col gap-2
        bg-white
        px-3.5 pb-3.5 pt-2.5
      "
    >

      {/* Section Heading */}

      <p
        className="
          mb-0.5
          text-[10px]
          font-semibold
          uppercase
          tracking-[0.14em]
          text-[#686d76]
        "
      >
        Explore further
      </p>

      {/* Maximum Two Suggested Questions */}

      {questions.slice(0, 2).map((question) => (

        <button
          key={question.id}
          type="button"
          onClick={() => onSelect(question.id)}
          className="
            nexus-question
            group
            flex w-full min-h-11
            items-center justify-between
            gap-2.5
            rounded-[11px]
            border border-[#e1e3e7]
            bg-white
            px-3 py-2.5
            text-left
            text-[13px]
            font-medium
            leading-snug
            text-[#07152f]
            hover:border-[#d4a64a]
            hover:bg-[#07152f]
            hover:text-white
          "
        >

          {/* Question Text */}

          <span
            className="
              min-w-0 flex-1
              transition-transform duration-300
              group-hover:translate-x-0.5
            "
          >
            {question.question}
          </span>

          {/* Animated Arrow */}

          <span
            aria-hidden="true"
            className="
              flex h-6 w-6 shrink-0
              items-center justify-center
              rounded-full
              bg-[#f7f6f2]
              text-[#b78a32]
              transition-all duration-300
              group-hover:bg-[#d4a64a]/15
              group-hover:text-[#d4a64a]
            "
          >

            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="
                transition-transform duration-300
                group-hover:-translate-y-0.5
                group-hover:translate-x-0.5
              "
            >
              <path d="M7 17 17 7" />
              <path d="M7 7h10v10" />
            </svg>

          </span>

        </button>

      ))}

    </div>
  );
}