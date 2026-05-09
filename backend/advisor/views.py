from rest_framework.decorators import api_view
from rest_framework.response import Response

from advisor.models import Course
from advisor.serializers import CourseSerializer, StudentInputSerializer
from advisor.services.prolog_service import get_prolog_recommendations


# Create your views here.
@api_view(['GET'])
def list_courses(request):
    courses = Course.objects.all()
    serializer = CourseSerializer(courses, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def recommend_prolog(request):
    serializer = StudentInputSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=400)
    data = serializer.validated_data
    prolog_ids = get_prolog_recommendations(
        completed_courses=data['completed_courses'],
        difficulty=data['difficulty_preference'],
        interests=data['interests']
    )
