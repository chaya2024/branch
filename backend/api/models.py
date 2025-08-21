from django.db import models

# Placeholder models for future implementation
class IntakeSession(models.Model):
    """Model for storing intake session data"""
    session_id = models.CharField(max_length=100, unique=True)
    age = models.IntegerField(null=True, blank=True)
    health_fund = models.CharField(max_length=50, blank=True)
    functional_limitations = models.JSONField(default=list)
    additional_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Task(models.Model):
    """Model for storing task definitions"""
    task_id = models.CharField(max_length=100, unique=True)
    title = models.CharField(max_length=200)
    instructions = models.TextField()
    checklist = models.JSONField(default=list)
    contact_info = models.JSONField(default=dict)
    dependencies = models.JSONField(default=list)
    
class UserTaskStatus(models.Model):
    """Model for tracking user task completion status"""
    session_id = models.CharField(max_length=100)
    task_id = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=[
        ('available', 'זמין'),
        ('blocked', 'חסום'),
        ('done', 'הושלם')
    ])
    completed_at = models.DateTimeField(null=True, blank=True)
    uploaded_files = models.JSONField(default=list)