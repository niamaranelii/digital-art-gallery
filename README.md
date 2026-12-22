# ციფრული მუზეუმი და ხელოვნების გალერეა

JavaScript-ის ინდივიდუალური პროექტი №17 — მარანელი ნია, ჯგუფი BNSEC29-1.
ინსპირაცია: [Google Arts & Culture](https://artsandculture.google.com/)

## ფუნქციონალი

- 19 ნამუშევრისა და 16 მხატვრის კატალოგი
- ძიება, ფილტრაცია ეპოქით, ავტორითა და სტილით, დალაგება
- ნამუშევრების გადიდება და სლაიდ-გალერეა
- ქვიზი: 8 შემთხვევითი კითხვა 16-დან, შედეგების შენახვა
- გამოფენაზე რეგისტრაცია ვალიდაციით, ფასის გამოთვლით და გაუქმებით

## ტექნოლოგიები

HTML, CSS, JavaScript (ES6+), jQuery 3, Magnific Popup (jQuery Plugin), Wikipedia API, JSON, localStorage

## გაშვება

პროექტი JSON ფაილებს AJAX-ით კითხულობს, ამიტომ საჭიროა ლოკალური სერვერი:
VS Code-ში დააყენეთ **Live Server**, შემდეგ `index.html` → *Open with Live Server*.
სურათების ჩასატვირთად საჭიროა ინტერნეტი.

## სტრუქტურა

```
index.html        გალერეა და მხატვრები
quiz.html         ქვიზი
register.html     რეგისტრაცია
css/style.css     დიზაინი (რესპონსიული)
js/storage.js     localStorage (Closure)
js/utils.js       დამხმარე ფუნქციები
js/models.js      კლასები და მემკვიდრეობა
js/api.js         AJAX, fetch, ბარათები, plugin
js/gallery.js     კატალოგი და ფილტრები
js/quiz.js        ქვიზი
js/register.js    რეგისტრაცია და ვალიდაცია
data/             JSON მონაცემები
lib/              jQuery და Magnific Popup
```
