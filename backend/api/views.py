from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json

@csrf_exempt
@require_http_methods(["GET", "POST"])
def intake_endpoint(request):
    """Stub endpoint for intake data processing"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            # Stub processing - in real implementation would save to database
            return JsonResponse({
                'success': True,
                'message': 'נתוני הקליטה נשמרו בהצלחה',
                'next_phase': 'actions'
            })
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'error': 'Invalid JSON'}, status=400)
    
    # GET request - return sample intake questions/structure
    return JsonResponse({
        'questions': [
            {
                'id': 'age',
                'type': 'number',
                'question': 'מה הגיל שלך?',
                'required': True
            },
            {
                'id': 'health_fund',
                'type': 'select',
                'question': 'באיזה קופת חולים אתה מבוטח?',
                'options': ['כללית', 'מכבי', 'מאוחדת', 'לאומית'],
                'required': True
            },
            {
                'id': 'functional_limitations',
                'type': 'checkbox',
                'question': 'האם יש לך מגבלות תפקודיות?',
                'options': [
                    'מוגבלות פיזית',
                    'מוגבלות קוגניטיבית', 
                    'מוגבלות חושית',
                    'מוגבלות נפשית',
                    'מחלה כרונית',
                    'אחר'
                ],
                'required': False
            }
        ]
    })

@csrf_exempt
@require_http_methods(["GET", "POST"])
def actions_endpoint(request):
    """Stub endpoint for actions/tasks management"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            task_id = data.get('task_id')
            action = data.get('action')  # 'complete', 'need_help', etc.
            
            return JsonResponse({
                'success': True,
                'message': f'פעולה {action} בוצעה עבור משימה {task_id}',
                'updated_task': {
                    'id': task_id,
                    'status': 'completed' if action == 'complete' else 'pending'
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'error': 'Invalid JSON'}, status=400)
    
    # GET request - return available tasks
    return JsonResponse({
        'tasks': [
            {
                'id': 'health-assessment',
                'title': 'הערכת מצב בריאותי',
                'status': 'available',
                'instructions': 'קבע תור לרופא המשפחה להערכת המצב הבריאותי',
                'checklist': [
                    'קביעת תור לרופא המשפחה',
                    'הכנת רשימת תרופות עדכנית',
                    'איסוף תיעוד רפואי קודם'
                ],
                'contact': {
                    'name': 'מוקד קופת החולים',
                    'phone': '*2700',
                    'hours': 'ראשון-חמישי 8:00-17:00'
                }
            },
            {
                'id': 'disability-application',
                'title': 'הגשת בקשה לוועדת נכות',
                'status': 'blocked',
                'dependencies': ['health-assessment'],
                'instructions': 'הגש בקשה לוועדת הנכות במוסד לביטוח לאומי',
                'checklist': [
                    'מילוי טופס בקשה לוועדת נכות',
                    'איסוף תיעוד רפואי נדרש',
                    'הגשת הבקשה במוסד לביטוח לאומי'
                ],
                'contact': {
                    'name': 'מוסד לביטוח לאומי',
                    'phone': '*6050',
                    'hours': 'ראשון-חמישי 8:00-16:00'
                }
            }
        ]
    })

@csrf_exempt
@require_http_methods(["GET", "POST"])
def packages_endpoint(request):
    """Stub endpoint for package generation"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            action = data.get('action')  # 'generate_checklist', 'download_package'
            
            return JsonResponse({
                'success': True,
                'message': f'פעולה {action} בוצעה בהצלחה',
                'download_url': f'/api/download/{action}' if action == 'download_package' else None
            })
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'error': 'Invalid JSON'}, status=400)
    
    # GET request - return package summary
    return JsonResponse({
        'package': {
            'forms': [
                {
                    'id': 'disability-form',
                    'name': 'טופס בקשה לוועדת נכות',
                    'description': 'טופס מס׳ 106',
                    'status': 'נדרש'
                }
            ],
            'documents': [
                {
                    'name': 'תעודת זהות',
                    'status': 'הועלה',
                    'upload_date': '2025-01-15'
                }
            ],
            'organizations': [
                {
                    'name': 'מוסד לביטוח לאומי',
                    'department': 'מחלקת נכויות',
                    'contact': '*6050',
                    'status': 'הגשה נדרשת'
                }
            ]
        }
    })

@csrf_exempt
@require_http_methods(["POST"])
def ai_help_endpoint(request):
    """Stub endpoint for AI help responses"""
    try:
        data = json.loads(request.body)
        task_id = data.get('task_id')
        question = data.get('question', '')
        
        # Stub AI responses
        help_responses = {
            'health-assessment': 'לקביעת תור לרופא המשפחה, צור קשר עם קופת החולים שלך דרך האפליקציה או בטלפון. הכן מראש רשימה של כל התרופות שאתה נוטל.',
            'disability-application': 'להגשת בקשה לוועדת נכות, פנה לסניף הביטוח הלאומי הקרוב או השתמש באתר האינטרנט. תזדקק לתיעוד רפואי מפורט.',
            'benefits-claim': 'לתביעת קצבאות, המתן לקבלת החלטת וועדת הנכות ולאחר מכן פנה למחלקת הקצבאות.'
        }
        
        response_text = help_responses.get(task_id, 'מצטערים, אין מידע זמין עבור משימה זו כרגע.')
        
        return JsonResponse({
            'success': True,
            'response': response_text,
            'additional_resources': [
                {
                    'title': 'מדריך מפורט באתר הביטוח הלאומי',
                    'url': 'https://www.btl.gov.il'
                },
                {
                    'title': 'פורום תמיכה קהילתי',
                    'url': 'https://forum.rightly.co.il'
                }
            ]
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'error': 'Invalid JSON'}, status=400)