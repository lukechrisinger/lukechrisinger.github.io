#!/usr/bin/env python3
"""Add a release to lukechrisinger.com.

  python3 tools/add-release.py "Prism Sleep" "Prism_Sleep_028" EP --album https://prismsleep.bandcamp.com/album/prism-sleep-028
  python3 tools/add-release.py "New Project" "First One" LP --album https://newproject.bandcamp.com/album/first-one --url https://newproject.bandcamp.com
  python3 tools/add-release.py --collab "Pools" "Another Planet" SI --album https://bluepoolsmusic.bandcamp.com/track/another-planet
  python3 tools/add-release.py ... --dry-run          (show what would change, write nothing)

--album is the release's own page. The home page only lists releases that have one, so a solo
release needs it; a collaborative release without it goes on the Lost page instead.
Solo releases get the next LCC number automatically (or pass --cat LCC400).
Format is EP, LP or SI (single). Then commit and push; GitHub Pages rebuilds the site.
You can also just edit the files in _data/ by hand or on github.com: the release goes in
releases.yml or collaborations.yml, and its album link in album_urls.yml.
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


def link(s):
    if not re.match(r"https?://\S+$", s):
        raise argparse.ArgumentTypeError(f"{s!r} is not a full link (it should start with https://)")
    return s


def add_album(text, project, title, cat, url):
    """album_urls.yml with url added: by LCC number for a solo release (cat), else by title under the project."""
    if cat:
        line = f"{cat if re.fullmatch(r'LCC[0-9]+', cat) else q(cat)}: {q(url)}\n"
        same = list(re.finditer(r'^LCC\d+:.*\n', text, flags=re.M))
        end = same[-1].end() if same else len(text)
        return text[:end] + line + text[end:]
    line = f"  {q(title)}: {q(url)}\n"
    for b in re.finditer(r'^"((?:[^"\\]|\\.)*)":[ ]*\n(?:  .*\n)*', text, flags=re.M):
        if json.loads(f'"{b.group(1)}"') == project:
            return text[:b.end()] + line + text[b.end():]
    return text + f"{q(project)}:\n{line}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("title")
    ap.add_argument("format", type=str.upper, choices=["EP", "LP", "SI"])
    ap.add_argument("--collab", action="store_true", help="add to collaborative releases")
    ap.add_argument("--cat", help="catalogue number for a solo release (default: next LCC number)")
    ap.add_argument("--album", type=link, metavar="URL",
                    help="the release's own page; required for a solo release, or the site won't list it")
    ap.add_argument("--url", help="link for the project, if it isn't in _data/projects.yml yet")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    if not a.album and not a.collab:
        ap.error("a solo release needs --album URL, because the home page leaves out releases without an album link "
                 "(one with no surviving page goes in _data/lost.yml by hand)")

    known = projects()
    changes = []  # (path, new_text, summary)
    cat = None  # solo releases only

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

    if a.album:
        p = DATA / "album_urls.yml"
        text = p.read_text(encoding="utf-8").rstrip("\n") + "\n"
        changes.append((p, add_album(text, a.project, a.title, cat, a.album), f"album: {a.title} -> {a.album}"))
    else:
        print("note: no --album link, so this will be listed on the Lost page, not the home page")

    if a.url:
        if a.project in known and known[a.project] != a.url:
            print(f"note: {a.project} already links to {known[a.project]}; leaving that as is")
        elif a.project not in known:
            p = DATA / "projects.yml"
            changes.append((p, p.read_text(encoding="utf-8").rstrip("\n") + f"\n{q(a.project)}: {q(a.url)}\n",
                            f"link: {a.project} -> {a.url}"))
    elif a.project not in known:
        print(f"note: {a.project!r} has no link in _data/projects.yml, so the project name will show unlinked (add --url to link it)")

    for path, body, summary in changes:
        print(("would add  " if a.dry_run else "added  ") + summary)
        if not a.dry_run:
            path.write_text(body, encoding="utf-8")
    if not a.dry_run:
        print("next: git add _data && git commit -m 'Add release' && git push")


if __name__ == "__main__":
    main()
