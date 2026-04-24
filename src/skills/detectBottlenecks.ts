import type { Bottleneck, WorkflowTask } from '../types/workflow';

// Skill: detectBottlenecks
// Identifies tasks that are blocking overall workflow progression.
// Heuristic today; Claude would score severity using context + historical baselines.
//
// TODO(claude): use Claude API to weigh blocker impact vs. parallelisable tasks.

export function detectBottlenecks(tasks: WorkflowTask[]): Bottleneck[] {
  const bottlenecks: Bottleneck[] = [];

  for (const task of tasks) {
    if (task.status === 'Blocked') {
      bottlenecks.push({
        taskId: task.id,
        title: task.title,
        owner: task.owner,
        reason: task.blockedBy ?? 'Upstream dependency not resolved',
        severity: task.durationDays >= 3 ? 'high' : 'medium',
        delayDays: task.durationDays,
      });
    } else if (task.status === 'Delayed') {
      bottlenecks.push({
        taskId: task.id,
        title: task.title,
        owner: task.owner,
        reason: `${task.owner} review exceeds expected SLA`,
        severity: task.durationDays >= 3 ? 'high' : 'medium',
        delayDays: task.durationDays,
      });
    }
  }

  return bottlenecks;
}
