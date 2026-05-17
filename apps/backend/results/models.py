from django.conf import settings
from django.db import models


class ExamResult(models.Model):
    exam = models.ForeignKey("exams.Exam", related_name="results", on_delete=models.CASCADE)
    student = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="exam_results", on_delete=models.CASCADE)
    score = models.DecimalField(max_digits=5, decimal_places=2)
    max_score = models.DecimalField(max_digits=5, decimal_places=2)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("exam", "student")

    def __str__(self) -> str:
        return f"{self.student} - {self.exam}"
