
interface ChatbotButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function ChatbotButton({
  isOpen,
  onToggle,
}: ChatbotButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={
        isOpen
          ? "Close Nexus Assistant"
          : "Open Nexus Chat Assistant"
      }
      aria-expanded={isOpen}
      className={`
        nexus-launcher
        group
        flex items-center justify-center
        gap-3
        rounded-[20px]
        rounded-br-[5px]
        border-2 border-[#d4a64a]
        bg-[#07152f]
        text-[#d4a64a]
        shadow-[0_8px_30px_rgba(7,21,47,0.25)]
        hover:bg-[#003b91]
        ${isOpen ? "ring-4 ring-[#d4a64a]/20" : ""}
      `}
    >
      {isOpen ? (
        <svg
          width="27"
          height="27"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:rotate-90"
        >
          <path d="M6 6L18 18" />
          <path d="M18 6L6 18" />
        </svg>
      ) : (
        <>
          {/* Recognizable chat icon */}

          <div
            className="
              relative flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl
              border border-[#d4a64a]/30
              bg-white/5
              transition-transform duration-300
              group-hover:scale-110
            "
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8A8.5 8.5 0 0 1 12.5 20a8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />

              <circle
                cx="9"
                cy="11.5"
                r="1"
                fill="currentColor"
                stroke="none"
              />

              <circle
                cx="12.5"
                cy="11.5"
                r="1"
                fill="currentColor"
                stroke="none"
              />

              <circle
                cx="16"
                cy="11.5"
                r="1"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </div>

          {/* Chatbot identification */}

          <div className="flex flex-col items-start whitespace-nowrap">
            <span
              className="
                font-heading
                text-sm
                font-semibold
                leading-tight
                text-white
              "
            >
              Chat with us
            </span>

            <span
              className="
                mt-1
                text-[10px]
                font-medium
                text-[#d4a64a]
              "
            >
              Nexus Assistant
            </span>
          </div>
        </>
      )}
    </button>
  );
}
