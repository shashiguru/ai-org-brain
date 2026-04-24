import type {
  Message,
  RootCauseAnalysis,
  WorkflowTask,
} from '../types/workflow';
import { findRelevantMemory } from '../memory/workflowMemory';

// Skill: analyzeRootCause
// Synthesises messages + task state into a human-readable explanation of WHY the
// workflow is stuck. This is the highest-value Claude use case: multi-party
// reasoning over unstructured conversations.
//
// TODO(claude): swap heuristic for Claude prompt that reads messages, task graph,
// and memory, and produces a grounded root cause narrative with citations.

export interface AnalyzeRootCauseInput {
  messages: Message[];
  tasks: WorkflowTask[];
  workflowType: string;
}

export function analyzeRootCause({
  tasks,
  workflowType,
}: AnalyzeRootCauseInput): RootCauseAnalysis {
  const blocked = tasks.find((t) => t.status === 'Blocked');
  const delayed = tasks.find((t) => t.status === 'Delayed');

  const memory = findRelevantMemory(workflowType);

  const summary =
    'The workflow is delayed because maintenance approval depends on finance ' +
    'budget review. The vendor estimate was already shared, but finance has not ' +
    'completed review. Regional leadership was informed late, delaying escalation. ' +
    'This creates an estimated revenue risk of $36,000.';

  return {
    summary,
    primaryCause:
      delayed?.owner && blocked
        ? `${delayed.owner} review is the critical-path blocker for "${blocked.title}".`
        : 'Finance budget review is the critical-path blocker.',
    contributingFactors: [
      'Sequential (not parallel) approval chain: Site Manager waits on Finance',
      'Vendor estimate was shared but not acknowledged by Finance',
      'Regional Head was informed 3 days late — no proactive escalation',
      'No automatic SLA breach alert on the Finance review step',
    ],
    memoryInsight: memory
      ? `Similar past issue was resolved by ${memory.fixApplied.toLowerCase()}, ${memory.result.toLowerCase()}.`
      : undefined,
  };
}
