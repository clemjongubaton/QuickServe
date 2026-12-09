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

function createTab(events) {
  return {
    closed: false,
    document: { title: "", body: { style: {}, textContent: "" } },
    location: { replace: (url) => events.push(`navigate ${url}`) },
    close() { this.closed = true; events.push("closed"); },
  };
}

test("opens a reserved tab after showing the copied message and waiting", async () => {
  const events = [];
  const statuses = [];
  const tab = createTab(events);
  let finishWait;
  const pending = copyTextAndOpen(
    createElement("Order"),
    { writeText: async (text) => { events.push(`copied ${text}`); } },
    {},
    {
      open: () => { events.push("reserved"); return tab; },
      url: "https://m.me/store",
      setStatus: (status) => statuses.push(status),
      wait: (ms) => { events.push(`wait ${ms}`); return new Promise((resolve) => { finishWait = resolve; }); },
    },
  );
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(events, ["copied Order", "reserved", "wait 3000"]);
  assert.match(statuses[0].message, /Order copied!.*Paste.*will open/);
  assert.equal(tab.document.body.textContent, statuses[0].message);
  assert.equal(tab.opener, null);
  finishWait();
  await pending;
  assert.equal(events.at(-1), "navigate https://m.me/store");
  assert.match(statuses.at(-1).message, /opened in a new tab/);
});

test("closes the reserved tab and gives manual copy instructions if copying fails", async () => {
  const events = [];
  const tab = createTab(events);
  const statuses = [];
  await copyTextAndOpen(
    createElement("Order"),
    undefined,
    { execCommand: () => false },
    { open: () => tab, url: "https://m.me/store", setStatus: (status) => statuses.push(status), wait: () => { throw new Error("unexpected wait"); } },
  );
  assert.deepEqual(events, ["closed"]);
  assert.match(statuses[0].message, /Could not copy automatically/);
});

test("reports blocked or closed tabs without claiming Messenger opened", async () => {
  for (const tab of [null, { closed: true }]) {
    const statuses = [];
    await copyTextAndOpen(
      createElement("Order"),
      { writeText: async () => {} },
      {},
      { open: () => tab, url: "https://m.me/store", setStatus: (status) => statuses.push(status), wait: () => { throw new Error("unexpected wait"); } },
    );
    assert.match(statuses[0].message, /Order copied, but Messenger could not open/);
    assert.equal(statuses[0].error, true);
  }
});

test("reports when the reserved tab is closed during the delay", async () => {
  const events = [];
  const tab = createTab(events);
  const statuses = [];
  await copyTextAndOpen(
    createElement("Order"),
    { writeText: async () => {} },
    {},
    { open: () => tab, url: "https://m.me/store", setStatus: (status) => statuses.push(status), wait: async () => { tab.closed = true; } },
  );
  assert.deepEqual(events, []);
  assert.match(statuses.at(-1).message, /tab was closed/);
});
