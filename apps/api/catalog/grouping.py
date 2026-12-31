"""Muse Asia has one playlist per season, so join them into one series per show."""

import re

from django.utils.text import slugify

ROMAN = {"II": 2, "III": 3, "IV": 4, "V": 5}
SEASON = re.compile(
    r"\s*[\(:\-]?\s*(?:\bseason\s*(\d+)|\b(\d+)(?:st|nd|rd|th)\s+season|\(S(\d+)\)).*$", re.I
)


def split_season(title: str) -> tuple[str, int]:
    """'Show Season 2' -> ('Show', 2). A title with no season number is season 1."""
    title = title.replace("×", " x ").strip()
    # "(S2) Show Season 2" repeats the season in front, so read it from there.
    if match := re.match(r"\(S(\d+)\)\s*", title, re.I):
        return split_season(title[match.end() :])[0], int(match[1])
    if match := SEASON.search(title):
        number = next(int(group) for group in match.groups() if group)
        return title[: match.start()].strip(), number
    name, _, last = title.rpartition(" ")
    if name and last in ROMAN:
        return name, ROMAN[last]
    return title, 1


def group_shows(shows: list[dict]) -> dict[str, dict]:
    grouped: dict[str, dict] = {}
    # Later seasons first: a "full series" playlist repeats their videos, and each
    # video should stay in the season that names it.
    for show in sorted(shows, key=lambda item: -split_season(item["title"])[1]):
        name, season = split_season(show["title"])
        slug = slugify(name)[:50]
        entry = grouped.setdefault(
            slug, {"title": name, "genres": [], "episodes": {}, "videos": set()}
        )
        if season == 1:
            entry["title"] = name
        entry["genres"] = show["genres"] or entry["genres"]
        # An episode may name its own season, for playlists that hold several.
        for number, video, *own in show["episodes"]:
            key = (own[0] if own else season, number)
            if video not in entry["videos"] and key not in entry["episodes"]:
                entry["episodes"][key] = video
                entry["videos"].add(video)
    return grouped
