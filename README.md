# Údaje hostů

Jednoduchá appka pro malé ubytování. Zkušební verze.

- Majitel založí pobyt a pošle hostovi odkaz.
- Host vyplní údaje v češtině, němčině, angličtině nebo polštině. Doklad může vyfotit, čte se přímo v telefonu.
- Host pošle majiteli zprávu s odkazem, ve kterém jsou údaje zašifrované. Otevře je jen prohlížeč majitele.
- Majitel stáhne tabulku do Excelu a soubor UNL pro UbyPort.

Appka nemá server ani databázi a nic nenačítá z cizích stránek. Pobyty jsou jen v prohlížeči majitele, zálohu si stahuje sám.

## Soubory

`index.html` a `majitel.js` jsou stránka majitele, `host.html` a `host.js` stránka hosta. `cteni.js` čte doklady, `spolecne.js` obsahuje texty a šifrování. Fotky v `img` jsou cvičné a osoba na nich je vymyšlená.

## Použité knihovny

tesseract.js, tesseract.js-core a data ces a deu (Apache-2.0, worker upraven), mrz.traineddata od DoubangoTelecom (BSD-3, `lib/mrz-license.txt`, převedeno na celá čísla), fflate (MIT), písma Figtree a Zilla Slab (OFL).
