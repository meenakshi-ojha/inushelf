from catalog.grouping import group_shows, split_season


def test_season_numbers_are_read_from_titles():
    assert split_season("Iruma-kun Season 3") == ("Iruma-kun", 3)
    assert split_season("Classroom 4th Season: Second Year") == ("Classroom", 4)
    assert split_season("Date A Live III") == ("Date A Live", 3)
    assert split_season("Just Because!") == ("Just Because!", 1)


def test_seasons_join_and_repeated_videos_are_dropped():
    shows = [
        {"title": "Show", "genres": ["Action"], "episodes": [[1, "a"], [2, "b"]]},
        {"title": "Show Season 2", "genres": [], "episodes": [[1, "b"]]},
    ]
    show = group_shows(shows)["show"]
    assert show["episodes"] == {(2, 1): "b", (1, 1): "a"}
    assert show["genres"] == ["Action"]


def test_season_named_in_front():
    assert split_season("(S2) Bofuri Season 2") == ("Bofuri", 2)
