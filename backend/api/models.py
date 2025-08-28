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

class IntakeQuestion(models.Model):
    """Model for storing intake questions"""
    field = models.CharField(max_length=50, unique=True)
    type = models.CharField(max_length=20, choices=[
        ('number', 'מספר'),
        ('select', 'בחירה יחידה'),
        ('multiselect', 'בחירה מרובה'),
        ('textarea', 'אזור טקסט')
    ])
    question = models.TextField()
    placeholder = models.TextField(blank=True)
    required = models.BooleanField(default=False)
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order']

class IntakeOption(models.Model):
    """Model for storing options for select/multiselect questions"""
    question = models.ForeignKey(IntakeQuestion, on_delete=models.CASCADE, related_name='options')
    value = models.CharField(max_length=200)
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order']

class IntakeConfiguration(models.Model):
    """Model for storing intake configuration like greeting, labels, and messages"""
    key = models.CharField(max_length=100, unique=True)
    value = models.JSONField()
    
    class Meta:
        verbose_name = "Intake Configuration"
        verbose_name_plural = "Intake Configurations"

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

class NewIntakeConfiguration(models.Model):
    """
    New model to store the entire intake configuration JSON as a single entry.
    This model is added to avoid changing existing models.
    """
    key = models.CharField(max_length=100, unique=True, default='default_config')
    config_data = models.JSONField(help_text="The main JSON configuration data for the intake form.")

    def __str__(self):
        return self.key
