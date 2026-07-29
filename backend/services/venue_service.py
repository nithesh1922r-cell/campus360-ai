def overlaps(start1, end1, start2, end2):
    return start1 < end2 and start2 < end1

def venue_matches_facilities(venue, request):
    requirements = ["ac", "projector", "smart_board", "wifi", "audio_system"]
    return all(
        not getattr(request, field) or getattr(venue, field)
        for field in requirements
    )
