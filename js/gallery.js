// მთავარი გვერდი: კატალოგი, ძიება, ფილტრაცია, მხატვრები
$(async () => {
  let artworks = [];

  // select-ში უნიკალური მნიშვნელობების ჩამატება
  const fillSelect = (selector, values) => {
    [...new Set(values)].forEach((value) => {
      $(selector).append($('<option>').val(value).text(value));
    });
  };

  const getFiltered = () => {
    const search = $('#search').val().trim().toLowerCase();
    const era = $('#era').val();
    const artistId = Number($('#artist').val());
    const style = $('#style').val();
    const sort = $('#sort').val();

    const result = artworks.filter((art) =>
      art.title.toLowerCase().includes(search) &&
      (!era || art.era === era) &&
      (!artistId || art.artistId === artistId) &&
      (!style || art.style === style)
    );

    return result.sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title, 'ka');
      return sort === 'new' ? b.year - a.year : a.year - b.year;
    });
  };

  const render = () => {
    const list = getFiltered();
    const cards = list.map(createCard);

    $('#gallery').hide().html(cards.join('')).fadeIn(300);
    $('#count').text(list.length ? `ნაპოვნია: ${list.length}` : 'ასეთი ნამუშევარი ვერ მოიძებნა.');
  };

  const renderArtists = (artists) => {
    const cards = artists.map(({ id, name, country, years, bio }) => {
      const total = artworks.filter((art) => art.artistId === id).length;
      return `
        <article class="card card-body">
          <h3>${name}</h3>
          <p class="tags">${country} · ${years}</p>
          <p>${bio}</p>
          <button type="button" class="show-works" data-id="${id}">ნამუშევრები (${total})</button>
        </article>`;
    });
    $('#artists').html(cards.join(''));
  };

  // Events
  $('#search').on('input', debounce(render, 250));
  $('#era, #artist, #style, #sort').on('change', render);
  $('#filters').on('submit', (event) => event.preventDefault());
  // reset-ის დროს ველები ჯერ უნდა გასუფთავდეს, ამიტომ setTimeout
  $('#filters').on('reset', () => setTimeout(render));

  $('#toggleArtists').on('click', () => $('#artists').slideToggle(400));

  $('#artists').on('click', '.show-works', function () {
    $('#filters')[0].reset();
    $('#artist').val($(this).data('id'));
    render();
    $('html, body').animate({ scrollTop: 0 }, 500);
  });

  // მონაცემების ჩატვირთვა
  showStatus('იტვირთება...');
  try {
    const collection = await loadCollection();
    artworks = collection.artworks;

    fillSelect('#era', artworks.map((art) => art.era));
    fillSelect('#style', artworks.map((art) => art.style));
    collection.artists.forEach(({ id, name }) => {
      $('#artist').append($('<option>').val(id).text(name));
    });

    // თუ სურათების შეცდომა არ არის ნაჩვენები, ვმალავთ "იტვირთება"-ს
    if ($('#status').text() === 'იტვირთება...') hideStatus();
    render();
    renderArtists(collection.artists);
    initPopup('#gallery');
  } catch (error) {
    console.error(error);
    showStatus('მონაცემები ვერ ჩაიტვირთა. გახსენით პროექტი Live Server-ით.');
  }
});
