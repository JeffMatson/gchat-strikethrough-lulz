// Regex to match gchat, GChat, Google Chat, G Chat, GoogleChat, G-Chat, Google-Chat (case-insensitive)
const GCHAT_PATTERN = /\b(g[\s-]?chat|google[\s-]?chat)\b/gi;

function processTextNode(textNode) {
  // Skip if already inside our strikethrough span
  if (textNode.parentNode && textNode.parentNode.classList &&
      textNode.parentNode.classList.contains('gchat-strikethrough')) {
    return;
  }

  const text = textNode.nodeValue;
  if (!text || !GCHAT_PATTERN.test(text)) {
    return;
  }

  // Reset regex lastIndex after test
  GCHAT_PATTERN.lastIndex = 0;

  const fragment = document.createDocumentFragment();
  let lastIndex = 0;
  let match;

  while ((match = GCHAT_PATTERN.exec(text)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }

    // Add the matched text wrapped in a strikethrough span
    const span = document.createElement('span');
    span.className = 'gchat-strikethrough';
    span.textContent = match[0];
    fragment.appendChild(span);

    lastIndex = GCHAT_PATTERN.lastIndex;
  }

  // Add any remaining text after the last match
  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  // Replace the text node with the fragment
  if (textNode.parentNode) {
    textNode.parentNode.replaceChild(fragment, textNode);
  }
}

function walkAndProcess(node) {
  if (!node) return;

  // Skip certain elements
  if (node.nodeType === Node.ELEMENT_NODE) {
    const tagName = node.tagName.toLowerCase();
    if (tagName === 'script' || tagName === 'style' || tagName === 'textarea' || tagName === 'input') {
      return;
    }
    // Skip our own strikethrough spans
    if (node.classList.contains('gchat-strikethrough')) {
      return;
    }
  }

  if (node.nodeType === Node.TEXT_NODE) {
    processTextNode(node);
    return;
  }

  // Process child nodes (create array copy since we modify DOM)
  const children = Array.from(node.childNodes);
  for (const child of children) {
    walkAndProcess(child);
  }
}

function handleMutations(mutations) {
  for (const mutation of mutations) {
    // Handle added nodes
    for (const node of mutation.addedNodes) {
      walkAndProcess(node);
    }
    // Handle text content changes
    if (mutation.type === 'characterData') {
      processTextNode(mutation.target);
    }
  }
}

function init() {
  walkAndProcess(document.body);

  const observer = new MutationObserver(handleMutations);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
