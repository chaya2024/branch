from django.urls import path
from . import views

urlpatterns = [
    path('intake/', views.intake_endpoint, name='intake'),
    path('actions/', views.actions_endpoint, name='actions'),
    path('packages/', views.packages_endpoint, name='packages'),
    path('ai/help/', views.ai_help_endpoint, name='ai_help'),
]