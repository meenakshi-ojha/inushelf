from django.db import models


class Genre(models.Model):
    name = models.CharField(max_length=50, unique=True)


class Series(models.Model):
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=200)
    synopsis = models.TextField(blank=True)
    genres = models.ManyToManyField(Genre, blank=True)

    class Meta:
        ordering = ["title"]


class Episode(models.Model):
    series = models.ForeignKey(Series, related_name="episodes", on_delete=models.CASCADE)
    season = models.PositiveSmallIntegerField(default=1)
    number = models.PositiveIntegerField()
    title = models.CharField(max_length=200)
    youtube_id = models.CharField(max_length=11)

    class Meta:
        ordering = ["season", "number"]
        constraints = [
            models.UniqueConstraint(
                fields=["series", "season", "number"], name="one_episode_per_number"
            )
        ]


class Viewer(models.Model):
    """An anonymous browser. There is no login."""

    id = models.UUIDField(primary_key=True)
    created_at = models.DateTimeField(auto_now_add=True)


class WatchlistItem(models.Model):
    viewer = models.ForeignKey(Viewer, related_name="watchlist", on_delete=models.CASCADE)
    series = models.ForeignKey(Series, on_delete=models.CASCADE)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["viewer", "series"], name="one_watchlist_row")
        ]


class WatchProgress(models.Model):
    viewer = models.ForeignKey(Viewer, related_name="progress", on_delete=models.CASCADE)
    episode = models.ForeignKey(Episode, on_delete=models.CASCADE)
    position_sec = models.PositiveIntegerField()
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["viewer", "episode"], name="one_progress_row")
        ]
