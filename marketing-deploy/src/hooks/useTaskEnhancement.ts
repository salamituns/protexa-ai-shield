import { useState } from 'react';
import { useAIService, AITaskEnhancementResult } from './useAIService';
import { useToast } from './use-toast';

export const useTaskEnhancement = () => {
  const { enhanceTaskDescription, loading: aiLoading } = useAIService();
  const { toast } = useToast();
  const [isEnhancing, setIsEnhancing] = useState(false);

  const enhanceTask = async (taskData: {
    title: string;
    description: string;
    module: string;
    priority: string;
  }): Promise<AITaskEnhancementResult | null> => {
    setIsEnhancing(true);
    try {
      const result = await enhanceTaskDescription(taskData);
      return result;
    } catch (error) {
      console.error('Task enhancement error:', error);
      toast({
        title: "Task Enhancement Error",
        description: "Failed to enhance task description. Using original description.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsEnhancing(false);
    }
  };

  const generateTaskSteps = (description: string, module: string): string[] => {
    // Fallback step generation when AI is unavailable
    const baseSteps = [
      'Review task requirements and compliance context',
      'Gather necessary resources and documentation',
      'Implement required changes or updates',
      'Document completion and verify compliance',
      'Update relevant policies and procedures'
    ];

    // Add module-specific steps
    if (module.toLowerCase().includes('security')) {
      return [
        'Conduct security risk assessment',
        'Implement security controls and safeguards',
        'Test security measures and validate effectiveness',
        'Document security implementation',
        'Schedule regular security reviews'
      ];
    }

    if (module.toLowerCase().includes('administrative')) {
      return [
        'Review current administrative procedures',
        'Update policies and procedures as needed',
        'Train staff on new procedures',
        'Implement monitoring and oversight',
        'Document administrative changes'
      ];
    }

    if (module.toLowerCase().includes('physical')) {
      return [
        'Assess physical security requirements',
        'Implement physical access controls',
        'Install or update security equipment',
        'Train staff on physical security procedures',
        'Conduct physical security audits'
      ];
    }

    return baseSteps;
  };

  const estimateTaskHours = (priority: string, module: string, description: string): number => {
    let baseHours = 4; // Default 4 hours

    // Adjust based on priority
    switch (priority.toLowerCase()) {
      case 'critical':
        baseHours = 16;
        break;
      case 'high':
        baseHours = 8;
        break;
      case 'medium':
        baseHours = 4;
        break;
      case 'low':
        baseHours = 2;
        break;
    }

    // Adjust based on module complexity
    if (module.toLowerCase().includes('security')) {
      baseHours *= 1.5;
    }
    if (module.toLowerCase().includes('administrative')) {
      baseHours *= 1.2;
    }

    // Adjust based on description length/complexity
    if (description.length > 200) {
      baseHours *= 1.3;
    }

    return Math.round(baseHours);
  };

  const getRequiredSkills = (module: string): string[] => {
    const baseSkills = ['HIPAA Compliance', 'Documentation', 'Process Management'];

    if (module.toLowerCase().includes('security')) {
      return [...baseSkills, 'Security Analysis', 'Risk Assessment', 'Technical Implementation'];
    }

    if (module.toLowerCase().includes('administrative')) {
      return [...baseSkills, 'Policy Development', 'Training', 'Administrative Procedures'];
    }

    if (module.toLowerCase().includes('physical')) {
      return [...baseSkills, 'Physical Security', 'Facility Management', 'Access Control'];
    }

    return baseSkills;
  };

  const getComplianceNotes = (module: string): string[] => {
    const baseNotes = [
      'Ensure all changes are documented',
      'Verify compliance with current policies'
    ];

    if (module.toLowerCase().includes('security')) {
      return [
        ...baseNotes,
        'Review security impact assessment',
        'Validate technical safeguards implementation',
        'Update security incident response procedures'
      ];
    }

    if (module.toLowerCase().includes('administrative')) {
      return [
        ...baseNotes,
        'Update administrative policies',
        'Ensure staff training is completed',
        'Document policy changes and approvals'
      ];
    }

    return baseNotes;
  };

  const getHIPAAReferences = (module: string): string[] => {
    const baseReferences = ['§164.308(a)(1) - Assigned Security Responsibility'];

    if (module.toLowerCase().includes('security')) {
      return [
        ...baseReferences,
        '§164.312(a)(1) - Access Control',
        '§164.312(b) - Audit Controls',
        '§164.312(c)(1) - Integrity'
      ];
    }

    if (module.toLowerCase().includes('administrative')) {
      return [
        ...baseReferences,
        '§164.308(a)(5) - Assigned Security Responsibility',
        '§164.308(a)(6) - Security Awareness and Training'
      ];
    }

    if (module.toLowerCase().includes('physical')) {
      return [
        ...baseReferences,
        '§164.310(a)(1) - Facility Access Controls',
        '§164.310(a)(2) - Workstation Use'
      ];
    }

    return baseReferences;
  };

  return {
    enhanceTask,
    generateTaskSteps,
    estimateTaskHours,
    getRequiredSkills,
    getComplianceNotes,
    getHIPAAReferences,
    loading: aiLoading || isEnhancing,
  };
};
