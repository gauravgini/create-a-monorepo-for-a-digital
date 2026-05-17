from rest_framework import serializers

from .models import ExamResult


class ExamResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExamResult
        fields = ["id", "exam", "student", "score", "max_score", "submitted_at"]
        read_only_fields = ["student", "submitted_at"]
