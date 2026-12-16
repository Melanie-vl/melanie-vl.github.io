# Portfolio – Melanie van Leeuwen

Tweetalige portfoliowebsite: Engels (Brits) in de hoofdmap, Nederlands in de map `nl/`. Elke taal heeft een startpagina en vier categoriepagina's. Rechtsboven wissel je met NL | EN naar dezelfde pagina in de andere taal. Gewone HTML en CSS, er is geen build-stap nodig.

| Bestand | Inhoud |
|---|---|
| `index.html` | Startpagina: intro, kerncijfers, tegels naar de categorieën, kort over mij, contact |
| `about.html` | Over mij: verhaal, hard en soft skills, aanbeveling van Jurre |
| `festivals.html` | Muziek & festivals: Parksessies 2026, Parksessies 2025, Sound of Alkmaar |
| `impact.html` | Impact & buurt: Kledingruilbeurzen, Appelboomdroom, Bingo & Bubbels, DJYOURSTRESSAWAY |
| `games.html` | Educatie & games: Kunsttraject, Twist the Theory, Wannadobetter |
| `business.html` | Zakelijk & politiek: Volt Nederland, Volt Europa, Healthy Worklife |
| `culture.html`, `place-boost.html` | Doorverwijzing naar de nieuwe pagina's (voor oude links) |
| `styles.css` | Vormgeving en kleuren |
| `main.js` | Fotoviewer en het diepte-effect bij scrollen |

Pas een tekst altijd in **beide** talen aan: het Engelse bestand in de hoofdmap en hetzelfde bestand in `nl/`.

## Foto toevoegen aan een project
Zet de foto in `images/` en voeg binnen de `<div class="stage ...">` van dat project een regel toe:

    <button class="more"><img src="images/bestandsnaam.jpg" alt="Korte beschrijving" loading="lazy"></button>

De eerste drie foto's (`p1`, `p2`, `p3`) vormen de collage, de rest (`more`) zie je via "View all photos".

## Online zetten
GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `(root)`.
