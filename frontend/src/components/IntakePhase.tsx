import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Checkbox } from './ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { IntakeData } from '../App';
import { MessageCircle, User, Heart, AlertCircle } from 'lucide-react';

interface IntakePhaseProps {
  data: IntakeData;
  onDataUpdate: (data: Partial<IntakeData>) => void;
  onComplete: () => void;
}

interface ChatMessage {
  type: 'question' | 'answer';
  content: React.ReactNode;
  field?: keyof IntakeData;
}

export function IntakePhase({ data, onDataUpdate, onComplete }: IntakePhaseProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      type: 'question',
      content: 'שלום! אני כאן לעזור לך לקבל את הזכויות שמגיעות לך. בואו נתחיל עם כמה שאלות בסיסיות.'
    }
  ]);

  const healthFunds = [
    'כללית',
    'מכבי',
    'מאוחדת',
    'לאומית'
  ];

  const limitationOptions = [
    'מוגבלות פיזית',
    'מוגבלות קוגניטיבית',
    'מוגבלות חושית',
    'מוגבלות נפשית',
    'מחלה כרונית',
    'אחר'
  ];

  const questions = [
    {
      question: 'מה הגיל שלך?',
      field: 'age' as keyof IntakeData,
      component: (
        <div className="space-y-4">
          <Input
            type="number"
            placeholder="הכנס גיל"
            value={data.age || ''}
            onChange={(e) => onDataUpdate({ age: parseInt(e.target.value) || null })}
            className="text-right"
          />
        </div>
      )
    },
    {
      question: 'באיזה קופת חולים אתה מבוטח?',
      field: 'healthFund' as keyof IntakeData,
      component: (
        <Select value={data.healthFund} onValueChange={(value) => onDataUpdate({ healthFund: value })}>
          <SelectTrigger className="text-right">
            <SelectValue placeholder="בחר קופת חולים" />
          </SelectTrigger>
          <SelectContent>
            {healthFunds.map(fund => (
              <SelectItem key={fund} value={fund}>{fund}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    },
    {
      question: 'האם יש לך מגבלות תפקודיות? (ניתן לבחור מספר אפשרויות)',
      field: 'functionalLimitations' as keyof IntakeData,
      component: (
        <div className="space-y-3">
          {limitationOptions.map(limitation => (
            <div key={limitation} className="flex items-center space-x-2 space-x-reverse">
              <Checkbox
                id={limitation}
                checked={data.functionalLimitations.includes(limitation)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    onDataUpdate({
                      functionalLimitations: [...data.functionalLimitations, limitation]
                    });
                  } else {
                    onDataUpdate({
                      functionalLimitations: data.functionalLimitations.filter(l => l !== limitation)
                    });
                  }
                }}
              />
              <label htmlFor={limitation} className="text-sm font-medium">
                {limitation}
              </label>
            </div>
          ))}
        </div>
      )
    },
    {
      question: 'האם יש משהו נוסף שחשוב לך לציין?',
      field: 'additionalNotes' as keyof IntakeData,
      component: (
        <Textarea
          placeholder="הוסף הערות נוספות..."
          value={data.additionalNotes}
          onChange={(e) => onDataUpdate({ additionalNotes: e.target.value })}
          className="text-right"
          rows={4}
        />
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < questions.length) {
      const currentQuestion = questions[currentStep];
      
      // Add answer message
      let answerContent = '';
      if (currentQuestion.field === 'age') {
        answerContent = data.age ? `גיל ${data.age}` : '';
      } else if (currentQuestion.field === 'healthFund') {
        answerContent = data.healthFund;
      } else if (currentQuestion.field === 'functionalLimitations') {
        answerContent = data.functionalLimitations.length > 0 
          ? data.functionalLimitations.join(', ') 
          : 'ללא מגבלות מיוחדות';
      } else if (currentQuestion.field === 'additionalNotes') {
        answerContent = data.additionalNotes || 'ללא הערות נוספות';
      }

      if (answerContent) {
        setMessages(prev => [...prev, { type: 'answer', content: answerContent }]);
      }

      if (currentStep < questions.length - 1) {
        setTimeout(() => {
          setMessages(prev => [...prev, {
            type: 'question',
            content: questions[currentStep + 1].question
          }]);
          setCurrentStep(currentStep + 1);
        }, 500);
      } else {
        // Show summary
        setTimeout(() => {
          setMessages(prev => [...prev, {
            type: 'question',
            content: (
              <div className="space-y-4">
                <p className="font-semibold">סיכום המידע שנאסף:</p>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-right">
                  <p><strong>גיל:</strong> {data.age}</p>
                  <p><strong>קופת חולים:</strong> {data.healthFund}</p>
                  <p><strong>מגבלות תפקודיות:</strong> {data.functionalLimitations.length > 0 ? data.functionalLimitations.join(', ') : 'ללא'}</p>
                  {data.additionalNotes && <p><strong>הערות:</strong> {data.additionalNotes}</p>}
                </div>
                <p>האם המידע נכון? אם כן, נוכל לעבור לשלב הבא.</p>
              </div>
            )
          }]);
        }, 500);
      }
    }
  };

  const canProceed = () => {
    if (currentStep >= questions.length) return true;
    
    const currentQuestion = questions[currentStep];
    if (currentQuestion.field === 'age') return data.age !== null;
    if (currentQuestion.field === 'healthFund') return data.healthFund !== '';
    if (currentQuestion.field === 'functionalLimitations') return true; // Optional
    if (currentQuestion.field === 'additionalNotes') return true; // Optional
    
    return false;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="h-[600px] flex flex-col">
        <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
          <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
            <MessageCircle className="w-6 h-6" />
            <span>קליטת מידע אישי</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 p-4">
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
            
            {currentStep < questions.length && (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
                {questions[currentStep].component}
              </div>
            )}
          </div>
          
          <div className="border-t p-4 flex justify-between">
            {currentStep < questions.length ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                המשך
              </Button>
            ) : (
              <Button
                onClick={onComplete}
                className="bg-green-600 hover:bg-green-700"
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