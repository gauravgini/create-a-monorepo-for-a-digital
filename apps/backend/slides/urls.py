from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import DigitalSlideViewSet, TeachingPointViewSet

router = DefaultRouter()
router.register("slides", DigitalSlideViewSet, basename="slide")
router.register("teaching-points", TeachingPointViewSet, basename="teaching-point")

urlpatterns = [path("", include(router.urls))]
