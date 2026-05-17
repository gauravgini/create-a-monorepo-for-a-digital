from django.conf import settings
from django.db import models

from courses.models import Course


class DigitalSlide(models.Model):
    course = models.ForeignKey(Course, related_name="slides", on_delete=models.CASCADE)
    title = models.CharField(max_length=180)
    specimen = models.CharField(max_length=180, blank=True)
    stain = models.CharField(max_length=80, blank=True)
    tile_source_url = models.URLField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.title


class TeachingPoint(models.Model):
    slide = models.ForeignKey(DigitalSlide, related_name="teaching_points", on_delete=models.CASCADE)
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    diagnosis_note = models.TextField(blank=True)
    x = models.FloatField(help_text="Viewport center x coordinate")
    y = models.FloatField(help_text="Viewport center y coordinate")
    width = models.FloatField(default=0.2, help_text="Region width in viewport coordinates")
    height = models.FloatField(default=0.15, help_text="Region height in viewport coordinates")
    zoom = models.FloatField(default=3)
    sort_order = models.PositiveIntegerField(default=0)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.title
