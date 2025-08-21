import React, { useState, useEffect } from 'react';
import { IntakePhase } from './components/IntakePhase';
import { ActionsPhase } from './components/ActionsPhase';
import { PackagePhase } from './components/PackagePhase';
import { Navigation } from './components/Navigation';
import { Toaster } from './components/ui/toaster';

export type Phase = 'intake' | 'actions' | 'package';

export interface IntakeData {
  age: number | null;
  healthFund: string;
  functionalLimitations: string[];
  additionalNotes: string;
}

export interface TaskStatus {
  id: string;
  status: 'available' | 'blocked' | 'done';
  dependencies?: string[];
}

export interface AppState {
  currentPhase: Phase;
  intakeData: IntakeData;
  taskStatuses: Record<string, TaskStatus>;
}

function App() {
  const [appState, setAppState] = useState<AppState>({
    currentPhase: 'intake',
    intakeData: {
      age: null,
      healthFund: '',
      functionalLimitations: [],
      additionalNotes: ''
    },
    taskStatuses: {}
  });

  // Set RTL direction on document
  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'he';
  }, []);

  const updatePhase = (phase: Phase) => {
    setAppState(prev => ({ ...prev, currentPhase: phase }));
  };

  const updateIntakeData = (data: Partial<IntakeData>) => {
    setAppState(prev => ({
      ...prev,
      intakeData: { ...prev.intakeData, ...data }
    }));
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus['status']) => {
    setAppState(prev => ({
      ...prev,
      taskStatuses: {
        ...prev.taskStatuses,
        [taskId]: { ...prev.taskStatuses[taskId], id: taskId, status }
      }
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" dir="rtl">
      <Navigation currentPhase={appState.currentPhase} onPhaseChange={updatePhase} />
      
      <main className="container mx-auto px-4 py-8">
        {appState.currentPhase === 'intake' && (
          <IntakePhase
            data={appState.intakeData}
            onDataUpdate={updateIntakeData}
            onComplete={() => updatePhase('actions')}
          />
        )}
        
        {appState.currentPhase === 'actions' && (
          <ActionsPhase
            taskStatuses={appState.taskStatuses}
            onTaskStatusChange={updateTaskStatus}
            onComplete={() => updatePhase('package')}
          />
        )}
        
        {appState.currentPhase === 'package' && (
          <PackagePhase
            intakeData={appState.intakeData}
            taskStatuses={appState.taskStatuses}
          />
        )}
      </main>
      
      <Toaster />
    </div>
  );
}

export default App;