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

// הגדרת מבנה הנתונים שהרכיב יקבל ויעדכן.
interface IntakeData {
  age?: number | null;
  healthFund?: string;
  functionalLimitations?: string[];
  additionalNotes?: string;
}

interface IntakePhaseProps {
  data: IntakeData;
  onDataUpdate: (data: Partial<IntakeData>) => void;
  onComplete: () => void;
}

// הגדרת מבנה אובייקט השאלה כפי שמצופה מהשרת.
interface Question {
  id: string;
  field: keyof IntakeData;
  type: 'number' | 'select' | 'multiselect' | 'textarea';
  question: string;
  optionsKey?: 'healthFunds' | 'limitationOptions';
  placeholder?: string;
  required?: boolean;
}

interface ChatMessage {
  type: 'question' | 'answer';
  content: React.ReactNode;
}

// הגדרת מבנה הנתונים המלא שצפוי מהשרת.
interface ServerData {
    greeting: string;
    healthFunds: string[];
    limitationOptions: string[];
    questions: Question[];
    summaryLabels: Record<string, string>;
    messages: Record<string, string>;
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
  // הפונקציה כוללת אימות סוגי נתונים כדי למנוע שגיאות.
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch(SERVER_URL);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const apiData: ServerData = await response.json();
        
        // בדיקת אימות סוגי הנתונים
        if (
          !apiData ||
          typeof apiData.greeting !== 'string' ||
          !Array.isArray(apiData.questions) ||
          !Array.isArray(apiData.healthFunds) ||
          !Array.isArray(apiData.limitationOptions) ||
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
        setMessages(prev => [...prev, {
          type: 'question',
          content: serverData.questions[0].question
        }]);
      }, 500);
    }
  }, [loading, serverData, messages]);
  
  // גלילה לתחתית ההודעות
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // טיפול במעבר לשאלה הבאה
  const handleNext = () => {
    if (!serverData) return;

    const currentQuestion = serverData.questions[currentStep];
    let answerContent = '';

    switch (currentQuestion.field) {
      case 'age':
        answerContent = data.age ? `${data.age} שנה` : '';
        break;
      case 'healthFund':
        answerContent = data.healthFund || '';
        break;
      case 'functionalLimitations':
        answerContent = data.functionalLimitations && data.functionalLimitations.length > 0 
          ? data.functionalLimitations.join(', ') 
          : serverData.messages.noLimitations;
        break;
      case 'additionalNotes':
        answerContent = data.additionalNotes || serverData.messages.noAdditionalNotes;
        break;
    }

    if (answerContent) {
      setMessages(prev => [...prev, { type: 'answer', content: answerContent }]);
    }

    if (currentStep < serverData.questions.length - 1) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          type: 'question',
          content: serverData.questions[currentStep + 1].question
        }]);
        setCurrentStep(currentStep + 1);
      }, 500);
    } else {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          type: 'question',
          content: (
            <div className="space-y-4 text-right">
              <p className="font-semibold">{serverData.messages.summaryIntro}</p>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <p><strong>{serverData.summaryLabels.age}:</strong> {data.age}</p>
                <p><strong>{serverData.summaryLabels.healthFund}:</strong> {data.healthFund}</p>
                <p><strong>{serverData.summaryLabels.functionalLimitations}:</strong> {data.functionalLimitations && data.functionalLimitations.length > 0 ? data.functionalLimitations.join(', ') : serverData.messages.noLimitations}</p>
                {data.additionalNotes && <p><strong>{serverData.summaryLabels.additionalNotes}:</strong> {data.additionalNotes}</p>}
              </div>
              <p>{serverData.messages.confirm}</p>
            </div>
          )
        }]);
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
      if (currentQuestion.type === 'select') return value !== null && value !== undefined && value !== '';
    }
    
    // אם השאלה לא חובה, תמיד ניתן להמשיך
    return true;
  };
  
  if (loading) {
    return <div className="p-4 text-center">טוען...</div>;
  }
  
  if (error) {
    return <div className="p-4 text-center text-red-500">{error}</div>;
  }

  // רינדור הקומפוננטה המתאימה לשאלה הנוכחית
  const renderQuestionComponent = (question: Question) => {
    const options = question.optionsKey ? serverData?.[question.optionsKey] : [];

    switch (question.type) {
      case 'number':
        return (
          <Input
            type="number"
            placeholder={question.placeholder}
            value={data.age || ''}
            onChange={(e) => onDataUpdate({ age: parseInt(e.target.value) || null })}
            className="text-right"
          />
        );
      case 'select':
        return (
          <Select
            value={data.healthFund || ''}
            onValueChange={(value) => onDataUpdate({ healthFund: value })}
          >
            <SelectTrigger className="text-right">
              <SelectValue placeholder={question.placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options?.map(option => (
                <SelectItem key={option} value={option}>{option}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'multiselect':
        return (
          <div className="space-y-3">
            {options?.map(option => (
              <div key={option} className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                  id={option}
                  checked={data.functionalLimitations?.includes(option)}
                  onCheckedChange={(checked) => {
                    const currentValues = data.functionalLimitations || [];
                    if (checked) {
                      onDataUpdate({
                        functionalLimitations: [...currentValues, option]
                      });
                    } else {
                      onDataUpdate({
                        functionalLimitations: currentValues.filter(l => l !== option)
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
            value={data.additionalNotes || ''}
            onChange={(e) => onDataUpdate({ additionalNotes: e.target.value })}
            className="text-right"
            rows={4}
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
                onClick={onComplete}
                className="bg-green-600 hover:bg-green-700 w-full"
              >
                עבור לשלב הבא
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
