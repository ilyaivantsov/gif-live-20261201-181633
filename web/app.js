import { createSearch } from './search.js';

const input = document.querySelector('#phrase');
const status = document.querySelector('#status');
const picture = document.querySelector('#gif');
const source = document.querySelector('#source');
const mic = document.querySelector('#mic');

async function fetchGif(query) {
  const response = await fetch('/api/gifs?' + new URLSearchParams({ q: query }));
  if (!response.ok) throw new Error('Поиск недоступен');
  return (await response.json()).gif;
}

function render(state) {
  if (state.kind === 'loading') {
    status.textContent = 'Ищем…';
    return;
  }
  source.hidden = true;
  picture.hidden = state.kind !== 'found';
  if (state.kind === 'found') {
    const { url, title, source: link } = state.gif;
    picture.alt = title;
    picture.src = url;
    if (link) {
      source.href = link;
      source.hidden = false;
    }
    status.textContent = '';
  } else {
    status.textContent = state.kind === 'empty'
      ? 'Ничего не нашлось. Попробуйте другую фразу.'
      : 'Поиск недоступен. Попробуйте еще раз.';
  }
}

const search = createSearch(fetchGif, render);
document.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const phrase = input.value.trim();
  if (phrase) void search(phrase);
};

const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
if (Recognition) {
  const speech = new Recognition();
  speech.lang = 'ru-RU';
  speech.continuous = true;
  speech.interimResults = true;
  mic.hidden = false;
  let listening = false;
  function start() {
    try {
      speech.start();
      listening = true;
      mic.textContent = 'Стоп';
      status.textContent = 'Слушаем…';
    } catch {
      listening = false;
      mic.textContent = 'Микрофон';
      status.textContent = 'Микрофон недоступен. Введите фразу.';
    }
  }
  mic.onclick = () => {
    if (listening) {
      listening = false;
      speech.stop();
      status.textContent = '';
    } else {
      start();
    }
  };
  speech.onresult = event => {
    const changed = Array.from(event.results).slice(event.resultIndex);
    input.value = changed.map(result => result[0].transcript.trim()).join(' ');
    const phrase = changed.filter(result => result.isFinal)
      .map(result => result[0].transcript.trim()).join(' ');
    if (phrase) void search(phrase);
  };
  speech.onerror = event => {
    if (event.error === 'no-speech') return;
    listening = false;
    status.textContent = 'Диктовка недоступна. Введите фразу.';
  };
  speech.onend = () => {
    if (listening) start();
    else mic.textContent = 'Микрофон';
  };
}