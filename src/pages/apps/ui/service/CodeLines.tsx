import { keyByOccurrence } from '../../../../shared/lib';
import { Code } from "./styles";

export function CodeLines({ lines, numbered = false }: { lines: string[]; numbered?: boolean }) {
  return (
    <Code>
      {keyByOccurrence(lines).map(({ item: line, key }, index) => (
        <span key={key}>{numbered && <i>{index + 1}</i>}{line}</span>
      ))}
    </Code>
  );
}
