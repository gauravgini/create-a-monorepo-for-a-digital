from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from accounts.permissions import IsTeacherOrAdmin
from .models import Course
from .serializers import CourseSerializer


class CourseViewSet(ModelViewSet):
    serializer_class = CourseSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Course.objects.prefetch_related("lessons", "students").order_by("title")
        if not user.is_authenticated:
            return queryset.none()
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(students=user, is_published=True)

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsTeacherOrAdmin()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
