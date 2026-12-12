---
layout: lost
title: Lost
meta: releases with no surviving page
description: Luke Chrisinger — releases with no surviving page.
---
{%- comment -%}
  Every release without an entry in _data/album_urls.yml, solo (newest LCC first) then collaborative.
  Give a release a link in album_urls.yml and it moves back to the main catalogue.
{%- endcomment -%}
{%- assign solo = site.data.releases | sort: "cat" | reverse -%}
{%- assign albums = site.data.album_urls %}

| No. | Project | Release | Fmt |
|---|---|---|---|
{% for r in solo %}{% assign album = albums[r.cat] %}{% if album %}{% else %}| {{ r.cat }} | {{ r.project }} | {{ r.title }} | {{ r.format }} |
{% endif %}{% endfor %}{% for r in site.data.collaborations %}{% assign album = albums[r.project][r.title] %}{% if album %}{% else %}| collab | {{ r.project }} | {{ r.title }} | {{ r.format }} |
{% endif %}{% endfor %}
