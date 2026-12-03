# Photo Blog

Static [Hugo](https://gohugo.io/) version of this photo blog. It keeps the previous public routes and the same mono, black-and-white layout: full-frame and grid views, photo pages, and category pages.

The site used to be the Next.js [exif-photo-blog](https://github.com/sambecker/exif-photo-blog) app. Photos were stored in Postgres and object storage, not in the repository, so this checkout has no pictures yet. Adding a photo is a folder under `content/photos`.

## Run locally

Install [Hugo](https://gohugo.io/installation/) (the extended edition is not required), then:

```bash
hugo server
```

Open http://localhost:1313/blog/. `baseURL` in `hugo.toml` is `https://kimcool.github.io/blog/`, the project-site address for this repository. `hugo server` keeps that path on localhost.

## GitHub Pages

Pushes to `main` build the site and deploy it with GitHub Actions. The published URL is https://kimcool.github.io/blog/.

https://kimcool.github.io/ is a different site. It is published from [Kimcool/kimcool.github.com](https://github.com/Kimcool/kimcool.github.com) (`master`, legacy user Pages) and is not updated by this repository.

## Add a photo

Create a folder whose name is the public id. This one is served at `/p/harbor/`:

```text
content/photos/harbor/index.md
content/photos/harbor/harbor.jpg
```

`slug` is optional. Set it when the folder name should not be the URL.

```yaml
---
title: Harbor
slug: harbor
date: 2024-06-01T08:30:00Z
caption: Morning light
image: harbor.jpg
tags: ["street"]
cameras: ["Fujifilm X100V"]
lenses: ["Fujifilm 23mm"]
films: []
recipes: []
focals: ["23mm"]
years: ["2024"]
focal: "23mm"
aperture: "ƒ/2"
exposure: "1/1000"
iso: "ISO 200"
exposureCompensation: "0ev"
---
```

Leave `image` empty to use the first image in the folder. A photo with `private: true` is left out of the grids, categories, and search. To keep it unpublished, also set:

```yaml
build:
  list: never
  render: never
```

## Routes

Paths below are relative to the site root, `https://kimcool.github.io/blog/` (locally, `http://localhost:1313/blog/`).

| Page | URL |
| --- | --- |
| Full frame (homepage) | `/` and `/full/` |
| Grid | `/grid/` |
| Photo | `/p/<slug>/` |
| Recent photos | `/recents/` |
| Tag, camera, lens, recipe, film, focal length, year | `/tag/…`, `/shot-on/…`, `/lens/…`, `/recipe/…`, `/film/…`, `/focal/…`, `/year/…` |

Camera and lens links are one segment (`/shot-on/fujifilm-x100v/`) instead of the old `/shot-on/<make>/<model>/` pair. Set `gridHomepage = true` in `hugo.toml` to make `/` the grid.

The old admin, sign-in, upload, and database screens are not part of this static site. `/rss.xml` stays off, matching the previous default. To publish it, set `siteFeeds = true` and change the home outputs in `hugo.toml` to `["HTML", "RSS"]`.
