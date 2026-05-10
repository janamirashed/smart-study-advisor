from django.urls import path

from advisor import views

urlpatterns = [
    path('courses/', views.list_courses),
    path('recommend/prolog/', views.recommend_prolog),
    path('recommend/ai/', views.recommend_ai)
]