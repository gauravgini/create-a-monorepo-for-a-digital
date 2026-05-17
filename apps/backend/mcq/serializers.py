from rest_framework import serializers

from .models import Choice, MCQQuestion, Question


class LegacyMCQQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MCQQuestion
        fields = ["id", "course", "prompt", "options", "correct_option", "explanation"]


class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ["id", "text", "is_correct", "sort_order"]


class StudentChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ["id", "text", "sort_order"]


class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True)

    class Meta:
        model = Question
        fields = [
            "id",
            "course",
            "topic",
            "prompt",
            "explanation",
            "difficulty",
            "linked_slide",
            "image_url",
            "choices",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def create(self, validated_data):
        choices_data = validated_data.pop("choices", [])
        question = Question.objects.create(**validated_data)
        for index, choice_data in enumerate(choices_data):
            sort_order = choice_data.pop("sort_order", index)
            Choice.objects.create(question=question, sort_order=sort_order, **choice_data)
        return question

    def update(self, instance, validated_data):
        choices_data = validated_data.pop("choices", None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()

        if choices_data is not None:
            instance.choices.all().delete()
            for index, choice_data in enumerate(choices_data):
                sort_order = choice_data.pop("sort_order", index)
                Choice.objects.create(question=instance, sort_order=sort_order, **choice_data)
        return instance


class StudentQuestionSerializer(serializers.ModelSerializer):
    choices = StudentChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ["id", "topic", "prompt", "difficulty", "linked_slide", "image_url", "choices"]
