import type { Task } from '@/features/models/index.model';
import type { TaskLevel, TaskStatus } from '@/features/enums/index.enum';
import { LocalStorage } from '@/lib/local-storage';
import { StorageKey } from '@/lib/query-key';
import seedTasks from './task.json';

const SEED_FLAG_KEY = 'app_seeded';

export const seedService = {
  /**
   * Load seed data from JSON file and convert string dates to Date objects
   * @returns Array of Task objects with proper Date types
   */
  loadSeedTasks: (): Task[] => {
    return seedTasks.map(task => ({
      ...task,
      priority: task.priority as TaskLevel,
      status: task.status as TaskStatus,
      startTime: task.startTime ? new Date(task.startTime) : null,
      deadline: task.deadline ? new Date(task.deadline) : null,
      createdAt: new Date(task.createdAt),
      updatedAt: task.updatedAt ? new Date(task.updatedAt) : undefined,
    }));
  },

  /**
   * Initialize seed data only once when app starts for the first time
   * @returns Promise<boolean> - true if seeding was performed, false if already seeded
   */
  initializeSeedData: async (): Promise<boolean> => {
    try {
      // Check if app has been seeded before
      const hasBeenSeeded = await LocalStorage.get<boolean>(SEED_FLAG_KEY);
      
      if (hasBeenSeeded) {
        console.log('ℹ️ App has been seeded before, skipping seed');
        return false;
      }

      // Check if there are existing tasks
      const existingTasks = (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];
      
      // Only seed if no tasks exist and hasn't been seeded before
      if (existingTasks.length === 0) {
        const seedTasks = seedService.loadSeedTasks();
        await LocalStorage.set(StorageKey.tasks, seedTasks);
        await LocalStorage.set(SEED_FLAG_KEY, true);
        console.log(`✅ Seeded ${seedTasks.length} tasks to local storage`);
        return true;
      } else {
        // Mark as seeded if tasks already exist
        await LocalStorage.set(SEED_FLAG_KEY, true);
        console.log('ℹ️ Tasks already exist, marking as seeded');
        return false;
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(`Failed to initialize seed data: ${error.message}`);
      } else {
        throw new Error('Failed to initialize seed data: Unknown error');
      }
    }
  },

  /**
   * Force reseed data (replace all existing tasks with seed data)
   * @returns Promise<void>
   */
  reseedData: async (): Promise<void> => {
    try {
      const seedTasks = seedService.loadSeedTasks();
      await LocalStorage.set(StorageKey.tasks, seedTasks);
      console.log(`Reseeded ${seedTasks.length} tasks to local storage`);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(`Failed to reseed data: ${error.message}`);
      } else {
        throw new Error('Failed to reseed data: Unknown error');
      }
    }
  },

  /**
   * Get count of seed tasks available
   * @returns number of seed tasks
   */
  getSeedTaskCount: (): number => {
    return seedTasks.length;
  },

  /**
   * Reset seed flag to allow seeding again
   * @returns Promise<void>
   */
  resetSeedFlag: async (): Promise<void> => {
    await LocalStorage.remove(SEED_FLAG_KEY);
    console.log('🔄 Seed flag reset, app can be seeded again');
  },

  /**
   * Check if app has been seeded before
   * @returns Promise<boolean>
   */
  hasBeenSeeded: async (): Promise<boolean> => {
    return (await LocalStorage.get<boolean>(SEED_FLAG_KEY)) ?? false;
  },
};
