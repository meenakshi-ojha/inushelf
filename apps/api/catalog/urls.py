from django.urls import path

from . import views

urlpatterns = [
    path("series/", views.SeriesList.as_view()),
    path("series/<slug:slug>/", views.SeriesDetail.as_view()),
    path("watchlist/", views.Watchlist.as_view()),
    path("watchlist/<slug:slug>/", views.WatchlistEntry.as_view()),
    path("progress/<int:episode_id>/", views.Progress.as_view()),
]
