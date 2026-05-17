from rest_framework import serializers

from .models import DigitalSlide, TeachingPoint


class TeachingPointSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeachingPoint
        fields = [
            "id",
            "slide",
            "title",
            "description",
            "diagnosis_note",
            "x",
            "y",
            "width",
            "height",
            "zoom",
            "sort_order",
            "created_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_by", "created_at", "updated_at"]


class DigitalSlideSerializer(serializers.ModelSerializer):
    teaching_points = TeachingPointSerializer(many=True, read_only=True)

    class Meta:
        model = DigitalSlide
        fields = [
            "id",
            "course",
            "title",
            "specimen",
            "stain",
            "tile_source_url",
            "notes",
            "teaching_points",
            "created_at",
        ]
