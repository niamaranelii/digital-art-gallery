// localStorage-თან მუშაობა.
// createStore არის Closure: დაბრუნებული get და set ფუნქციებს "ახსოვთ" key და defaultValue.
const createStore = (key, defaultValue) => {
  const get = () => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : structuredClone(defaultValue);
    } catch (error) {
      console.error('წაკითხვის შეცდომა:', error);
      return structuredClone(defaultValue);
    }
  };

  const set = (value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('შენახვის შეცდომა:', error);
    }
  };

  return { get, set };
};

const quizStore = createStore('museum_quiz', []);
const registrationStore = createStore('museum_registrations', []);
const imageStore = createStore('museum_images', {});
