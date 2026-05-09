from rest_framework import serializers

from advisor.models import Topic, Course


class StudentInputSerializer(serializers.Serializer):
    completed_courses = serializers.ListField(child=serializers.CharField())
    difficulty_preference = serializers.ChoiceField(choices=['easy', 'medium', 'hard'])
    interests = serializers.ListField(child=serializers.CharField())


class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = ['id', 'diplay_name']

class PrerequisiteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['prolog_id', 'code', 'name']

class CourseSerializer(serializers.ModelSerializer):
    topic = TopicSerializer()
    prerequisites = PrerequisiteSerializer(many=True)
    class Meta:
        model = Course
        fields = [
            'prolog_id',
            'code',
            'name',
            'year',
            'semester',
            'credit_hrs',
            'difficulty',
            'is_elective',
            'topic',
            'prerequisites'
        ]