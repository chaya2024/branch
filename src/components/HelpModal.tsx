import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Bot, Phone, Mail } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskId: string;
}

export function HelpModal({ open, onOpenChange, taskId }: HelpModalProps) {
  const getHelpContent = (taskId: string) => {
    // Stubbed help responses
    const helpResponses: Record<string, string> = {
      'health-assessment': 'לקביעת תור לרופא המשפחה, צור קשר עם קופת החולים שלך דרך האפליקציה או בטלפון. הכן מראש רשימה של כל התרופות שאתה נוטל ותיעוד רפואי רלוונטי.',
      'disability-application': 'להגשת בקשה לוועדת נכות, פנה לסניף הביטוח הלאומי הקרוב או השתמש באתר האינטרנט. תזדקק לתיעוד רפואי מפורט ולטופס הבקשה הממולא.',
      'benefits-claim': 'לתביעת קצבאות, המתן לקבלת החלטת וועדת הנכות ולאחר מכן פנה למחלקת הקצבאות. ניתן להגיש תביעה גם באינטרנט דרך האתר של הביטוח הלאומי.'
    };

    return helpResponses[taskId] || 'מצטערים, אין מידע זמין עבור משימה זו כרגע.';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 space-x-reverse text-right">
            <Bot className="w-5 h-5" />
            <span>עזרה ותמיכה</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-right text-sm leading-relaxed">
              {getHelpContent(taskId)}
            </p>
          </div>
          
          <div className="border-t pt-4">
            <h4 className="font-semibold mb-3 text-right">דרכי יצירת קשר נוספות:</h4>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2 space-x-reverse text-sm">
                <Phone className="w-4 h-4 text-blue-600" />
                <span>קו חם: 1-800-RIGHTLY</span>
              </div>
              
              <div className="flex items-center space-x-2 space-x-reverse text-sm">
                <Mail className="w-4 h-4 text-blue-600" />
                <span>support@rightly.co.il</span>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-4">
            <Button onClick={() => onOpenChange(false)} className="bg-indigo-600 hover:bg-indigo-700">
              הבנתי
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}