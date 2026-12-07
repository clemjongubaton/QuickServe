function normalizeRanges(ranges) {
  const sorted = ranges.filter((range) => range.start < range.end)
    .sort((a, b) => a.style.localeCompare(b.style) || a.start - b.start);
  const result = [];
  for (const range of sorted) {
    const previous = result[result.length - 1];
    if (previous && previous.style === range.style && range.start <= previous.end) {
      previous.end = Math.max(previous.end, range.end);
    } else {
      result.push({ ...range });
    }
  }
  return result;
}

function getRanges(name, styles) {
  return styles === null ? [{ start: 0, end: name.length, style: "bold" }] : styles;
}

export function isStoreNameStyled(name, styles, start, end, style) {
  if (start >= end) return false;
  const ranges = normalizeRanges(getRanges(name, styles).filter((range) => range.style === style));
  return ranges.some((range) => range.start <= start && range.end >= end);
}

export function toggleStoreNameStyle(name, styles, start, end, style) {
  const ranges = getRanges(name, styles);
  if (start >= end) return styles;
  if (!isStoreNameStyled(name, styles, start, end, style)) {
    return normalizeRanges([...ranges, { start, end, style }]);
  }
  return normalizeRanges(ranges.flatMap((range) => {
    if (range.style !== style || range.end <= start || range.start >= end) return [range];
    return [
      { ...range, end: Math.min(range.end, start) },
      { ...range, start: Math.max(range.start, end) },
    ];
  }));
}

export function rebaseStoreNameStyles(oldName, newName, styles) {
  if (styles === null || oldName === newName) return styles;
  let start = 0;
  while (start < oldName.length && start < newName.length && oldName[start] === newName[start]) start++;
  let oldEnd = oldName.length;
  let newEnd = newName.length;
  while (oldEnd > start && newEnd > start && oldName[oldEnd - 1] === newName[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }
  const shift = newEnd - oldEnd;
  return normalizeRanges(styles.flatMap((range) => {
    if (range.end <= start) return [range];
    if (range.start >= oldEnd) return [{ ...range, start: range.start + shift, end: range.end + shift }];
    if (range.start < start && range.end > oldEnd) return [{ ...range, end: range.end + shift }];
    if (range.start < start) return [{ ...range, end: start }];
    if (range.end > oldEnd) return [{ ...range, start: newEnd, end: range.end + shift }];
    return [];
  }));
}

export function trimStoreNameStyles(name, styles) {
  if (styles === null) return null;
  const offset = name.length - name.trimStart().length;
  const length = name.trim().length;
  return normalizeRanges(styles.map((range) => ({
    ...range,
    start: Math.max(0, range.start - offset),
    end: Math.min(length, range.end - offset),
  })));
}

export function getStoreNameSegments(name, styles) {
  const ranges = getRanges(name, styles);
  const boundaries = [...new Set([0, name.length, ...ranges.flatMap(({ start, end }) => [
    Math.max(0, Math.min(name.length, start)),
    Math.max(0, Math.min(name.length, end)),
  ])])].sort((a, b) => a - b);
  return boundaries.slice(0, -1).map((start, index) => {
    const end = boundaries[index + 1];
    return {
      text: name.slice(start, end),
      bold: ranges.some((range) => range.style === "bold" && range.start <= start && range.end >= end),
      italic: ranges.some((range) => range.style === "italic" && range.start <= start && range.end >= end),
    };
  });
}
