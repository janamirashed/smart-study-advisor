import re

from django.core.management import BaseCommand
from pathlib import Path

from advisor.models import Topic, Course


class Command(BaseCommand):
    def handle(self, *args, **options):
        BASE_DIR = Path(__file__).resolve().parents[4]
        pl_path = BASE_DIR / 'prolog' / 'knowledge_base.pl'

        with open(pl_path, 'r') as f:
            content = f.read()

        # topics
        topic_pattern = re.compile(
            r"topic_name\(\s*(\w+),\s*'([^']+)'\s*\)"
        )
        for match in topic_pattern.finditer(content):
            topic_id, display_name = match.groups()
            Topic.objects.update_or_create(
                id=topic_id,
                defaults={'display_name': display_name}
            )
        self.stdout.write('Topics seeded')

        # courses
        courses_data = {}
        course_pattern = re.compile(
            r"course\(\s*(\w+),\s*'([^']+)',\s*'([^']+)',\s*(\d+),\s*(\w+),\s*(\d+),\s*(\w+),\s*(\w+)\s*\)"
        )
        for match in course_pattern.finditer(content):
            prolog_id, code, name, year, semester, credit_hrs, difficulty, topic_id = match.groups()
            year = int(year)
            is_elective = (year == 5)
            topic = Topic.objects.get(id=topic_id)

            course, _ = Course.objects.update_or_create(
                prolog_id=prolog_id,
                defaults={
                    'code': code,
                    'name': name,
                    'year': year,
                    'semester': semester,
                    'credit_hrs': credit_hrs,
                    'difficulty': difficulty,
                    'topic': topic
                }
            )
            courses_data[prolog_id] = course
        self.stdout.write('Courses seeded')

        # prerequisites
        prerequisite_pattern = re.compile(
            r"prerequisite\(\s*(\w+),\s*(\w+)\s*\)"
        )
        for match in prerequisite_pattern.finditer(content):
            course_id, prerequisite_id = match.groups()
            if course_id in courses_data and prerequisite_id in courses_data:
                courses_data[course_id].prerequisites.add(courses_data[prerequisite_id])

        self.stdout.write('Prerequisites seeded')
        self.stdout.write(self.style.SUCCESS('Seed done!'))