import { categoryRepository } from '../repositories/categoryRepository.js';
import { taskRepository } from '../repositories/taskRepository.js';
import { workspaceRepository } from '../repositories/workspaceRepository.js';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_USER_PROFILE,
  DEFAULT_USER_SETTINGS,
} from './defaults.js';

function toLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(base: Date, days: number): string {
  const copy = new Date(base.getTime());
  copy.setDate(copy.getDate() + days);
  return toLocalISO(copy);
}

async function seed() {
  const now = new Date();
  const today = toLocalISO(now);
  const yesterday = addDays(now, -1);
  const twoDaysAgo = addDays(now, -2);
  const tomorrow = addDays(now, 1);
  const inTwoDays = addDays(now, 2);
  const inFourDays = addDays(now, 4);

  const existingCategories = await categoryRepository.listCategories();
  if (existingCategories.length === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await categoryRepository.createCategory(cat.name, cat.color);
    }
    console.log(`Seeded ${DEFAULT_CATEGORIES.length} categories.`);
  }

  const existingTasks = await taskRepository.listTasks();
  if (existingTasks.length === 0) {
    const sampleTasks = [
      {
        title: 'Finalize Q4 enterprise pricing tiers',
        description:
          'Review seat volume discounts with finance and publish updated tier matrix before client call.',
        priority: 'high' as const,
        status: 'in_progress' as const,
        dueDate: yesterday,
        project: 'Product',
        tags: ['pricing', 'q4'],
      },
      {
        title: 'Audit API rate limiting alerts',
        description: 'Verify burst threshold logs on EU-West cluster and tune warning triggers.',
        priority: 'medium' as const,
        status: 'pending' as const,
        dueDate: twoDaysAgo,
        project: 'Engineering',
        tags: ['infra', 'reliability'],
      },
      {
        title: 'Review onboarding flow accessibility',
        description:
          'Check keyboard tab order, ARIA labels, and color contrast across mobile breakpoints.',
        priority: 'high' as const,
        status: 'in_progress' as const,
        dueDate: today,
        project: 'Design',
        tags: ['a11y', 'ux'],
      },
      {
        title: 'Prepare weekly product sync agenda',
        description:
          'Collect sprint blockers from engineering leads and prioritize customer escalation tickets.',
        priority: 'medium' as const,
        status: 'pending' as const,
        dueDate: today,
        project: 'Operations',
        tags: ['sync', 'team'],
      },
      {
        title: 'Publish release notes for v2.8',
        description: 'Summarize keyboard shortcut improvements and workspace export updates.',
        priority: 'low' as const,
        status: 'completed' as const,
        dueDate: today,
        project: 'Marketing',
        tags: ['release', 'changelog'],
      },
      {
        title: 'Optimize task search indexing query',
        description: 'Add trigram index fallback for instant client and server title filtering.',
        priority: 'high' as const,
        status: 'pending' as const,
        dueDate: tomorrow,
        project: 'Engineering',
        tags: ['performance', 'search'],
      },
      {
        title: 'Plan December roadmap kickoff workshop',
        description:
          'Reserve conference room and distribute pre-read briefs to engineering and design.',
        priority: 'medium' as const,
        status: 'in_progress' as const,
        dueDate: inTwoDays,
        project: 'Product',
        tags: ['roadmap', 'planning'],
      },
      {
        title: 'Renew SOC 2 compliance vendor questionnaire',
        description: 'Update annual access control documentation and submit security sign-off.',
        priority: 'high' as const,
        status: 'pending' as const,
        dueDate: inFourDays,
        project: 'Operations',
        tags: ['security', 'compliance'],
      },
    ];

    for (const item of sampleTasks) {
      await taskRepository.createTask(item);
    }
    console.log(`Seeded ${sampleTasks.length} tasks.`);
  }

  try {
    await workspaceRepository.upsertProfile(DEFAULT_USER_PROFILE);
    await workspaceRepository.upsertSettings(DEFAULT_USER_SETTINGS);
    console.log('Seeded default profile and settings.');
  } catch (err) {
    console.warn('Skipped profile/settings seed (ensure schema.sql is applied):', err);
  }
}

seed()
  .then(() => {
    console.log('Supabase seed complete.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Supabase seed failed:', err);
    process.exit(1);
  });
