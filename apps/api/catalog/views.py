import uuid

from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Episode, Series, Viewer, WatchlistItem, WatchProgress
from .serializers import ProgressSerializer, SeriesDetailSerializer, SeriesSerializer

VIEWER_HEADER = OpenApiParameter("X-Viewer-Id", str, OpenApiParameter.HEADER, required=True)
# prefetch_related avoids one extra query per series (the N+1 problem).
SERIES = Series.objects.prefetch_related("genres", "episodes")


def viewer_from(request):
    try:
        viewer_id = uuid.UUID(request.headers.get("X-Viewer-Id", ""))
    except ValueError:
        raise ValidationError({"X-Viewer-Id": "Send a valid UUID."}) from None
    return Viewer.objects.get_or_create(id=viewer_id)[0]


class SeriesPages(PageNumberPagination):
    page_size = 500  # the home page shows the whole catalogue


class SeriesList(generics.ListAPIView):
    pagination_class = SeriesPages
    queryset = SERIES
    serializer_class = SeriesSerializer


class SeriesDetail(generics.RetrieveAPIView):
    queryset = SERIES
    serializer_class = SeriesDetailSerializer
    lookup_field = "slug"


class Watchlist(APIView):
    @extend_schema(parameters=[VIEWER_HEADER], responses=SeriesSerializer(many=True))
    def get(self, request):
        series = SERIES.filter(watchlistitem__viewer=viewer_from(request))
        return Response(SeriesSerializer(series, many=True).data)


class WatchlistEntry(APIView):
    @extend_schema(parameters=[VIEWER_HEADER], request=None, responses={204: None})
    def put(self, request, slug):
        series = get_object_or_404(Series, slug=slug)
        WatchlistItem.objects.get_or_create(viewer=viewer_from(request), series=series)
        return Response(status=204)

    @extend_schema(parameters=[VIEWER_HEADER], responses={204: None})
    def delete(self, request, slug):
        WatchlistItem.objects.filter(viewer=viewer_from(request), series__slug=slug).delete()
        return Response(status=204)


class Progress(APIView):
    @extend_schema(parameters=[VIEWER_HEADER], responses=ProgressSerializer)
    def get(self, request, episode_id):
        episode = get_object_or_404(Episode, id=episode_id)
        row = WatchProgress.objects.filter(viewer=viewer_from(request), episode=episode).first()
        position = row.position_sec if row else 0
        return Response({"episode_id": episode.id, "position_sec": position})

    @extend_schema(
        parameters=[VIEWER_HEADER], request=ProgressSerializer, responses=ProgressSerializer
    )
    def put(self, request, episode_id):
        episode = get_object_or_404(Episode, id=episode_id)
        body = ProgressSerializer(data=request.data)
        body.is_valid(raise_exception=True)
        WatchProgress.objects.update_or_create(
            viewer=viewer_from(request), episode=episode, defaults=body.validated_data
        )
        return Response({"episode_id": episode.id, **body.validated_data})
