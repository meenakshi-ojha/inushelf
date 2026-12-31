import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.grouping import group_shows
from catalog.models import Episode, Genre, Series

# Titles and video IDs from the official Muse Asia YouTube channel, filtered to what plays
# in India. Genres come from AniList.
CATALOGUE = Path(__file__).resolve().parents[2] / "data" / "catalogue.json"

SYNOPSES = {
    "spy-x-family": (
        "A spy, an assassin and a mind reader pose as a family, each hiding the truth "
        "from the others."
    ),
    "lapis-relights": (
        "Students at a magic academy turn to idol performances to keep their place in school."
    ),
    "detective-is-already-dead": (
        "A boy who assisted a brilliant detective is pulled back into mysteries after losing them."
    ),
    "one-punch-man": (
        "A hero who can end any fight with one punch goes looking for a real challenge."
    ),
    "saints-magic-power": (
        "An office worker is summoned to another world and quietly turns out to have rare magic."
    ),
    "black-torch": (
        "A young ninja who can talk to animals is drawn into a battle with dangerous spirits."
    ),
    "danganronpa": (
        "Elite students are trapped in their school and forced into a deadly game of class trials."
    ),
    "just-because": (
        "A transfer in the last term of high school stirs up feelings that had been left unsaid."
    ),
}


class Command(BaseCommand):
    help = "Load the catalogue. Safe to run again."

    @transaction.atomic
    def handle(self, *args, **options):
        shows = group_shows(json.loads(CATALOGUE.read_text()))
        Series.objects.exclude(slug__in=shows).delete()
        genres: dict[str, Genre] = {}
        episodes = []
        for slug, show in shows.items():
            series, _ = Series.objects.update_or_create(
                slug=slug,
                defaults={"title": show["title"], "synopsis": SYNOPSES.get(slug, "")},
            )
            for name in show["genres"]:
                if name not in genres:
                    genres[name] = Genre.objects.get_or_create(name=name)[0]
            series.genres.set([genres[name] for name in show["genres"]])
            episodes += [
                Episode(
                    series=series,
                    season=season,
                    number=number,
                    title=f"Episode {number}",
                    youtube_id=video,
                )
                for (season, number), video in show["episodes"].items()
            ]
        Episode.objects.bulk_create(
            episodes,
            update_conflicts=True,
            unique_fields=["series", "season", "number"],
            update_fields=["title", "youtube_id"],
        )
        self.stdout.write(f"{len(shows)} series, {len(episodes)} episodes loaded")
