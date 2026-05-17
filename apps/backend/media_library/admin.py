from django.contrib import admin

from .models import GalleryImage, VideoLesson


@admin.register(GalleryImage)
class GalleryImageAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "created_at")
    search_fields = ("title", "caption")


@admin.register(VideoLesson)
class VideoLessonAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "duration_seconds", "created_at")
    search_fields = ("title", "description")
