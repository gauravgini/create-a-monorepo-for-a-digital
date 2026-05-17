from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MCQQuestionViewSet, QuestionViewSet

router = DefaultRouter()
router.register("questions", QuestionViewSet, basename="question")
router.register("mcqs", MCQQuestionViewSet, basename="mcq")

urlpatterns = [path("", include(router.urls))]
