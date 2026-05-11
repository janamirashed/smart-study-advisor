from rest_framework.decorators import api_view
from rest_framework.response import Response

from advisor.models import Course
from advisor.serializers import CourseSerializer, StudentInputSerializer
from advisor.services.ai_service import get_ai_recommendations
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
    exact_match = True
    try:
        prolog_ids = get_prolog_recommendations(
            completed_courses=data['completed_courses'],
            difficulty=data['difficulty_preference'],
            interests=data['interests'],
            rule='all_recommendations'
        )
    except RuntimeError as e:
        return Response({'error': str(e)}, status=500)

    if not prolog_ids:
        exact_match = False
        try:
            prolog_ids = get_prolog_recommendations(
            completed_courses=data['completed_courses'],
            difficulty=data['difficulty_preference'],
            interests=data['interests'],
            rule='topic_recommendations'
        )
        except RuntimeError as e:
            return Response({'error': str(e)}, status=500)

    if not prolog_ids:
        try:
            prolog_ids = get_prolog_recommendations(
            completed_courses=data['completed_courses'],
            difficulty=data['difficulty_preference'],
            interests=data['interests'],
            rule='can_unlock'
        )
        except RuntimeError as e:
            return Response({'error': str(e)}, status=500)

    if not prolog_ids:
        return Response({'recommendations': [], 'exact_match': exact_match})

    # found matching courses
    courses = Course.objects.filter(
        prolog_id__in=prolog_ids
    ).prefetch_related('prerequisites', 'topic')

    return Response({
        'recommendations': CourseSerializer(courses, many=True).data,
        'exact_match': exact_match
    })

@api_view(['POST'])
def recommend_ai(request):
    serializer = StudentInputSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=400)
    data = serializer.validated_data
    try:
        recommendations = get_ai_recommendations(
            completed_courses=data['completed_courses'],
            difficulty=data['difficulty_preference'],
            interests=data['interests']
        )
    except RuntimeError as e:
        return Response({'error': str(e)}, status=500)

    return Response({
        'recommendations': recommendations
    })