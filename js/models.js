// OOP: კლასები და მემკვიდრეობა

// მშობელი კლასი
class Artwork {
  constructor({ id, title, year, era, style, museum, artistId }, artist, image) {
    this.id = id;
    this.title = title;
    this.year = year;
    this.era = era;
    this.style = style;
    this.museum = museum;
    this.artistId = artistId;
    this.artistName = artist ? artist.name : 'უცნობი ავტორი';
    this.image = image || 'img/placeholder.svg';
  }

  getType() {
    return 'ნამუშევარი';
  }

  getInfo() {
    return `${this.title} — ${this.artistName}, ${this.year}`;
  }
}

// შვილობილი კლასი: ფერწერული ნამუშევარი
class Painting extends Artwork {
  getType() {
    return 'ფერწერა';
  }
}

// შვილობილი კლასი: გრავიურა
class Print extends Artwork {
  getType() {
    return 'გრავიურა';
  }

  // მშობლის მეთოდის გადაფარვა (override)
  getInfo() {
    return `${super.getInfo()} (გრავიურა)`;
  }
}
