from rest_framework import serializers

from accounts.models import User
from .models import Course, Lesson


class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ["id", "title", "body", "sort_order"]


class CourseSerializer(serializers.ModelSerializer):
    lessons = LessonSerializer(many=True, read_only=True)
    student_ids = serializers.PrimaryKeyRelatedField(many=True, read_only=True, source="students")
    assigned_student_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.filter(role=User.Role.STUDENT),
        source="students",
        required=False,
        write_only=True,
    )

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "summary",
            "is_published",
            "lessons",
            "student_ids",
            "assigned_student_ids",
            "created_at",
            "updated_at",
        ]
