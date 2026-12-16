# Keirrox — Motion Design Portfolio

A minimal, motion-first portfolio website built with plain HTML, CSS, and vanilla JavaScript. No frameworks, no build tools, and ready for GitHub Pages.

## Folder Structure

```text
keirrox-portfolio/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── thumbnails/
    │   ├── project-01.jpg
    │   ├── project-02.jpg
    │   ├── project-03.jpg
    │   ├── project-04.jpg
    │   └── project-05.jpg
    └── videos/
        ├── project-01.mp4
        ├── project-02.mp4
        ├── project-03.mp4
        ├── project-04.mp4
        └── project-05.mp4
```

---

## Asset Naming & Replacement Guide

You do **not** need to edit JavaScript to add or replace your videos and thumbnails. Everything is connected through simple, consistent filenames.

### 1. Where to put your MP4 videos
Place all project videos inside:
```text
assets/videos/
```

### 2. Where to put your thumbnail images
Place all project thumbnail (poster) images inside:
```text
assets/thumbnails/
```
Thumbnails appear immediately while a video is loading, or if a visitor's browser blocks autoplay.

### 3. Exact filenames to use
Name your files to match the 5 built-in project slots:

| Project | Video File (`assets/videos/`) | Thumbnail File (`assets/thumbnails/`) |
| :--- | :--- | :--- |
| Project 1 | `project-01.mp4` | `project-01.jpg` |
| Project 2 | `project-02.mp4` | `project-02.jpg` |
| Project 3 | `project-03.mp4` | `project-03.jpg` |
| Project 4 | `project-04.mp4` | `project-04.jpg` |
| Project 5 | `project-05.mp4` | `project-05.jpg` |

> **Tip:** Filenames are case-sensitive on GitHub Pages. Always use lowercase letters (`project-01.mp4`, not `Project-01.MP4`).

### 4. How to replace an existing video without breaking the website
1. Export your new animation as an `.mp4` file.
2. Rename it to match the slot you want to replace (for example, `project-01.mp4`).
3. Drop it into `assets/videos/` and overwrite the old file.
4. Do the same for its matching thumbnail (`project-01.jpg`) inside `assets/thumbnails/`.
5. Refresh the browser — the preview grid and the expanded player will automatically use the new file.

### 5. How one project connects its thumbnail and video
In `index.html`, each project is a single `<article class="project-card">` block. Notice how the video path appears in two places (`data-video-src` and `src`) and the thumbnail path appears in two places (`data-video-poster` and `poster`):

```html
<article
  class="project-card reveal"
  data-video-src="./assets/videos/project-01.mp4"
  data-video-poster="./assets/thumbnails/project-01.jpg"
  data-video-title="Workflow Automation"
>
  <div class="project-media" role="button" tabindex="0" aria-label="Open video player: Workflow Automation">
    <video
      class="preview-video"
      src="./assets/videos/project-01.mp4"
      poster="./assets/thumbnails/project-01.jpg"
      muted
      loop
      playsinline
      preload="metadata"
      aria-hidden="true"
    ></video>
    ...
  </div>

  <div class="project-info">
    <h3 class="project-title">Workflow Automation</h3>
    <p class="project-description">
      Node-based automation flow and interface transitions.
    </p>
  </div>
</article>
```

### 6. What to change if you want to use a different filename
You only need to edit `index.html` (never `script.js`):
1. Open `index.html` and find the project you want to change.
2. Update both video paths (`data-video-src="..."` and `<video src="...">`) to your new filename, e.g. `./assets/videos/my-saas-launch.mp4`.
3. Update both thumbnail paths (`data-video-poster="..."` and `<video poster="...">`) to your new filename, e.g. `./assets/thumbnails/my-saas-launch.jpg`.
4. Update `data-video-title`, `<h3 class="project-title">`, and `<p class="project-description">`.

### 7. How to add a new project (e.g., Project 06)
1. Add `project-06.mp4` to `assets/videos/` and `project-06.jpg` to `assets/thumbnails/`.
2. Open `index.html`, copy the entire `<!-- ================= PROJECT 05 ================= -->` block (from `<article` to `</article>`), and paste it directly below Project 05.
3. Change `project-05` to `project-06` in the four path attributes, update the placeholder number (`06`), and update the title and short description.
4. Save `index.html`. The autoplay preview observer and expanded custom player will automatically detect the new project.

### 8. Recommended Video & Thumbnail Formats

| Asset | Recommended Format | Dimensions & Ratio | Target Size |
| :--- | :--- | :--- | :--- |
| **Videos** | `.mp4` (H.264 video + AAC audio, web-optimized / faststart) | `1920 × 1080` (16:9) at 30 or 60 fps | Under **25 MB** per file (GitHub web upload limit) |
| **Thumbnails** | `.jpg` or `.webp` | `1920 × 1080` (16:9) | Under **300 KB** per file |

---

## Custom Video Player Shortcuts

When a project is opened in the expanded player:
- **Space**: Play / Pause
- **Left / Right Arrow**: Seek backward / forward 5 seconds
- **M**: Mute / Unmute
- **F**: Toggle Fullscreen
- **Esc**: Exit fullscreen or close the player

---

## Run Locally

- **VS Code (recommended)**: Install the *Live Server* extension, right-click `index.html`, and click **Open with Live Server**.
- **Terminal (Python)**: Run `python3 -m http.server 8000` inside `keirrox-portfolio/`, then open `http://localhost:8000`.

## Publish on GitHub Pages

1. Push all files inside `keirrox-portfolio/` (`index.html`, `style.css`, `script.js`, `README.md`, and `assets/`) to the root of your GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select `main` and `/ (root)`, then click **Save**.
5. Your portfolio will be live at your GitHub Pages URL within 1–2 minutes.
