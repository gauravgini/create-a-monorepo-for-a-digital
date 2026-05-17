from django.contrib import admin

from .models import DigitalSlide, TeachingPoint


@admin.register(DigitalSlide)
class DigitalSlideAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "specimen", "stain")
    search_fields = ("title", "specimen", "stain")
    list_filter = ("course",)


@admin.register(TeachingPoint)
class TeachingPointAdmin(admin.ModelAdmin):
    list_display = ("title", "slide", "sort_order", "created_by", "updated_at")
    list_filter = ("slide__course", "slide")
    search_fields = ("title", "description", "diagnosis_note")
