from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("slides", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="TeachingPoint",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=180)),
                ("description", models.TextField(blank=True)),
                ("diagnosis_note", models.TextField(blank=True)),
                ("x", models.FloatField(help_text="Viewport center x coordinate")),
                ("y", models.FloatField(help_text="Viewport center y coordinate")),
                ("width", models.FloatField(default=0.2, help_text="Region width in viewport coordinates")),
                ("height", models.FloatField(default=0.15, help_text="Region height in viewport coordinates")),
                ("zoom", models.FloatField(default=3)),
                ("sort_order", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("created_by", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, to=settings.AUTH_USER_MODEL)),
                ("slide", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="teaching_points", to="slides.digitalslide")),
            ],
            options={"ordering": ["sort_order", "id"]},
        ),
    ]
