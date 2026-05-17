from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import GalleryImageViewSet, VideoLessonViewSet

router = DefaultRouter()
router.register("gallery", GalleryImageViewSet, basename="gallery")
router.register("videos", VideoLessonViewSet, basename="video")

urlpatterns = [path("", include(router.urls))]
