import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Checkbox } from './ui/checkbox';
import { Task } from './ActionsPhase';
import { Phone, Upload, CheckCircle, HelpCircle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onComplete: () => void;
  onNeedHelp: () => void;
}

export function TaskCard({ task, onComplete, onNeedHelp }: TaskCardProps) {
  const [completedChecklist, setCompletedChecklist] = useState<Record<string, boolean>>({});
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleChecklistChange = (item: string, checked: boolean) => {
    setCompletedChecklist(prev => ({ ...prev, [item]: checked }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const allChecklistComplete = task.checklist.every(item => completedChecklist[item]);

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-right text-lg">{task.title}</CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Instructions */}
        <div>
          <h4 className="font-semibold mb-2 text-right">הוראות:</h4>
          <p className="text-gray-700 text-right text-sm leading-relaxed">{task.instructions}</p>
        </div>

        {/* Checklist */}
        <div>
          <h4 className="font-semibold mb-3 text-right">רשימת בדיקה:</h4>
          <div className="space-y-2">
            {task.checklist.map((item, index) => (
              <div key={index} className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                  id={`${task.id}-${index}`}
                  checked={completedChecklist[item] || false}
                  onCheckedChange={(checked) => handleChecklistChange(item, checked as boolean)}
                />
                <label
                  htmlFor={`${task.id}-${index}`}
                  className="text-sm flex-1 text-right cursor-pointer"
                >
                  {item}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2 text-right flex items-center space-x-2 space-x-reverse">
            <Phone className="w-4 h-4" />
            <span>פרטי התקשרות:</span>
          </h4>
          <div className="text-sm text-right space-y-1">
            <p><strong>{task.contact.name}</strong></p>
            <p>טלפון: {task.contact.phone}</p>
            <p>שעות פעילות: {task.contact.hours}</p>
          </div>
        </div>

        {/* File Upload */}
        <div>
          <h4 className="font-semibold mb-2 text-right">העלאת מסמכים:</h4>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <label className="cursor-pointer">
              <Input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <span className="text-sm text-gray-600">גרור קבצים לכאן או לחץ לבחירה</span>
            </label>
          </div>
          
          {uploadedFiles.length > 0 && (
            <div className="mt-3 space-y-1">
              <p className="text-sm font-medium text-right">קבצים שהועלו:</p>
              {uploadedFiles.map((file, index) => (
                <p key={index} className="text-xs text-gray-600 text-right">
                  {file.name}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 space-x-reverse pt-4 border-t">
          <Button
            onClick={onComplete}
            disabled={!allChecklistComplete}
            className="flex-1 bg-green-600 hover:bg-green-700 flex items-center justify-center space-x-2 space-x-reverse"
          >
            <CheckCircle className="w-4 h-4" />
            <span>סיימתי</span>
          </Button>
          
          <Button
            variant="outline"
            onClick={onNeedHelp}
            className="flex-1 flex items-center justify-center space-x-2 space-x-reverse"
          >
            <HelpCircle className="w-4 h-4" />
            <span>צריך עזרה?</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}