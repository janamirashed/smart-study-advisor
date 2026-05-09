from django.db import models

# Create your models here.
class Topic(models.Model):
    id = models.CharField(max_length=50, primary_key=True)
    display_name = models.CharField(max_length=100)
    def __str__(self):
        return self.display_name

class Course(models.Model):
    SEMESTER_CHOICES = [
        ('fall', 'Fall'),
        ('spring', 'Spring'),
        ('summer', 'Summer')
    ]
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard')
    ]
    prolog_id = models.CharField(max_length=20, primary_key=True)
    code = models.CharField(max_length=30)
    name = models.CharField(max_length=150)

    year = models.IntegerField()
    semester = models.CharField(max_length=10, choices=SEMESTER_CHOICES, blank=True)
    credit_hrs = models.IntegerField()
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES)
    is_elective = models.BooleanField(default=False)

    topic = models.ForeignKey(
        Topic,
        on_delete=models.SET_NULL,
        null=True,
        related_name='courses'
    )

    prerequisites = models.ManyToManyField(
        'self',
        symmetrical=False,
        blank=True,
        related_name='required_for'
    )

    def __str__(self):
        return f"{self.code} - {self.name}"
