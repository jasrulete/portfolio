import { Fragment, type CSSProperties } from "react";

/**
 * Text whose words can rise from their baseline one after another (index.css,
 * "RISING WORDS"): section titles as they scroll in, the hero headline inside
 * the intro. Screen readers get the sentence once, from the hidden copy; the
 * split words are hidden from them. Without the animation it is plain text.
 */
export function RiseText({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Fragment key={i}>
            <span className="rise-word" style={{ "--i": i } as CSSProperties}>
              <span>{word}</span>
            </span>
            {i < words.length - 1 && " "}
          </Fragment>
        ))}
      </span>
    </>
  );
}
