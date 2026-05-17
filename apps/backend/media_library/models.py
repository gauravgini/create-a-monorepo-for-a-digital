from django.db import models

from courses.models import Course


class GalleryImage(models.Model):
    course = models.ForeignKey(Course, related_name="gallery_images", on_delete=models.CASCADE)
    title = models.CharField(max_length=180)
    image_url = models.URLField()
    caption = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.title


class VideoLesson(models.Model):
    course = models.ForeignKey(Course, related_name="videos", on_delete=models.CASCADE)
    title = models.CharField(max_length=180)
    video_url = models.URLField()
    duration_seconds = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.title
