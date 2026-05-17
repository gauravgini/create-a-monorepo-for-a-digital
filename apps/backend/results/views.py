from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from .models import ExamResult
from .serializers import ExamResultSerializer


class ExamResultViewSet(ModelViewSet):
    serializer_class = ExamResultSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = ExamResult.objects.select_related("exam", "student").order_by("-submitted_at")
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(student=user)

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)
