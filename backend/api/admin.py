from django.contrib import admin
from .models import IntakeSession, Task, UserTaskStatus

@admin.register(IntakeSession)
class IntakeSessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'created_at', 'intake_data'] 
    list_filter = ['created_at']  # אפשר לסנן לפי תאריך יצירה
    search_fields = []  # אפשר להוסיף חיפוש לפי id אם תרצי

@admin.register(Task) 
class TaskAdmin(admin.ModelAdmin):
    list_display = ['task_id', 'title']
    search_fields = ['task_id', 'title']

@admin.register(UserTaskStatus)
class UserTaskStatusAdmin(admin.ModelAdmin):
    list_display = ['session_id', 'task_id', 'status', 'completed_at']
    list_filter = ['status', 'completed_at']
    search_fields = ['session_id', 'task_id']

from django.contrib import admin
from .models import NewIntakeConfiguration

@admin.register(NewIntakeConfiguration)
class NewIntakeConfigurationAdmin(admin.ModelAdmin):
    list_display = ('key',)