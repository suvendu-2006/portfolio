/**
 * Clean static section label — always renders legible, unbroken typography
 * with no scrambled gibberish characters during scroll.
 */
export function Scramble({ text }: { text: string }) {
  return <span className="inline-block tabular-nums">{text}</span>;
}
