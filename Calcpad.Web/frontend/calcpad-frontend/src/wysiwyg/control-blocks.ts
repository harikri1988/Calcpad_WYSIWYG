import type { SourceLine } from "./protocol";

export interface ControlBlock {
  start: number;
  end: number;
}

/** Find outermost control-flow blocks, including unfinished blocks while typing. */
export function controlBlocks(lines: readonly SourceLine[]): ControlBlock[] {
  const blocks: ControlBlock[] = [];
  const stack: Array<"if" | "loop"> = [];
  let start = 0;
  let literalMode: "html" | "markdown" | undefined;

  lines.forEach((line, index) => {
    const directive = /^\s*#([a-z]+)(?:\s+([a-z]+))?\b/i.exec(line.text);
    if (!directive) return;
    const name = directive[1].toLowerCase();
    const second = directive[2]?.toLowerCase();
    if (literalMode) {
      if (name === "end" && second === literalMode) literalMode = undefined;
      return;
    }
    if (name === "html" || name === "markdown") {
      literalMode = name;
      return;
    }
    const opening = name === "if" ? "if"
      : name === "for" || name === "while" || name === "repeat" ? "loop" : undefined;
    if (opening) {
      if (stack.length === 0) start = index;
      stack.push(opening);
    } else {
      const closing = name === "end" && second === "if" ? "if" : name === "loop" ? "loop" : undefined;
      if (closing && stack[stack.length - 1] === closing) {
        stack.pop();
        if (stack.length === 0) blocks.push({ start, end: index });
      }
    }
  });
  if (stack.length) blocks.push({ start, end: lines.length - 1 });
  return blocks;
}
