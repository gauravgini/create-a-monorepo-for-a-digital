from rest_framework import serializers

from .models import GalleryImage, VideoLesson


class GalleryImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryImage
        fields = ["id", "course", "title", "image_url", "caption", "created_at"]


class VideoLessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoLesson
        fields = ["id", "course", "title", "video_url", "duration_seconds", "description", "created_at"]
