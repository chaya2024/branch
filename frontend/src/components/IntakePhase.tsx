import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MessageCircle } from 'lucide-react';

// מבנה דינמי לנתונים - יוגדר על פי ה-JSON מהשרת
interface DynamicIntakeData {
  [key: string]: any;
}

interface IntakePhaseProps {
  data: DynamicIntakeData;
  onDataUpdate: (data: Partial<DynamicIntakeData>) => void;
  onComplete: () => void;
}

// הגדרת מבנה אובייקט השאלה כפי שמצופה מהשרת.
interface Question {
  id: string;
  field: string; // שינוי מ-keyof IntakeData ל-string כדי לאפשר שדות דינמיים
  type: 'number' | 'select' | 'multiselect' | 'textarea' | 'text';
  question: string;
  options?: string[]; // אפשרות ישירה לאפשרויות במקום optionsKey
  optionsKey?: string; // עדיין תומך ב-optionsKey לשאלות שמשתמשות במאגר מרכזי
  placeholder?: string;
  required?: boolean;
}

interface ChatMessage {
  type: 'question' | 'answer';
  content: React.ReactNode;
}

// הגדרת מבנה הנתונים המלא שצפוי מהשרת - דינמי יותר
interface ServerData {
    greeting: string;
    questions: Question[];
    summaryLabels: Record<string, string>;
    messages: Record<string, string>;
    // מאגרי אפשרויות דינמיים - לא מוגבלים לשמות ספציפיים
    options?: Record<string, string[]>;
}

const SERVER_URL = ' http://127.0.0.1:8000/api/intake';

