from rest_framework import serializers

from .models import Episode, Series


class EpisodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Episode
        fields = ["id", "season", "number", "title", "youtube_id"]


class SeriesSerializer(serializers.ModelSerializer):
    genres = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    thumbnail_url = serializers.SerializerMethodField()
    episode_count = serializers.SerializerMethodField()

    class Meta:
        model = Series
        fields = ["slug", "title", "synopsis", "genres", "thumbnail_url", "episode_count"]

    def get_episode_count(self, series) -> int:
        return len(series.episodes.all())

    def get_thumbnail_url(self, series) -> str:
        first = next(iter(series.episodes.all()), None)  # season 1, episode 1
        return f"https://i.ytimg.com/vi/{first.youtube_id}/hqdefault.jpg" if first else ""


class SeriesDetailSerializer(SeriesSerializer):
    episodes = EpisodeSerializer(many=True, read_only=True)

    class Meta(SeriesSerializer.Meta):
        fields = SeriesSerializer.Meta.fields + ["episodes"]


class ProgressSerializer(serializers.Serializer):
    episode_id = serializers.IntegerField(read_only=True)
    position_sec = serializers.IntegerField(min_value=0, max_value=24 * 60 * 60)
