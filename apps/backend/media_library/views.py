from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from accounts.permissions import IsTeacherOrAdmin
from .models import GalleryImage, VideoLesson
from .serializers import GalleryImageSerializer, VideoLessonSerializer


class TeacherWriteMixin:
    def get_student_course_filter(self):
        return {"course__students": self.request.user, "course__is_published": True}

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsTeacherOrAdmin()]
        return [IsAuthenticated()]


class GalleryImageViewSet(TeacherWriteMixin, ModelViewSet):
    serializer_class = GalleryImageSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = GalleryImage.objects.select_related("course").order_by("title")
        if not user.is_authenticated:
            return queryset.none()
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(**self.get_student_course_filter())


class VideoLessonViewSet(TeacherWriteMixin, ModelViewSet):
    serializer_class = VideoLessonSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = VideoLesson.objects.select_related("course").order_by("title")
        if not user.is_authenticated:
            return queryset.none()
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(**self.get_student_course_filter())
