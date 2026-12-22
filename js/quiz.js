// ხელოვნების ქვიზი
$(async () => {
  const QUESTION_COUNT = 8;
  let allQuestions = [];
  let questions = [];
  let answers = [];
  let current = 0;

  const showQuestion = () => {
    const { question, options } = questions[current];
    $('#progress').text(`კითხვა ${current + 1} / ${questions.length}`);
    $('#question').text(question);
    const html = shuffle(options).map((option) =>
      `<label class="check"><input type="radio" name="answer" value="${option}"> ${option}</label>`);
    $('#options').html(html.join('')).hide().fadeIn(400);
    $('#nextBtn').prop('disabled', true).text(current === questions.length - 1 ? 'დასრულება' : 'შემდეგი');
  };

  const startQuiz = () => {
    questions = shuffle(allQuestions).slice(0, QUESTION_COUNT);
    answers = [];
    current = 0;
    $('#start, #result').prop('hidden', true);
    $('#quizForm').prop('hidden', false);
    showQuestion();
  };

  const renderHistory = () => {
    const history = quizStore.get();
    const best = history.reduce((max, item) => Math.max(max, item.percent), 0);
    $('#best').text(history.length ? `საუკეთესო შედეგი: ${best}%` : 'შედეგები ჯერ არ არის.');
    const items = history.map(({ date, score, total, percent }) =>
      `<li>${date} — ${score}/${total} (${percent}%)</li>`);
    $('#history').html(items.join(''));
  };

  const finishQuiz = () => {
    // სწორი პასუხების დათვლა reduce-ით
    const score = questions.reduce((sum, item, index) => sum + (answers[index] === item.answer ? 1 : 0), 0);
    const percent = Math.round((score / questions.length) * 100);

    let level = 'დამწყები';
    if (percent >= 80) level = 'ხელოვნების ექსპერტი';
    else if (percent >= 50) level = 'ხელოვნების მოყვარული';

    // შეცდომების სია
    const mistakes = questions
      .filter((item, index) => answers[index] !== item.answer)
      .map(({ question, answer }) => `<li>${question} <b>${answer}</b></li>`);

    $('#result')
      .html(`<h2>${score} / ${questions.length} (${percent}%)</h2>
        <p>დონე: ${level}</p>
        ${mistakes.length ? `<p>სწორი პასუხები, სადაც შეცდით:</p><ul>${mistakes.join('')}</ul>` : '<p>ყველა პასუხი სწორია!</p>'}
        <button type="button" id="againBtn">თავიდან დაწყება</button>`)
      .prop('hidden', false).hide().slideDown(500);
    $('#quizForm').prop('hidden', true);

    // შედეგის შენახვა (ბოლო 10)
    const date = new Date().toLocaleString('ka-GE');
    const history = [{ date, score, total: questions.length, percent }, ...quizStore.get()];
    quizStore.set(history.slice(0, 10));
    renderHistory();
  };

  $('#startBtn').on('click', startQuiz);
  $('#result').on('click', '#againBtn', startQuiz);
  $('#options').on('change', 'input', () => $('#nextBtn').prop('disabled', false));

  $('#quizForm').on('submit', (event) => {
    event.preventDefault();
    const answer = $('input[name="answer"]:checked').val();
    if (!answer) return;
    answers.push(answer);
    current++;
    if (current < questions.length) showQuestion();
    else finishQuiz();
  });

  $('#clearHistory').on('click', () => {
    quizStore.set([]);
    renderHistory();
  });

  renderHistory();

  try {
    allQuestions = await loadJson('questions.json');
    $('#startBtn').prop('disabled', false);
  } catch (error) {
    console.error(error);
    showStatus('კითხვები ვერ ჩაიტვირთა. გახსენით პროექტი Live Server-ით.');
  }
});
