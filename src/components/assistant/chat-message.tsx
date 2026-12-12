import Link from "next/link";
import { parseAnswer, splitParagraphs } from "@/lib/assistant/links";

export interface Source {
  title: string;
  route: string;
}

export interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  sources?: Source[];
}

export function ChatMessage({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <p className="ask-message-user">
        <strong>You: </strong>
        {message.text}
      </p>
    );
  }
  return (
    <div className="ask-message-assistant">
      {splitParagraphs(message.text).map((para, i) => (
        <p key={i}>
          {parseAnswer(para).map((seg, j) =>
            seg.kind === "link" ? (
              <Link key={j} href={seg.href}>
                {seg.text}
              </Link>
            ) : (
              <span key={j}>{seg.text}</span>
            ),
          )}
        </p>
      ))}
      {message.sources && message.sources.length > 0 && (
        <ul className="ask-sources" aria-label="Sources">
          {message.sources.map((s) => (
            <li key={s.route}>
              <Link href={s.route}>{s.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
