import type {
  Message,
  ChatbotAction,
} from "./types/chatbot";

interface ChatMessageProps {
  message: Message;
  onAction: (action: ChatbotAction) => void;
}

export default function ChatMessage({
  message,
  onAction,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex w-full shrink-0 items-start gap-2.5 ${
        isUser
          ? "nexus-user-message justify-end"
          : "nexus-bot-message justify-start"
      }`}
    >

      {/* ============================== */}
      {/* NEXUS ASSISTANT AVATAR */}
      {/* ============================== */}

      {!isUser && (
        <div
          className="
            flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-[10px] rounded-br-[3px]
            border border-[#d4a64a]/50
            bg-[#07152f]
            font-heading
            text-xl font-bold
            text-[#d4a64a]
            shadow-sm
          "
          aria-hidden="true"
        >
          N
        </div>
      )}

      {/* ============================== */}
      {/* MESSAGE CONTAINER */}
      {/* ============================== */}

      <div
        className={`flex min-w-0 max-w-[85%] flex-col gap-2.5 ${
          isUser ? "items-end" : "items-start"
        }`}
      >

        {/* Message Bubble */}

        <div
          className={`
            whitespace-pre-wrap
            wrap-break-word
            rounded-[18px]
            px-4 py-3.5
            text-[13px]
            leading-[1.75]
            ${
              isUser
                ? `
                  rounded-br-[5px]
                  bg-[#07152f]
                  text-white
                  shadow-sm
                `
                : `
                  rounded-tl-[5px]
                  border border-[#e1e3e7]
                  bg-[#f7f6f2]
                  text-[#111318]
                `
            }
          `}
        >
          {message.content}
        </div>

        {/* ============================== */}
        {/* OPTIONAL BUSINESS ACTIONS */}
        {/* ============================== */}

        {!isUser &&
          message.actions &&
          message.actions.length > 0 && (
            <div className="flex flex-wrap gap-2">

              {message.actions.map((action, index) => (
                <button
                  key={`${action.type}-${index}`}
                  type="button"
                  onClick={() => onAction(action)}
                  className="
                    group
                    flex items-center gap-2
                    rounded-lg
                    border border-[#d4a64a]/70
                    bg-white
                    px-3.5 py-2.5
                    text-xs font-semibold
                    text-[#07152f]
                    transition-all duration-300
                    hover:-translate-y-0.5
                    hover:border-[#d4a64a]
                    hover:bg-[#07152f]
                    hover:text-[#d4a64a]
                    hover:shadow-md
                    active:scale-[0.97]
                  "
                >

                  {/* Action Label */}

                  <span>{action.label}</span>

                  {/* Animated Arrow */}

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
                      shrink-0
                      text-[#b78a32]
                      transition-all duration-300
                      group-hover:-translate-y-0.5
                      group-hover:translate-x-0.5
                      group-hover:text-[#d4a64a]
                    "
                  >
                    <path d="M7 17 17 7" />
                    <path d="M7 7h10v10" />
                  </svg>

                </button>
              ))}

            </div>
          )}

      </div>

    </div>
    
  );
}