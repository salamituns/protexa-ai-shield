import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Circle, PlayCircle } from 'lucide-react';

interface Step {
  id: string;
  title: string;
  subtitle: string;
  status: 'completed' | 'current' | 'upcoming';
  questions: number;
}

interface AssessmentStepperProps {
  currentStep: number;
}

export function AssessmentStepper({ currentStep }: AssessmentStepperProps) {
  const steps: Step[] = [
    {
      id: 'admin',
      title: 'Administrative Safeguards',
      subtitle: 'Policies and procedures',
      status: currentStep === 0 ? 'current' : currentStep > 0 ? 'completed' : 'upcoming',
      questions: 12
    },
    {
      id: 'physical',
      title: 'Physical Safeguards',
      subtitle: 'Access controls and security',
      status: currentStep === 1 ? 'current' : currentStep > 1 ? 'completed' : 'upcoming',
      questions: 8
    },
    {
      id: 'technical',
      title: 'Technical Safeguards',
      subtitle: 'Technology and access management',
      status: currentStep === 2 ? 'current' : currentStep > 2 ? 'completed' : 'upcoming',
      questions: 15
    }
  ];

  const getStepIcon = (status: Step['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-success" />;
      case 'current':
        return <PlayCircle className="h-5 w-5 text-primary" />;
      default:
        return <Circle className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStepBadgeVariant = (status: Step['status']) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'current':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Assessment Progress</h3>
          
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center space-x-4">
                {/* Step Icon */}
                <div className="flex-shrink-0">
                  {getStepIcon(step.status)}
                </div>
                
                {/* Step Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={`text-sm font-medium ${
                        step.status === 'upcoming' ? 'text-muted-foreground' : 'text-foreground'
                      }`}>
                        {step.title}
                      </h4>
                      <p className="text-xs text-muted-foreground">{step.subtitle}</p>
                    </div>
                    <Badge variant={getStepBadgeVariant(step.status)} className="text-xs">
                      {step.questions} questions
                    </Badge>
                  </div>
                </div>
                
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div className="absolute left-[26px] mt-8 h-8 w-px bg-border" />
                )}
              </div>
            ))}
          </div>
          
          {/* Progress Summary */}
          <div className="pt-4 border-t">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-medium">{Math.round((currentStep / 3) * 100)}%</span>
            </div>
            <div className="mt-2 w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / 3) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}