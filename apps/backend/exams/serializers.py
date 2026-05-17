from rest_framework import serializers

from mcq.models import Choice
from mcq.serializers import StudentChoiceSerializer, StudentQuestionSerializer
from .models import Exam, ExamAttempt, StudentAnswer


class ExamSerializer(serializers.ModelSerializer):
    question_count = serializers.IntegerField(source="questions.count", read_only=True)

    class Meta:
        model = Exam
        fields = [
            "id",
            "course",
            "title",
            "description",
            "questions",
            "question_count",
            "duration_minutes",
            "is_published",
            "opens_at",
            "closes_at",
        ]


class StudentAnswerSerializer(serializers.ModelSerializer):
    question = StudentQuestionSerializer(read_only=True)
    selected_choice = serializers.PrimaryKeyRelatedField(queryset=Choice.objects.all(), required=False, allow_null=True)

    class Meta:
        model = StudentAnswer
        fields = ["id", "question", "selected_choice", "is_flagged", "is_correct", "answered_at"]
        read_only_fields = ["is_correct", "answered_at"]


class ExamAttemptSerializer(serializers.ModelSerializer):
    exam = ExamSerializer(read_only=True)
    answers = StudentAnswerSerializer(many=True, read_only=True)

    class Meta:
        model = ExamAttempt
        fields = ["id", "exam", "student", "status", "started_at", "submitted_at", "score", "max_score", "answers"]
        read_only_fields = ["student", "status", "started_at", "submitted_at", "score", "max_score"]


class SubmitAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    selected_choice_id = serializers.IntegerField(required=False, allow_null=True)
    is_flagged = serializers.BooleanField(default=False)


class SubmitExamSerializer(serializers.Serializer):
    answers = SubmitAnswerSerializer(many=True)


class ResultAnswerSerializer(serializers.ModelSerializer):
    question = StudentQuestionSerializer(read_only=True)
    selected_choice = StudentChoiceSerializer(read_only=True)
    correct_choice = serializers.SerializerMethodField()
    explanation = serializers.CharField(source="question.explanation", read_only=True)

    class Meta:
        model = StudentAnswer
        fields = ["id", "question", "selected_choice", "correct_choice", "is_flagged", "is_correct", "explanation"]

    def get_correct_choice(self, answer):
        correct_choice = answer.question.choices.filter(is_correct=True).first()
        return StudentChoiceSerializer(correct_choice).data if correct_choice else None
