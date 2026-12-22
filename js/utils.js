// საერთო დამხმარე ფუნქციები, რომლებიც ყველა გვერდს სჭირდება.

// შეტყობინების ჩვენება გვერდის თავში
const showStatus = (message) => {
  $('#status').text(message).prop('hidden', false).hide().fadeIn(300);
};

const hideStatus = () => {
  $('#status').prop('hidden', true);
};

// Closure: timer ცვლადი "ახსოვს" დაბრუნებულ ფუნქციას.
// ძიება სრულდება მხოლოდ მაშინ, როცა მომხმარებელი აკრეფას შეაჩერებს.
const debounce = (callback, delay) => {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(callback, delay);
  };
};

// მასივის შემთხვევითად არევა (Fisher-Yates)
const shuffle = (array) => {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

// ფორმის ველის შეცდომის ჩვენება. აბრუნებს true-ს, თუ შეცდომა არ არის.
const setError = (field, message) => {
  $(`#${field}Error`).text(message);
  $(`#${field}`).toggleClass('invalid', message !== '');
  return message === '';
};

// მობილური მენიუ
$(() => {
  $('#menuBtn').on('click', () => $('#menu').slideToggle(200));
});
