---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
date: {{ .Date }}
draft: false
caption: ""
# Filename of an image next to this file, or a path under static/.
# Leave empty to use the first image in the folder.
image: ""
tags: []
cameras: []
lenses: []
recipes: []
films: []
focals: []
years:
  - "{{ .Date.Format "2006" }}"
focal: ""
aperture: ""
exposure: ""
iso: ""
exposureCompensation: ""
private: false
---
