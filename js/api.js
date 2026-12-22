// ასინქრონული მოთხოვნები: JSON ფაილები (AJAX) და საჯარო API (fetch)

const WIKI_API = 'https://en.wikipedia.org/w/api.php';

// jQuery AJAX-ით JSON ფაილის წამოღება
const loadJson = (file) => $.ajax({ url: `data/${file}`, dataType: 'json' });

// სურათების მისამართების წამოღება Wikipedia-ს API-დან
const loadImages = async (titles) => {
  const images = imageStore.get();
  // თუ ყველა მისამართი უკვე შენახულია, თავიდან აღარ ვითხოვთ
  if (titles.every((title) => images[title])) return images;

  try {
    const params = new URLSearchParams({
      action: 'query', format: 'json', origin: '*', redirects: 1,
      prop: 'pageimages', piprop: 'thumbnail', pithumbsize: 1280, pilimit: 50,
      titles: titles.join('|')
    });
    const response = await fetch(`${WIKI_API}?${params}`, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const { query } = await response.json();
    const pages = Object.values(query.pages);
    // API-მ შეიძლება სტატიის სახელი შეცვალოს (გადამისამართება)
    const renames = [...(query.normalized || []), ...(query.redirects || [])];

    titles.forEach((title) => {
      const name = renames.reduce((current, item) => (item.from === current ? item.to : current), title);
      const page = pages.find((item) => item.title === name);
      if (page && page.thumbnail) images[title] = page.thumbnail.source;
    });
    imageStore.set(images);
  } catch (error) {
    console.error('სურათების ჩატვირთვა ვერ მოხერხდა:', error);
    showStatus('სურათები ვერ ჩაიტვირთა. შეამოწმეთ ინტერნეტი და განაახლეთ გვერდი.');
  }
  return images;
};

// ნამუშევრებისა და მხატვრების წამოღება და ობიექტებად გადაქცევა
const loadCollection = async () => {
  // Promise.all ორივე ფაილს ერთდროულად ტვირთავს
  const [works, artists] = await Promise.all([loadJson('artworks.json'), loadJson('artists.json')]);
  const images = await loadImages(works.map((work) => work.wiki));

  const artworks = works.map((work) => {
    const artist = artists.find((item) => item.id === work.artistId);
    const ArtClass = work.type === 'print' ? Print : Painting;
    return new ArtClass(work, artist, images[work.wiki]);
  });

  return { artworks, artists };
};

// ერთი ნამუშევრის ბარათი
const createCard = (art) => `
  <article class="card" data-id="${art.id}">
    <a class="zoom" href="${art.image}" data-title="${art.getInfo()}">
      <img src="${art.image}" alt="${art.title}" loading="lazy">
    </a>
    <div class="card-body">
      <h3>${art.title}</h3>
      <p>${art.artistName}, ${art.year}</p>
      <p class="tags">${art.era} · ${art.style} · ${art.getType()}</p>
      <p class="tags">${art.museum}</p>
    </div>
  </article>`;

// jQuery Plugin: Magnific Popup (გადიდება და სლაიდ-გალერეა)
const initPopup = (selector) => {
  $(selector).magnificPopup({
    delegate: 'a.zoom',
    type: 'image',
    closeOnContentClick: false,
    gallery: { enabled: true, navigateByImgClick: false, tCounter: '%curr% / %total%' },
    image: { titleSrc: (item) => item.el.attr('data-title') }
  });
};

// გახსნილ სურათზე დაჭერა ადიდებს / აპატარავებს
$(document).on('click', '.mfp-img', function () {
  $(this).toggleClass('zoomed');
});
