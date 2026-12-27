#!/usr/bin/env python3
"""Add a release to lukechrisinger.com.

  python3 tools/add-release.py "Prism Sleep" "Prism_Sleep_028" EP --album https://prismsleep.bandcamp.com/album/prism-sleep-028
  python3 tools/add-release.py "New Project" "First One" LP --url https://newproject.bandcamp.com --album https://newproject.bandcamp.com/album/first-one
  python3 tools/add-release.py --collab "Pools" "Another Planet" SI --album https://bluepoolsmusic.bandcamp.com/track/another-planet
  python3 tools/add-release.py ... --dry-run          (show what would change, write nothing)

Solo releases get the next LCC number automatically (or pass --cat LCC400).
Format is EP, LP or SI (single). Then commit and push; GitHub Pages rebuilds the site.
--album is the release's own page (asked for if you leave it out). The home page shows only releases
that have one: a solo release needs it, and a collaboration without it goes on the Lost page.
You can also just edit the files in _data/ by hand or on github.com; album pages are in _data/album_urls.yml.
"""
import argparse, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "_data"
q = lambda s: json.dumps(s, ensure_ascii=False)  # JSON string = valid YAML double-quoted scalar


def projects():
    p = DATA / "projects.yml"
    out = {}
    for line in p.read_text(encoding="utf-8").splitlines():
        m = re.match(r'^\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"\s*$', line)
        if m:
            out[json.loads(f'"{m.group(1)}"')] = json.loads(f'"{m.group(2)}"')
    return out


def album_of(text, key, project=None):
    """The album page already in album_urls.yml for an LCC number, or for a title under a project."""
    if project is not None:
        m = re.search(rf'^{re.escape(q(project))}:\n((?:  .*\n?)*)', text, flags=re.M)
        text, key = (m.group(1) if m else ""), "  " + q(key)
    m = re.search(rf'^{re.escape(key)}:\s*"((?:[^"\\]|\\.)*)"', text, flags=re.M)
    return json.loads(f'"{m.group(1)}"') if m else None


def with_album(text, key, url, project=None):
    """album_urls.yml with one more album page: after the last LCC line, or at the end of the project's block."""
    text = text.rstrip("\n") + "\n"
    if project is None:
        line, found = f"{key}: {q(url)}\n", list(re.finditer(r"^LCC\d+:.*\n", text, flags=re.M))
    else:
        line = f"  {q(key)}: {q(url)}\n"
        found = list(re.finditer(rf"^{re.escape(q(project))}:\n(?:  .*\n)*", text, flags=re.M))
        if not found:
            line = f"{q(project)}:\n{line}"
    at = found[-1].end() if found else len(text)
    return text[:at] + line + text[at:]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("title")
    ap.add_argument("format", type=str.upper, choices=["EP", "LP", "SI"])
    ap.add_argument("--collab", action="store_true", help="add to collaborative releases")
    ap.add_argument("--cat", help="catalogue number for a solo release (default: next LCC number)")
    ap.add_argument("--url", help="link for the project, if it isn't in _data/projects.yml yet")
    ap.add_argument("--album", help="the release's own page, e.g. on Bandcamp (asked for if left out)")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    known = projects()
    changes = []  # (path, new_text, summary)

    if a.collab:
        path = DATA / "collaborations.yml"
        text = path.read_text(encoding="utf-8")
        entry = f"\n- project: {q(a.project)}\n  title: {q(a.title)}\n  format: {q(a.format)}\n"
        # put it after this project's last entry so a band's releases stay together
        blocks = list(re.finditer(r'\n- project: "((?:[^"\\]|\\.)*)"\n(?:  .*\n?)*', text))
        same = [b for b in blocks if json.loads(f'"{b.group(1)}"') == a.project]
        if same:
            end = same[-1].end()
            body = text[:end].rstrip("\n") + "\n" + entry + ("\n" + text[end:].lstrip("\n") if text[end:].strip() else "")
        else:
            body = text.rstrip("\n") + "\n" + entry
        changes.append((path, body, f"collab: {a.project} - {a.title} ({a.format})"))
    else:
        path = DATA / "releases.yml"
        text = path.read_text(encoding="utf-8")
        cats = re.findall(r'^- cat: "([^"]+)"', text, flags=re.M)
        if a.cat:
            cat = a.cat.upper()
            if cat in cats:
                sys.exit(f"{cat} is already in {path.name}")
        else:
            nums = [int(m.group(1)) for c in cats if (m := re.fullmatch(r"LCC(\d+)", c))]
            cat = f"LCC{(max(nums) + 1 if nums else 1):03d}"
        entry = f"\n- cat: {q(cat)}\n  project: {q(a.project)}\n  title: {q(a.title)}\n  format: {q(a.format)}\n"
        changes.append((path, text.rstrip("\n") + "\n" + entry, f"{cat}: {a.project} - {a.title} ({a.format})"))

    # the release's own page: index.html leaves out any release that has none
    apath = DATA / "album_urls.yml"
    atext = apath.read_text(encoding="utf-8")
    key, project = (a.title, a.project) if a.collab else (cat, None)
    have = album_of(atext, key, project)
    album = a.album
    if have:
        if album and album != have:
            print(f"note: {key} already links to {have}; leaving that as is")
    else:
        if album is None and sys.stdin.isatty():
            try:
                album = input("Album link (its page on Bandcamp etc., blank if none): ")
            except EOFError:
                print()
        album = (album or "").strip()
        if album:
            if not re.fullmatch(r"https?://\S+", album):
                sys.exit(f"{album!r} isn't a link: it should start with https://")
            changes.append((apath, with_album(atext, key, album, project), f"album: {key} -> {album}"))
        elif a.collab:
            print("note: no album link, so it will show on the Lost page, not the home page (add --album to link it)")
        else:
            sys.exit("Nothing added: a solo release without an album link shows on neither the home page nor the "
                     "Lost page. Add --album https://...")

    if a.url:
        if a.project in known and known[a.project] != a.url:
            print(f"note: {a.project} already links to {known[a.project]}; leaving that as is")
        elif a.project not in known:
            p = DATA / "projects.yml"
            changes.append((p, p.read_text(encoding="utf-8").rstrip("\n") + f"\n{q(a.project)}: {q(a.url)}\n",
                            f"link: {a.project} -> {a.url}"))
    elif a.project not in known:
        print(f"note: {a.project!r} has no link in _data/projects.yml, so its name will show unlinked (add --url to link it)")

    for path, body, summary in changes:
        print(("would add  " if a.dry_run else "added  ") + summary)
        if not a.dry_run:
            path.write_text(body, encoding="utf-8")
    if not a.dry_run:
        print("next: git add _data && git commit -m 'Add release' && git push")


if __name__ == "__main__":
    main()
