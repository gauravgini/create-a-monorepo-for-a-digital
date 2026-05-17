from django.db import models

from courses.models import Course
from slides.models import DigitalSlide


class Question(models.Model):
    class Difficulty(models.TextChoices):
        EASY = "easy", "Easy"
        MEDIUM = "medium", "Medium"
        HARD = "hard", "Hard"

    course = models.ForeignKey(Course, related_name="questions", on_delete=models.CASCADE)
    topic = models.CharField(max_length=120)
    prompt = models.TextField()
    explanation = models.TextField(blank=True)
    difficulty = models.CharField(max_length=20, choices=Difficulty.choices, default=Difficulty.MEDIUM)
    linked_slide = models.ForeignKey(DigitalSlide, related_name="questions", on_delete=models.SET_NULL, null=True, blank=True)
    image_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.prompt[:80]


class Choice(models.Model):
    question = models.ForeignKey(Question, related_name="choices", on_delete=models.CASCADE)
    text = models.TextField()
    is_correct = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.text[:80]


class MCQQuestion(models.Model):
    course = models.ForeignKey(Course, related_name="legacy_mcqs", on_delete=models.CASCADE)
    prompt = models.TextField()
    options = models.JSONField(default=list)
    correct_option = models.PositiveSmallIntegerField()
    explanation = models.TextField(blank=True)

    def __str__(self) -> str:
        return self.prompt[:80]
