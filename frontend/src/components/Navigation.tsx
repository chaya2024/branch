import React from 'react';
import { Phase } from '../App';
import { CheckCircle, Circle, Clock } from 'lucide-react';

interface NavigationProps {
  currentPhase: Phase;
  onPhaseChange: (phase: Phase) => void;
}

export function Navigation({ currentPhase, onPhaseChange }: NavigationProps) {
  const phases = [
    { id: 'intake' as Phase, name: 'קליטת מידע', icon: Circle },
    { id: 'actions' as Phase, name: 'פעולות נדרשות', icon: Clock },
    { id: 'package' as Phase, name: 'חבילת מסמכים', icon: CheckCircle }
  ];

  const getPhaseStatus = (phaseId: Phase) => {
    const currentIndex = phases.findIndex(p => p.id === currentPhase);
    const phaseIndex = phases.findIndex(p => p.id === phaseId);
    
    if (phaseIndex < currentIndex) return 'completed';
    if (phaseIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8 space-x-reverse">
            <h1 className="text-2xl font-bold text-indigo-600">Rightly</h1>
            
            <div className="flex items-center space-x-6 space-x-reverse">
              {phases.map((phase, index) => {
                const status = getPhaseStatus(phase.id);
                const Icon = phase.icon;
                
                return (
                  <button
                    key={phase.id}
                    onClick={() => onPhaseChange(phase.id)}
                    className={`flex items-center space-x-2 space-x-reverse px-3 py-2 rounded-lg transition-colors ${
                      status === 'current'
                        ? 'bg-indigo-100 text-indigo-700'
                        : status === 'completed'
                        ? 'text-green-600 hover:bg-green-50'
                        : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${status === 'completed' ? 'text-green-500' : ''}`} />
                    <span className="font-medium">{phase.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}