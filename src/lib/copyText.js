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

export async function copyTextAndOpen(element, clipboard, document, open) {
  const copied = await copyTextFromElement(element, clipboard, document);
  if (copied) open();
  return copied;
}
