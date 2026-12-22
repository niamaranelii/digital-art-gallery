// გამოფენაზე რეგისტრაცია და ფორმის ვალიდაცია
$(async () => {
  let events = [];

  const getEvent = () => events.find((item) => item.id === Number($('#event').val()));

  // დღევანდელი თარიღი ფორმატით YYYY-MM-DD (ადგილობრივი დროით)
  const getToday = () => new Date().toLocaleDateString('en-CA');

  // თითო ველის შემოწმების წესი: აბრუნებს შეცდომის ტექსტს ან ცარიელ სტრიქონს
  const rules = {
    event: () => (getEvent() ? '' : 'აირჩიეთ გამოფენა'),
    name: () => (/^\S{2,}(\s+\S{2,})+$/.test($('#name').val().trim()) ? '' : 'შეიყვანეთ სახელი და გვარი'),
    email: () => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('#email').val().trim()) ? '' : 'ელფოსტა არასწორია'),
    phone: () => (/^5\d{8}$/.test($('#phone').val().trim()) ? '' : 'ნომერი: 9 ციფრი, იწყება 5-ით'),
    date: () => {
      const date = $('#date').val();
      const selected = getEvent();
      if (!date) return 'აირჩიეთ თარიღი';
      if (date < getToday()) return 'წარსული თარიღი არ შეიძლება';
      if (selected && (date < selected.date || date > selected.endDate)) {
        return `გამოფენა მიმდინარეობს: ${selected.date} – ${selected.endDate}`;
      }
      return '';
    },
    tickets: () => {
      const count = Number($('#tickets').val());
      return Number.isInteger(count) && count >= 1 && count <= 10 ? '' : 'რაოდენობა 1-დან 10-მდე';
    },
    agree: () => ($('#agree').is(':checked') ? '' : 'საჭიროა თანხმობა')
  };

  const validateField = (field) => setError(field, rules[field]());

  // ფასი: 5 და მეტ ბილეთზე 10% ფასდაკლება
  const getTotal = () => {
    const selected = getEvent();
    const count = Number($('#tickets').val());
    if (!selected || count < 1) return 0;
    const discount = count >= 5 ? 0.9 : 1;
    return Math.round(selected.price * count * discount * 100) / 100;
  };

  const updateTotal = () => $('#total').text(`სულ გადასახდელი: ${getTotal()} ₾ (5+ ბილეთზე -10%)`);

  const renderRegistrations = () => {
    const list = registrationStore.get();
    $('#registrations').empty();
    if (!list.length) {
      $('#registrations').append('<li>რეგისტრაცია ჯერ არ გაქვთ.</li>');
      return;
    }
    list.forEach(({ id, title, name, date, tickets, total }) => {
      const info = $('<span>').text(`${title} — ${name}, ${date}, ${tickets} ბილეთი, ${total} ₾`);
      const button = $('<button type="button" class="cancel secondary">გაუქმება</button>').attr('data-id', id);
      $('#registrations').append($('<li>').append(info, button));
    });
  };

  // სერვერის იმიტაცია Promise-ით (Backend არ გვაქვს)
  const sendRegistration = (data) => new Promise((resolve, reject) => {
    setTimeout(() => {
      const list = registrationStore.get();
      const exists = list.some((item) => item.email === data.email && item.eventId === data.eventId && item.date === data.date);
      if (exists) {
        reject(new Error('ამ ელფოსტით ამ დღეს უკვე დარეგისტრირებული ხართ'));
        return;
      }
      registrationStore.set([...list, data]);
      resolve(data);
    }, 800);
  });

  $('#registerForm').on('submit', async (event) => {
    event.preventDefault();
    $('#success').prop('hidden', true);
    // map ამოწმებს ყველა ველს, რომ ყველა შეცდომა ერთად გამოჩნდეს
    const isValid = Object.keys(rules).map(validateField).every(Boolean);
    if (!isValid) return;

    const selected = getEvent();
    const data = {
      id: Date.now(),
      eventId: selected.id,
      title: selected.title,
      name: $('#name').val().trim(),
      email: $('#email').val().trim().toLowerCase(),
      phone: $('#phone').val().trim(),
      date: $('#date').val(),
      tickets: Number($('#tickets').val()),
      total: getTotal()
    };

    $('#submitBtn').prop('disabled', true).text('იგზავნება...');
    try {
      await sendRegistration(data);
      $('#success').text('რეგისტრაცია წარმატებით დასრულდა ✓').prop('hidden', false).hide().slideDown();
      $('#registerForm')[0].reset();
      updateTotal();
      renderRegistrations();
      hideStatus();
    } catch (error) {
      showStatus(error.message);
      $('html, body').animate({ scrollTop: 0 }, 400);
    } finally {
      $('#submitBtn').prop('disabled', false).text('რეგისტრაცია');
    }
  });

  // აკრეფისას ველი თავიდან მოწმდება, თუ მასზე შეცდომა ჩანს
  $('#name, #email, #phone, #tickets').on('input', function () {
    if ($(this).hasClass('invalid')) validateField(this.id);
  });
  $('#date, #agree').on('change', function () {
    validateField(this.id);
  });
  $('#tickets').on('input', updateTotal);
  $('#event').on('change', () => {
    validateField('event');
    updateTotal();
  });

  $('#events').on('click', '.choose', function () {
    $('#event').val($(this).data('id')).trigger('change');
    $('html, body').animate({ scrollTop: $('#registerForm').offset().top - 20 }, 500);
  });

  $('#registrations').on('click', '.cancel', function () {
    const id = Number($(this).data('id'));
    $(this).closest('li').slideUp(300, () => {
      registrationStore.set(registrationStore.get().filter((item) => item.id !== id));
      renderRegistrations();
    });
  });

  $('#date').attr('min', getToday());
  updateTotal();
  renderRegistrations();

  try {
    events = await loadJson('events.json');
    events.forEach(({ id, title }) => $('#event').append($('<option>').val(id).text(title)));
    const cards = events.map(({ id, title, date, endDate, price, hall }) => `
      <article class="card card-body">
        <h3>${title}</h3>
        <p class="tags">${date} – ${endDate}</p>
        <p>${hall} · ${price} ₾</p>
        <button type="button" class="choose" data-id="${id}">არჩევა</button>
      </article>`);
    $('#events').html(cards.join(''));
    $('#submitBtn').prop('disabled', false);
  } catch (error) {
    console.error(error);
    showStatus('გამოფენები ვერ ჩაიტვირთა. გახსენით პროექტი Live Server-ით.');
  }
});
