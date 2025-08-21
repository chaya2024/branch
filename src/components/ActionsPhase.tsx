import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { TaskGraph } from './TaskGraph';
import { TaskCard } from './TaskCard';
import { HelpModal } from './HelpModal';
import { TaskStatus } from '../App';
import { CheckSquare, Upload, Phone, FileText, AlertCircle } from 'lucide-react';

interface ActionsPhaseProps {
  taskStatuses: Record<string, TaskStatus>;
  onTaskStatusChange: (taskId: string, status: TaskStatus['status']) => void;
  onComplete: () => void;
}

export interface Task {
  id: string;
  title: string;
  instructions: string;
  checklist: string[];
  contact: {
    name: string;
    phone: string;
    hours: string;
  };
  dependencies?: string[];
}

export function ActionsPhase({ taskStatuses, onTaskStatusChange, onComplete }: ActionsPhaseProps) {
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [helpTaskId, setHelpTaskId] = useState<string>('');
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    // Load tasks from API (stubbed)
    const stubTasks: Task[] = [
      {
        id: 'health-assessment',
        title: 'הערכת מצב בריאותי',
        instructions: 'קבע תור לרופא המשפחה להערכת המצב הבריאותי הנוכחי ולקבלת אישור רפואי.',
        checklist: [
          'קביעת תור לרופא המשפחה',
          'הכנת רשימת תרופות עדכנית',
          'איסוף תיעוד רפואי קודם',
          'הגעה לתור עם זהות וכרטיס ביטוח'
        ],
        contact: {
          name: 'מוקד קופת החולים',
          phone: '*2700',
          hours: 'ראשון-חמישי 8:00-17:00'
        }
      },
      {
        id: 'disability-application',
        title: 'הגשת בקשה לוועדת נכות',
        instructions: 'הגש בקשה לוועדת הנכות במוסד לביטוח לאומי לקבלת הכרה ברמת הנכות.',
        checklist: [
          'מילוי טופס בקשה לוועדת נכות',
          'איסוף תיעוד רפואי נדרש',
          'הגשת הבקשה במוסד לביטוח לאומי',
          'קבלת אישור הגשה'
        ],
        contact: {
          name: 'מוסד לביטוח לאומי',
          phone: '*6050',
          hours: 'ראשון-חמישי 8:00-16:00'
        },
        dependencies: ['health-assessment']
      },
      {
        id: 'benefits-claim',
        title: 'תביעת קצבאות',
        instructions: 'הגש תביעה לקצבאות נכות ושירותים נלווים לפי התוצאות של וועדת הנכות.',
        checklist: [
          'קבלת החלטת וועדת הנכות',
          'מילוי טפסי תביעה לקצבאות',
          'הגשת תביעות לשירותים נלווים',
          'מעקב אחר סטטוס התביעות'
        ],
        contact: {
          name: 'מחלקת קצבאות נכות',
          phone: '*6050',
          hours: 'ראשון-חמישי 8:00-16:00'
        },
        dependencies: ['disability-application']
      }
    ];

    setTasks(stubTasks);

    // Initialize task statuses
    stubTasks.forEach(task => {
      if (!taskStatuses[task.id]) {
        const hasBlockedDeps = task.dependencies?.some(depId => 
          !taskStatuses[depId] || taskStatuses[depId].status !== 'done'
        );
        onTaskStatusChange(task.id, hasBlockedDeps ? 'blocked' : 'available');
      }
    });
  }, []);

  const getAvailableTasks = () => {
    return tasks.filter(task => {
      const status = taskStatuses[task.id];
      return status && status.status === 'available';
    });
  };

  const handleTaskComplete = (taskId: string) => {
    onTaskStatusChange(taskId, 'done');
    
    // Check if any blocked tasks can now be made available
    tasks.forEach(task => {
      if (task.dependencies?.includes(taskId) && taskStatuses[task.id]?.status === 'blocked') {
        const allDepsComplete = task.dependencies.every(depId => 
          taskStatuses[depId]?.status === 'done'
        );
        if (allDepsComplete) {
          onTaskStatusChange(task.id, 'available');
        }
      }
    });
  };

  const handleNeedHelp = (taskId: string) => {
    setHelpTaskId(taskId);
    setHelpModalOpen(true);
  };

  const allTasksComplete = tasks.every(task => taskStatuses[task.id]?.status === 'done');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
      {/* Task Graph */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
            <CheckSquare className="w-5 h-5" />
            <span>מפת התקדמות</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1">
          <TaskGraph tasks={tasks} taskStatuses={taskStatuses} />
        </CardContent>
      </Card>

      {/* Available Tasks */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
            <FileText className="w-5 h-5" />
            <span>משימות זמינות</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto">
          <div className="space-y-4">
            {getAvailableTasks().map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={() => handleTaskComplete(task.id)}
                onNeedHelp={() => handleNeedHelp(task.id)}
              />
            ))}
            
            {getAvailableTasks().length === 0 && !allTasksComplete && (
              <div className="text-center py-8 text-gray-500">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>אין משימות זמינות כרגע</p>
                <p className="text-sm">השלם משימות קודמות כדי לפתוח משימות חדשות</p>
              </div>
            )}
            
            {allTasksComplete && (
              <div className="text-center py-8">
                <CheckSquare className="w-16 h-16 mx-auto mb-4 text-green-500" />
                <h3 className="text-lg font-semibold text-green-700 mb-2">כל המשימות הושלמו!</h3>
                <p className="text-gray-600 mb-4">ניתן לעבור לשלב הסיכום והכנת החבילה</p>
                <Button onClick={onComplete} className="bg-green-600 hover:bg-green-700">
                  עבור לחבילת מסמכים
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <HelpModal
        open={helpModalOpen}
        onOpenChange={setHelpModalOpen}
        taskId={helpTaskId}
      />
    </div>
  );
}