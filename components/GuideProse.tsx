import { Fragment } from "react";

/** Guide copy is plain text with optional `code` and **emphasis**. Render
 * those two tokens as React elements; never interpret the source as HTML. */
export function GuideProse({ text }: { text: string }) {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    if (part.startsWith("`")) {
      return (
        <code
          key={index}
          dir="ltr"
          className="code rounded-[var(--radius-tag)] border border-edge bg-panel2 px-1.5 py-0.5 text-[0.9em] text-chalk"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return (
      <strong key={index} className="font-semibold text-chalk">
        {part.slice(2, -2)}
      </strong>
    );
  });
}
