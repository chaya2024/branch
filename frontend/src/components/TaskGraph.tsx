import React from 'react';
import { Task } from './ActionsPhase';
import { TaskStatus } from '../App';
import { CheckCircle, Clock, Lock } from 'lucide-react';

interface TaskGraphProps {
  tasks: Task[];
  taskStatuses: Record<string, TaskStatus>;
}

export function TaskGraph({ tasks, taskStatuses }: TaskGraphProps) {
  const getStatusIcon = (status: TaskStatus['status']) => {
    switch (status) {
      case 'done':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'available':
        return <Clock className="w-6 h-6 text-blue-500" />;
      case 'blocked':
        return <Lock className="w-6 h-6 text-gray-400" />;
      default:
        return <Clock className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStatusColor = (status: TaskStatus['status']) => {
    switch (status) {
      case 'done':
        return 'border-green-500 bg-green-50';
      case 'available':
        return 'border-blue-500 bg-blue-50';
      case 'blocked':
        return 'border-gray-300 bg-gray-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  return (
    <div className="relative h-full flex flex-col justify-center items-center space-y-8">
      {tasks.map((task, index) => {
        const status = taskStatuses[task.id];
        
        return (
          <div key={task.id} className="relative">
            {/* Connection line to next task */}
            {index < tasks.length - 1 && (
              <div className="absolute top-16 right-1/2 w-0.5 h-8 bg-gray-300 transform translate-x-0.5"></div>
            )}
            
            <div
              className={`
                relative flex items-center space-x-3 space-x-reverse p-4 rounded-lg border-2 transition-all
                ${getStatusColor(status?.status || 'blocked')}
                ${status?.status === 'available' ? 'shadow-lg scale-105' : 'shadow-sm'}
              `}
            >
              {getStatusIcon(status?.status || 'blocked')}
              <div className="text-right">
                <h4 className="font-semibold text-sm">{task.title}</h4>
                <p className="text-xs text-gray-600">
                  {status?.status === 'done' && 'הושלם'}
                  {status?.status === 'available' && 'זמין לביצוע'}
                  {status?.status === 'blocked' && 'ממתין למשימות קודמות'}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}