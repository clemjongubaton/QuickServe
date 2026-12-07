import { strict as assert } from "node:assert";
import { test } from "node:test";
import { formatProductDescription, parseProductDescription } from "./productDescription.js";

test("preserves line breaks and groups bullet lines", () => {
  assert.deepEqual(parseProductDescription(""), []);
  assert.deepEqual(parseProductDescription("First line\n\n- Coffee\n- Milk\nLast line"), [
    { type: "line", parts: [{ type: "text", text: "First line" }] },
    { type: "line", parts: [] },
    { type: "list", items: [[{ type: "text", text: "Coffee" }], [{ type: "text", text: "Milk" }]] },
    { type: "line", parts: [{ type: "text", text: "Last line" }] },
  ]);
});

test("parses bold and italic together without treating HTML as markup", () => {
  assert.deepEqual(parseProductDescription("**Bold _and italic_** <script>alert(1)</script>"), [
    {
      type: "line",
      parts: [
        {
          type: "bold",
          children: [
            { type: "text", text: "Bold " },
            { type: "italic", children: [{ type: "text", text: "and italic" }] },
          ],
        },
        { type: "text", text: " <script>alert(1)</script>" },
      ],
    },
  ]);
});

test("formats selected text and creates editable placeholders", () => {
  assert.deepEqual(formatProductDescription("hot coffee", 0, 3, "bold"), {
    value: "**hot** coffee", start: 2, end: 5,
  });
  assert.deepEqual(formatProductDescription("", 0, 0, "italic"), {
    value: "_italic text_", start: 1, end: 12,
  });
});

test("adds bullets to complete selected lines without modifying the next line", () => {
  const text = "Milk\nCoffee\nTea";
  assert.deepEqual(formatProductDescription(text, 1, 12, "bullet"), {
    value: "- Milk\n- Coffee\nTea", start: 0, end: 15,
  });
  assert.deepEqual(formatProductDescription("\nCoffee", 0, 0, "bullet"), {
    value: "- \nCoffee", start: 2, end: 2,
  });
});
