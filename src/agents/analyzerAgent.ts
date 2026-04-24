import { detectBottlenecks } from '../skills/detectBottlenecks';
import { extractWorkflow } from '../skills/extractWorkflow';
import type {
  Bottleneck,
  Message,
  WorkflowStep,
  WorkflowTask,
} from '../types/workflow';

// Analyzer Agent — converts messages + tasks into a structured workflow graph
// and surfaces bottlenecks. Claude-style subagent reasoning layer.

export interface AnalyzerAgentOutput {
  workflow: WorkflowStep[];
  bottlenecks: Bottleneck[];
  skillsUsed: string[];
}

export function runAnalyzerAgent(
  messages: Message[],
  tasks: WorkflowTask[],
): AnalyzerAgentOutput {
  const workflow = extractWorkflow({ messages, tasks });
  const bottlenecks = detectBottlenecks(tasks);

  return {
    workflow,
    bottlenecks,
    skillsUsed: ['extractWorkflow', 'detectBottlenecks'],
  };
}
