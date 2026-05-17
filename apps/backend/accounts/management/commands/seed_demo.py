from django.core.management.base import BaseCommand

from accounts.models import User
from courses.models import Course, Lesson
from exams.models import Exam
from media_library.models import GalleryImage, VideoLesson
from mcq.models import Choice, Question
from slides.models import DigitalSlide, TeachingPoint


class Command(BaseCommand):
    help = "Create demo users and sample microscopy education content."

    def handle(self, *args, **options):
        admin = self._user("admin", "admin@example.com", User.Role.ADMIN, is_staff=True, is_superuser=True)
        teacher = self._user("teacher", "teacher@example.com", User.Role.TEACHER)
        student = self._user("student", "student@example.com", User.Role.STUDENT)

        course, _ = Course.objects.get_or_create(
            title="Histology foundations",
            defaults={
                "summary": "Introductory microscopy course with slides, media, teaching points, and an exam.",
                "created_by": teacher,
                "is_published": True,
            },
        )
        course.students.add(student)

        Lesson.objects.get_or_create(
            course=course,
            title="Recognising tissue architecture",
            defaults={"body": "Start at low power, orient the specimen, then inspect diagnostic regions.", "sort_order": 1},
        )

        slide, _ = DigitalSlide.objects.get_or_create(
            course=course,
            title="Demo whole-slide image",
            defaults={
                "specimen": "Teaching specimen",
                "stain": "H&E",
                "tile_source_url": "https://openseadragon.github.io/example-images/highsmith/highsmith.dzi",
                "notes": "Public OpenSeadragon demo tile source for local development.",
            },
        )

        TeachingPoint.objects.get_or_create(
            slide=slide,
            title="Low-power orientation",
            defaults={
                "description": "Identify the overall tissue pattern before inspecting details.",
                "diagnosis_note": "Architecture is preserved in this demo teaching region.",
                "x": 0.5,
                "y": 0.38,
                "width": 0.35,
                "height": 0.24,
                "zoom": 2,
                "sort_order": 1,
                "created_by": teacher,
            },
        )

        GalleryImage.objects.get_or_create(
            course=course,
            title="Reference micrograph",
            defaults={
                "image_url": "https://images.unsplash.com/photo-1579154204601-01588f351e67",
                "caption": "Reference image placeholder for the photo gallery.",
            },
        )

        VideoLesson.objects.get_or_create(
            course=course,
            title="Slide review workflow",
            defaults={
                "video_url": "https://example.com/video/slide-review",
                "duration_seconds": 420,
                "description": "Demo video lesson metadata.",
            },
        )

        question, _ = Question.objects.get_or_create(
            course=course,
            topic="Tissue architecture",
            prompt="What is the best first step when reviewing a new microscopy slide?",
            defaults={
                "difficulty": Question.Difficulty.EASY,
                "linked_slide": slide,
                "explanation": "Low-power orientation helps establish architecture before moving to high-power cytologic detail.",
            },
        )
        if not question.choices.exists():
            Choice.objects.bulk_create(
                [
                    Choice(question=question, text="Begin with low-power orientation", is_correct=True, sort_order=0),
                    Choice(question=question, text="Only inspect the darkest stained region", sort_order=1),
                    Choice(question=question, text="Skip directly to diagnosis", sort_order=2),
                    Choice(question=question, text="Ignore slide context", sort_order=3),
                ]
            )

        exam, _ = Exam.objects.get_or_create(
            course=course,
            title="Histology foundations quiz",
            defaults={
                "description": "Short demo quiz for the initial platform setup.",
                "duration_minutes": 10,
                "is_published": True,
            },
        )
        exam.questions.add(question)

        self.stdout.write(self.style.SUCCESS("Demo data ready. Users: admin/admin12345, teacher/teacher12345, student/student12345"))

    def _user(self, username, email, role, is_staff=False, is_superuser=False):
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                "email": email,
                "role": role,
                "is_staff": is_staff,
                "is_superuser": is_superuser,
            },
        )
        user.role = role
        user.email = email
        user.is_staff = is_staff or role == User.Role.ADMIN
        user.is_superuser = is_superuser
        if created or not user.has_usable_password():
            user.set_password(f"{username}12345")
        user.save()
        return user
