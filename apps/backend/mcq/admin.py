from django.contrib import admin

from .models import Choice, MCQQuestion, Question


class ChoiceInline(admin.TabularInline):
    model = Choice
    extra = 4


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    inlines = [ChoiceInline]
    list_display = ("id", "topic", "difficulty", "course", "linked_slide")
    search_fields = ("prompt", "topic", "explanation")
    list_filter = ("course", "difficulty", "topic")


@admin.register(MCQQuestion)
class MCQQuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "course", "prompt")
    search_fields = ("prompt", "explanation")
    list_filter = ("course",)
