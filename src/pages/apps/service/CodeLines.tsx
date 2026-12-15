import { Code } from "./styles";

export function CodeLines({ lines, numbered = false }: { lines: string[]; numbered?: boolean }) {
  return (
    <Code>
      {lines.map((line, index) => (
        <span key={index}>{numbered && <i>{index + 1}</i>}{line}</span>
      ))}
    </Code>
  );
}
