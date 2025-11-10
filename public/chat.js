// public/chat.js

// Subscribe to server-sent events
new window.EventSource('/sse').onmessage = function (event) {
  window.messages.innerHTML += `<p>${event.data}</p>`;
  window.messages.scrollTop = window.messages.scrollHeight;
};

// Send message via GET /chat?message=...
window.form.addEventListener('submit', function (event) {
  event.preventDefault();
  const msg = window.input.value.trim();
  if (!msg) return;
  window.fetch(`/chat?message=${encodeURIComponent(msg)}`);
  window.input.value = '';
  window.input.focus();
});
