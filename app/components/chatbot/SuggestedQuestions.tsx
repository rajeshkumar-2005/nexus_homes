import type { ChatbotQuestion } from "./types/chatbot";

interface SuggestedQuestionsProps {
  questions: ChatbotQuestion[];
  onSelect: (questionId: string) => void;
}

export default function SuggestedQuestions({
  questions,
  onSelect,
}: SuggestedQuestionsProps) {
  return (
    <div className="flex flex-col gap-2.5 bg-white px-4 pb-4 pt-3">

      {/* Section Heading */}

      <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#686d76]">
        Explore further
      </p>

      {/* Animated Question Buttons */}

      {questions.map((question) => (
        <button
          key={question.id}
          type="button"
          onClick={() => onSelect(question.id)}
          className="
            nexus-question
            group
            flex w-full
            items-center justify-between gap-3
            rounded-xl
            border border-[#e1e3e7]
            bg-white
            px-4 py-3.5
            text-left
            text-[13px]
            font-medium
            leading-relaxed
            text-[#07152f]
            hover:border-[#d4a64a]
            hover:bg-[#07152f]
            hover:text-white
            active:scale-[0.98]
          "
        >

          {/* Question Text */}

          <span className="flex-1 transition-transform duration-300 group-hover:translate-x-0.5">
            {question.question}
          </span>

          {/* Animated Arrow */}

          <span
            aria-hidden="true"
            className="
              flex h-7 w-7 shrink-0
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
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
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