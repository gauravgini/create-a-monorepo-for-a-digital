from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ExamAttemptViewSet, ExamViewSet

router = DefaultRouter()
router.register("exams", ExamViewSet, basename="exam")
router.register("exam-attempts", ExamAttemptViewSet, basename="exam-attempt")

urlpatterns = [path("", include(router.urls))]
