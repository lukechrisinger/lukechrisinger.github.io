---
layout: lost
title: Lost
meta: Lost in the Dropbox purge
description: Luke Chrisinger — releases with no surviving page.
---
{%- comment -%}
  Solo: _data/lost.yml (outside the LCC canon, so unnumbered). Collaborative: every entry of
  _data/collaborations.yml without a link in _data/album_urls.yml (a link moves it back to the index).
{%- endcomment -%}
{%- assign albums = site.data.album_urls %}

## Solo

| Project | Release | Fmt |
|---|---|---|
{% for r in site.data.lost %}| {{ r.project }} | {{ r.title }} | {{ r.format }} |
{% endfor %}
## Collaborative

| Project | Release | Fmt |
|---|---|---|
{% for r in site.data.collaborations %}{% assign album = albums[r.project][r.title] %}{% if album %}{% else %}| {{ r.project }} | {{ r.title }} | {{ r.format }} |
{% endif %}{% endfor %}
