from django.contrib import admin

from .models import Exam, ExamAttempt, StudentAnswer


@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "duration_minutes", "is_published")
    list_filter = ("course", "is_published")
    filter_horizontal = ("questions",)


class StudentAnswerInline(admin.TabularInline):
    model = StudentAnswer
    extra = 0
    readonly_fields = ("question", "selected_choice", "is_flagged", "is_correct", "answered_at")


@admin.register(ExamAttempt)
class ExamAttemptAdmin(admin.ModelAdmin):
    inlines = [StudentAnswerInline]
    list_display = ("exam", "student", "status", "score", "max_score", "started_at", "submitted_at")
    list_filter = ("status", "exam")
