(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const navLinks = $$('.rail-nav a');
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of navLinks) {
            if (link.getAttribute('href') === `#${entry.target.id}`) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
  }

  $('[data-print]')?.addEventListener('click', () => window.print());

  const chat = $('[data-chat]');
  if (!chat) return;

  const lang = chat.dataset.lang === 'en' ? 'en' : 'tr';
  const maxQuestion = Number(chat.dataset.max) || 400;
  const historyLimit = 6;

  const copy = {
    statusLlm: chat.dataset.statusLlm || '',
    statusFaq: chat.dataset.statusFaq || '',
    statusUnknown: chat.dataset.statusUnknown || '',
    tooLong: chat.dataset.errorTooLong || '',
    rate: chat.dataset.errorRate || '',
    offline: chat.dataset.errorOffline || '',
    network: chat.dataset.errorNetwork || '',
    empty: chat.dataset.errorEmpty || '',
  };

  const launch = $('[data-chat-launch]', chat);
  const panel = $('[data-chat-panel]', chat);
  const closeBtn = $('[data-chat-close]', chat);
  const log = $('[data-chat-log]', chat);
  const form = $('[data-chat-form]', chat);
  const input = $('[data-chat-input]', chat);
  const sendBtn = $('[data-chat-send]', chat);
  const resetBtn = $('[data-chat-reset]', chat);
  const count = $('[data-chat-count]', chat);
  const suggestBox = $('[data-chat-suggest]', chat);
  const status = $('[data-chat-status]', chat);
  const initialGreeting = $('.msg-bot', log)?.textContent || '';

  let isOpen = false;
  let isBusy = false;
  const turns = [];

  const scrollToEnd = () => {
    log.scrollTop = log.scrollHeight;
  };

  const updateCount = () => {
    const used = input.value.length;
    count.textContent = `${used} / ${maxQuestion}`;
    count.dataset.over = used >= maxQuestion ? 'true' : 'false';
  };

  const addMessage = (role, text, typing = false) => {
    const bubble = document.createElement('div');
    bubble.className = `msg msg-${role}`;
    if (typing) bubble.classList.add('is-typing');
    bubble.textContent = text;
    log.appendChild(bubble);
    scrollToEnd();
    return bubble;
  };

  const openPanel = () => {
    if (isOpen) return;
    isOpen = true;
    panel.hidden = false;
    chat.dataset.state = 'open';
    launch.setAttribute('aria-expanded', 'true');
    window.setTimeout(() => input.focus(), 40);
  };

  const closePanel = () => {
    if (!isOpen) return;
    isOpen = false;
    panel.hidden = true;
    chat.dataset.state = 'closed';
    launch.setAttribute('aria-expanded', 'false');
    launch.focus();
  };

  launch.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) closePanel();
  });

  fetch('/healthz')
    .then((response) => response.json())
    .then((data) => {
      status.dataset.mode = data.chat;
      status.textContent = data.chat === 'llm' ? copy.statusLlm : copy.statusFaq;
    })
    .catch(() => {
      status.textContent = copy.statusUnknown;
    });

  const resizeInput = () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  };

  input.addEventListener('input', () => {
    resizeInput();
    updateCount();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  suggestBox.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-suggest]');
    if (!chip || isBusy) return;
    input.value = chip.dataset.suggest;
    form.requestSubmit();
  });

  const setBusy = (busy) => {
    isBusy = busy;
    sendBtn.disabled = busy;
    input.disabled = busy;
    resetBtn.disabled = busy;
  };

  const resetChat = () => {
    if (isBusy) return;
    turns.length = 0;
    log.textContent = '';
    addMessage('bot', initialGreeting);
    suggestBox.hidden = false;
    input.value = '';
    resizeInput();
    updateCount();
    input.focus();
  };

  resetBtn.addEventListener('click', resetChat);

  const send = async (question) => {
    addMessage('user', question);
    turns.push({ role: 'user', content: question });

    suggestBox.hidden = true;
    input.value = '';
    resizeInput();
    updateCount();
    setBusy(true);

    const bubble = addMessage('bot', '', true);
    let answer = '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question,
          history: turns.slice(0, -1).slice(-historyLimit),
          lang,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const mapped =
          response.status === 429
            ? copy.rate
            : response.status === 502
              ? copy.offline
              : data.error || copy.network;
        throw Object.assign(new Error(mapped), { userMessage: mapped });
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      bubble.classList.remove('is-typing');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        bubble.textContent = answer;
        scrollToEnd();
      }

      if (!answer.trim()) {
        bubble.textContent = copy.empty;
        bubble.classList.add('msg-error');
      } else {
        turns.push({ role: 'assistant', content: answer });
      }
    } catch (error) {
      bubble.classList.remove('is-typing');
      bubble.classList.add('msg-error');
      bubble.textContent = error?.userMessage || copy.network;
    } finally {
      setBusy(false);
      input.focus();
      scrollToEnd();
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isBusy) return;

    const question = input.value.trim();
    if (!question) return;

    updateCount();

    if (question.length > maxQuestion) {
      addMessage('bot', copy.tooLong);
      return;
    }

    send(question);
  });
})();
