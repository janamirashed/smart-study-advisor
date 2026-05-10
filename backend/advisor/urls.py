from django.urls import path

from advisor import views

url_patterns = [
    path('courses/', views.list_courses),
    path('recommend/prolog/', views.recommend_prolog)
]