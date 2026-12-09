export async function copyTextFromElement(element, clipboard, document) {
  if (clipboard?.writeText) {
    try {
      await clipboard.writeText(element.value);
      return true;
    } catch {
      // Some browsers expose the API but deny clipboard access.
    }
  }

  element.focus();
  element.select();
  element.setSelectionRange(0, element.value.length);
  try {
    if (document.execCommand("copy")) return true;
  } catch {
    // Keep the text selected for manual copying.
  }
  element.setSelectionRange(0, element.value.length);
  return false;
}

export async function copyTextAndOpen(element, clipboard, document, { open, url, setStatus, wait }) {
  const copying = copyTextFromElement(element, clipboard, document);
  let tab;
  try {
    tab = open();
  } catch (error) {
    console.error("Unable to open Messenger tab:", error);
  }

  try {
    if (tab && !tab.closed) {
      tab.opener = null;
      tab.document.title = "Opening Messenger";
      tab.document.body.style.cssText = "font: 18px/1.5 system-ui, sans-serif; padding: 2rem; color: #173B30";
      tab.document.body.textContent = "Preparing your order...";
    }

    const copied = await copying;
    if (!copied) {
      if (tab && !tab.closed) tab.close();
      setStatus({ error: true, message: "Could not copy automatically. Press and hold the order summary, choose Select all, then Copy. Find the store in Messenger to paste and send your order." });
      return;
    }
    if (!tab || tab.closed) {
      setStatus({ error: true, message: "Order copied, but Messenger could not open. Allow pop-ups for this site and tap Send to Messenger again." });
      return;
    }

    const message = "Order copied! Paste and send it in Messenger. Messenger will open in a few seconds.";
    setStatus({ message });
    tab.document.body.textContent = message;
    await wait(3000);
    if (tab.closed) {
      setStatus({ error: true, message: "Order copied, but the Messenger tab was closed. Tap Send to Messenger again." });
      return;
    }
    tab.location.replace(url);
    setStatus({ message: "Order copied! Messenger opened in a new tab. Paste and send your order there." });
  } catch (error) {
    if (tab && !tab.closed) tab.close();
    throw error;
  }
}
