function parseInline(text) {
  const parts = [];
  const pattern = /\*\*(.+?)\*\*|_(.+?)_/g;
  let position = 0;
  let match;

  while ((match = pattern.exec(text))) {
    if (match.index > position) parts.push({ type: "text", text: text.slice(position, match.index) });
    parts.push({
      type: match[1] !== undefined ? "bold" : "italic",
      children: parseInline(match[1] ?? match[2]),
    });
    position = pattern.lastIndex;
  }
  if (position < text.length) parts.push({ type: "text", text: text.slice(position) });
  return parts;
}

export function parseProductDescription(value) {
  const blocks = [];
  if (!value) return blocks;
  for (const line of value.replace(/\r\n?/g, "\n").split("\n")) {
    if (line.startsWith("- ")) {
      let list = blocks[blocks.length - 1];
      if (!list || list.type !== "list") {
        list = { type: "list", items: [] };
        blocks.push(list);
      }
      list.items.push(parseInline(line.slice(2)));
    } else {
      blocks.push({ type: "line", parts: parseInline(line) });
    }
  }
  return blocks;
}

export function formatProductDescription(value, start, end, format) {
  if (format === "bullet") {
    const lineStart = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
    const lastSelected = end > start && value[end - 1] === "\n" ? end - 1 : end;
    const nextBreak = value.indexOf("\n", lastSelected);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const selected = value.slice(lineStart, lineEnd);
    const replacement = selected.split("\n").map((line) => `- ${line}`).join("\n");
    const nextValue = value.slice(0, lineStart) + replacement + value.slice(lineEnd);
    return {
      value: nextValue,
      start: start === end ? start + 2 : lineStart,
      end: start === end ? start + 2 : lineStart + replacement.length,
    };
  }

  const marker = format === "bold" ? "**" : "_";
  const selected = value.slice(start, end) || (format === "bold" ? "bold text" : "italic text");
  const replacement = selected.split("\n").map((line) => `${marker}${line}${marker}`).join("\n");
  return {
    value: value.slice(0, start) + replacement + value.slice(end),
    start: start + marker.length,
    end: start + replacement.length - marker.length,
  };
}