export function IntakePhase({ data, onDataUpdate, onComplete }: IntakePhaseProps) {
  const [serverData, setServerData] = useState<ServerData | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // קריאה לשרת לשליפת השאלות.
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch(SERVER_URL);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const apiData: ServerData = await response.json();
        
        // בדיקת אימות סוגי הנתונים - גמישה יותר
        if (
          !apiData ||
          typeof apiData.greeting !== 'string' ||
          !Array.isArray(apiData.questions) ||
          typeof apiData.summaryLabels !== 'object' ||
          typeof apiData.messages !== 'object'
        ) {
          throw new Error('Server data is not in the expected format.');
        }

        setServerData(apiData);
        
        setMessages([{
          type: 'question',
          content: apiData.greeting
        }]);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch questions:", err);
        setError("אירעה שגיאה בטעינת הנתונים או שהנתונים אינם במבנה הנכון.");
        setLoading(false);
      }
    };
    
    fetchQuestions();
  }, []);

  // Use a second useEffect to add the first question after greeting is set.
  useEffect(() => {
    if (!loading && serverData && messages.length === 1) {
      setTimeout(() => {
        setMessages((prev: ChatMessage[]) => [
          ...prev,
          {
            type: 'question',
            content: serverData.questions[0].question
          }
        ]);
      }, 500);
    }
  }, [loading, serverData, messages]);
  
  // גלילה לתחתית ההודעות
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // פונקציה לקבלת האפשרויות לשאלה
  const getOptionsForQuestion = (question: Question): string[] => {
    // אם יש אפשרויות ישירות בשאלה
    if (question.options && Array.isArray(question.options)) {
      return question.options;
    }
    
    // אם יש optionsKey, נחפש במאגר המרכזי
    if (question.optionsKey && serverData) {
      // נחפש ב-options (המבנה החדש)
      if (serverData.options && serverData.options[question.optionsKey]) {
        return serverData.options[question.optionsKey];
      }
      
      // נחפש ישירות ב-serverData (המבנה הישן - תאימות לאחור)
      const directValue = serverData[question.optionsKey as keyof ServerData];
      if (directValue && Array.isArray(directValue)) {
        return directValue as unknown as string[];
      }
    }
    
    return [];
  };

  // טיפול במעבר לשאלה הבאה
  const handleNext = () => {
    if (!serverData) return;

    const currentQuestion = serverData.questions[currentStep];
    let answerContent = '';

    const fieldValue = data[currentQuestion.field];

    switch (currentQuestion.type) {
      case 'number':
        answerContent = fieldValue ? `${fieldValue} שנה` : '';
        break;
      case 'select':
        answerContent = fieldValue || '';
        break;
      case 'multiselect':
        if (Array.isArray(fieldValue) && fieldValue.length > 0) {
          answerContent = fieldValue.join(', ');
        } else {
          answerContent = serverData.messages.noLimitations || 'אין הגבלות';
        }
        break;
      case 'textarea':
      case 'text':
        answerContent = fieldValue || (serverData.messages.noAdditionalNotes || 'אין הערות נוספות');
        break;
      default:
        answerContent = fieldValue || '';
    }

    if (answerContent) {
      setMessages(prev => [...prev, { type: 'answer', content: answerContent }]);
    }

    if (currentStep < serverData.questions.length - 1) {
      setTimeout(() => {
        setMessages((prev: ChatMessage[]) => [
          ...prev,
          {
            type: 'question',
            content: serverData.questions[currentStep + 1].question
          }
        ]);
        setCurrentStep((prevStep: number) => prevStep + 1);
      }, 500);
    } else {
      // הגענו לסיכום - מעדכנים את currentStep כדי שלא נחזור לכאן שוב
      setCurrentStep(serverData.questions.length);
      setTimeout(() => {
        setMessages((prev: ChatMessage[]) => [
          ...prev,
          {
            type: 'question',
            content: (
              <div className="space-y-4 text-right">
                <p className="font-semibold">{serverData.messages.summaryIntro || 'סיכום הנתונים:'}</p>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  {serverData.questions.map((question: Question) => {
                    const fieldValue = data[question.field];
                    const label = serverData.summaryLabels[question.field] || question.field;

                    let displayValue = '';
                    if (Array.isArray(fieldValue)) {
                      displayValue = fieldValue.length > 0 ? fieldValue.join(', ') : (serverData.messages.noLimitations || 'אין');
                    } else {
                      displayValue = fieldValue || (serverData.messages.noAdditionalNotes || 'אין');
                    }

                    return (
                      <p key={question.field}>
                        <strong>{label}:</strong> {displayValue}
                      </p>
                    );
                  })}
                </div>
                <p>{serverData.messages.confirm || 'האם הנתונים נכונים?'}</p>
              </div>
            )
          }
        ]);
      }, 500);
    }
  };

  // בדיקה האם המשתמש יכול להמשיך לשאלה הבאה.
  const canProceed = () => {
    if (!serverData) return false;
    if (currentStep >= serverData.questions.length) return true;
    
    const currentQuestion = serverData.questions[currentStep];
    const value: any = data[currentQuestion.field];

    if (currentQuestion.required) {
      if (currentQuestion.type === 'number') return value !== null && value !== undefined && value > 0;
      if (currentQuestion.type === 'select' || currentQuestion.type === 'text') return value !== null && value !== undefined && value !== '';
      if (currentQuestion.type === 'multiselect') return Array.isArray(value) && value.length > 0;
      if (currentQuestion.type === 'textarea') return value !== null && value !== undefined && value.trim() !== '';
    }
    
    // אם השאלה לא חובה, תמיד ניתן להמשיך
    return true;
  };
  
  // פונקציה לשליחת בקשת POST לשרת
  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/intake/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (result.success) {
        localStorage.setItem('session_id', result.session_id);
        onComplete(); // עבור לשלב הבא במקרה של הצלחה
      } else {
        setError(result.error || 'שגיאה בשליחת הנתונים');
      }
    } catch (e) {
      setError('שגיאת רשת');
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="p-4 text-center">טוען...</div>;
  }
  
  if (error) {
    return <div className="p-4 text-center text-red-500">{error}</div>;
  }

  // רינדור הקומפוננטה המתאימה לשאלה הנוכחית
  const renderQuestionComponent = (question: Question) => {
    const options = getOptionsForQuestion(question);
    const fieldValue = data[question.field];

    switch (question.type) {
      case 'number':
        return (
          <Input
            type="number"
            placeholder={question.placeholder}
            value={fieldValue || ''}
            onChange={(e) => onDataUpdate({ [question.field]: parseInt(e.target.value) || null })}
            className="text-right"
          />
        );
      case 'select':
        return (
          <Select
            value={fieldValue || ''}
            onValueChange={(value) => onDataUpdate({ [question.field]: value })}
          >
            <SelectTrigger className="text-right">
              <SelectValue placeholder={question.placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map(option => (
                <SelectItem key={option} value={option}>{option}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'multiselect':
        return (
          <div className="space-y-3">
            {options.map(option => (
              <div key={option} className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                  id={option}
                  checked={Array.isArray(fieldValue) && fieldValue.includes(option)}
                  onCheckedChange={(checked) => {
                    const currentValues = Array.isArray(fieldValue) ? fieldValue : [];
                    if (checked) {
                      onDataUpdate({
                        [question.field]: [...currentValues, option]
                      });
                    } else {
                      onDataUpdate({
                        [question.field]: currentValues.filter(l => l !== option)
                      });
                    }
                  }}
                />
                <label htmlFor={option} className="text-sm font-medium">
                  {option}
                </label>
              </div>
            ))}
          </div>
        );
      case 'textarea':
        return (
          <Textarea
            placeholder={question.placeholder}
            value={fieldValue || ''}
            onChange={(e) => onDataUpdate({ [question.field]: e.target.value })}
            className="text-right"
            rows={4}
          />
        );
      case 'text':
        return (
          <Input
            type="text"
            placeholder={question.placeholder}
            value={fieldValue || ''}
            onChange={(e) => onDataUpdate({ [question.field]: e.target.value })}
            className="text-right"
          />
        );
      default:
        return null;
    }
  };
  
  if (!serverData) return null; // לוודא שהנתונים קיימים לפני הרנדור

  return (
    <div className="max-w-4xl mx-auto font-sans text-right">
      <Card className="h-[600px] flex flex-col">
        <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-t-lg">
          <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
            <MessageCircle className="w-6 h-6" />
            <span>קליטת מידע אישי</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-4">
          <div className="flex-1 overflow-y-auto space-y-4 p-2">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.type === 'question' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-lg ${
                    message.type === 'question'
                      ? 'bg-gray-100 text-gray-800'
                      : 'bg-indigo-500 text-white'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="border-t p-4 flex justify-between">
            {currentStep < serverData.questions.length ? (
              <div className="w-full flex flex-col space-y-4">
                <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
                  {renderQuestionComponent(serverData.questions[currentStep])}
                </div>
                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="bg-indigo-600 hover:bg-indigo-700 w-full"
                >
                  המשך
                </Button>
              </div>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 w-full"
              >
                {loading ? 'שולח...' : 'עבור לשלב הבא'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

