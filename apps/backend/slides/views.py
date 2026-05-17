from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from accounts.permissions import IsTeacherOrAdmin
from .models import DigitalSlide, TeachingPoint
from .serializers import DigitalSlideSerializer, TeachingPointSerializer


class DigitalSlideViewSet(ModelViewSet):
    serializer_class = DigitalSlideSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = DigitalSlide.objects.select_related("course").order_by("title")
        if not user.is_authenticated:
            return queryset.none()
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(course__students=user, course__is_published=True)

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsTeacherOrAdmin()]
        return [IsAuthenticated()]


class TeachingPointViewSet(ModelViewSet):
    serializer_class = TeachingPointSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = TeachingPoint.objects.select_related("slide", "slide__course", "created_by")
        slide_id = self.request.query_params.get("slide")
        if slide_id:
            queryset = queryset.filter(slide_id=slide_id)
        if not user.is_authenticated:
            return queryset.none()
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(slide__course__students=user, slide__course__is_published=True)

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsTeacherOrAdmin()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
