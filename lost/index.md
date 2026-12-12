---
layout: lost
title: Lost
meta: one folder per release, nothing left inside
description: Luke Chrisinger — Lost releases, each kept as an empty folder.
---
{%- comment -%}
  Every release without an entry in _data/album_urls.yml, solo (newest LCC first) then collaborative.
  Link a release in album_urls.yml and its folder leaves this page.
{%- endcomment -%}
{%- assign solo = site.data.releases | sort: "cat" | reverse -%}
{%- assign albums = site.data.album_urls %}

Releases with no surviving page. Each one is kept here as its own folder, emptied.

{% for r in solo %}{% assign album = albums[r.cat] %}{% if album %}{% else %}
## {{ r.project }} / {{ r.title }}

{{ r.cat }} · {{ r.format }} · 0 items

> This folder is empty.
{% endif %}{% endfor %}
{% for r in site.data.collaborations %}{% assign album = albums[r.project][r.title] %}{% if album %}{% else %}
## {{ r.project }} / {{ r.title }}

Collaboration · {{ r.format }} · 0 items

> This folder is empty.
{% endif %}{% endfor %}
