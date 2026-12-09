import { strict as assert } from "node:assert";
import { test } from "node:test";
import { copyTextAndOpen, copyTextFromElement } from "./copyText.js";

function createElement(value) {
  return {
    value,
    calls: [],
    focus() { this.calls.push("focus"); },
    select() { this.calls.push("select"); },
    setSelectionRange(start, end) { this.calls.push([start, end]); },
  };
}

test("copies the complete summary through the Clipboard API", async () => {
  const element = createElement("Order\n₱100");
  let copied;
  assert.equal(await copyTextFromElement(element, { writeText: async (text) => { copied = text; } }, {}), true);
  assert.equal(copied, element.value);
  assert.deepEqual(element.calls, []);
});

test("copies the selected summary when the Clipboard API is unavailable or denied", async () => {
  for (const clipboard of [undefined, { writeText: async () => { throw new Error("Denied"); } }]) {
    const element = createElement("Order\n₱100");
    const document = { execCommand: (command) => command === "copy" };
    assert.equal(await copyTextFromElement(element, clipboard, document), true);
    assert.deepEqual(element.calls, ["focus", "select", [0, element.value.length]]);
  }
});

test("leaves the entire summary selected when automatic copying fails", async () => {
  const element = createElement("Order\n₱100");
  assert.equal(await copyTextFromElement(element, undefined, { execCommand: () => false }), false);
  assert.deepEqual(element.calls, ["focus", "select", [0, element.value.length], [0, element.value.length]]);
});

test("opens Messenger only after the order is copied", async () => {
  const events = [];
  const copied = await copyTextAndOpen(
    createElement("Order"),
    { writeText: async (text) => { events.push(`copied ${text}`); } },
    {},
    () => events.push("opened"),
  );
  assert.equal(copied, true);
  assert.deepEqual(events, ["copied Order", "opened"]);
});

test("does not open Messenger if copying fails", async () => {
  let opened = false;
  const copied = await copyTextAndOpen(
    createElement("Order"),
    undefined,
    { execCommand: () => false },
    () => { opened = true; },
  );
  assert.equal(copied, false);
  assert.equal(opened, false);
});
