# Love letter

An interactive love letter: a sealed envelope opens to reveal your letter, photos, and a song.

## Edit it
Everything personal lives in **`js/config.js`**: the text, the photo list, and the song path.

- **Letter:** change `greeting`, `paragraphs`, `closing`.
- **Photos:** drop images into `assets/photos/`, then list them in `introPhotos` (float around the envelope on the first screen, up to 8) and `letterPhotos` (drift slowly behind the letter, 4 to 8 looks best). The six `.svg` files are placeholders; delete them and use your own `.jpg` / `.png`. Photos are shown as small square polaroids, so centered subjects crop best.
- **Song:** put an `.mp3` in `assets/music/` and set `song` (default `assets/music/song.mp3`). If the file is missing, a built-in music-box tune plays instead.

Tip: resize photos to about 1200 px wide first so the page loads fast. File names are case-sensitive on GitHub Pages.

## Preview on your computer
Open `index.html` in a browser. Click the heart seal.

## Put it on GitHub Pages
1. Create a new repository on GitHub (for example `love-letter`).
2. Upload all of these files, keeping the folders (`index.html` must be at the top level).
3. Go to **Settings → Pages**, set **Source** to *Deploy from a branch*, choose **main** and **/ (root)**, then Save.
4. After a minute your page is live at `https://YOUR-USERNAME.github.io/love-letter/`.

Or with git:
```
git init
git add .
git commit -m "Love letter"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/love-letter.git
git push -u origin main
```
