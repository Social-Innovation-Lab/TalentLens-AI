import { storage } from "../storage";
import cron from 'node-cron';

export class RetentionService {
  private static instance: RetentionService;
  private isScheduled = false;

  private constructor() {}

  public static getInstance(): RetentionService {
    if (!RetentionService.instance) {
      RetentionService.instance = new RetentionService();
    }
    return RetentionService.instance;
  }

  public startScheduler(): void {
    if (this.isScheduled) {
      console.log('Retention scheduler already running');
      return;
    }

    // Run daily at 2 AM
    cron.schedule('0 2 * * *', async () => {
      await this.performRetentionCleanup();
    });

    // Also run every 6 hours for more frequent cleanup
    cron.schedule('0 */6 * * *', async () => {
      await this.performRetentionCleanup();
    });

    this.isScheduled = true;
    console.log('GDPR retention scheduler started - running daily at 2 AM and every 6 hours');
  }

  public async performRetentionCleanup(): Promise<{ purgedCandidates: number; purgedJDs: number }> {
    try {
      console.log('Starting GDPR retention cleanup...');
      
      const result = await storage.purgeExpiredData();
      
      console.log(`Retention cleanup completed:`, {
        purgedCandidates: result.purgedCandidates,
        purgedJDs: result.purgedJDs,
        timestamp: new Date().toISOString()
      });

      // Log warning for data expiring soon
      await this.checkExpiringData();

      return result;
      
    } catch (error) {
      console.error('Error during retention cleanup:', error);
      throw error;
    }
  }

  private async checkExpiringData(): Promise<void> {
    try {
      const expiring = await storage.getExpiringData();
      
      if (expiring.candidates.length > 0 || expiring.jobDescriptions.length > 0) {
        console.warn(`Data expiring within 3 days:`, {
          expiringCandidates: expiring.candidates.length,
          expiringJDs: expiring.jobDescriptions.length,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error checking expiring data:', error);
    }
  }

  public async getRetentionStatus(): Promise<{
    totalCandidates: number;
    totalJDs: number;
    expiringWithin3Days: { candidates: number; jobDescriptions: number };
    oldestRetentionDate: string | null;
  }> {
    try {
      // This would need additional storage methods to get full statistics
      const expiring = await storage.getExpiringData();
      
      return {
        totalCandidates: 0, // Would need storage.getCandidateCount()
        totalJDs: 0, // Would need storage.getJDCount()
        expiringWithin3Days: {
          candidates: expiring.candidates.length,
          jobDescriptions: expiring.jobDescriptions.length
        },
        oldestRetentionDate: this.findOldestPurgeDate(expiring.candidates, expiring.jobDescriptions)
      };
    } catch (error) {
      console.error('Error getting retention status:', error);
      throw error;
    }
  }

  private findOldestPurgeDate(candidates: any[], jobDescriptions: any[]): string | null {
    const allPurgeDates = [
      ...candidates.map(c => c.purgeAt),
      ...jobDescriptions.map(jd => jd.purgeAt)
    ].filter(date => date).map(date => new Date(date));

    if (allPurgeDates.length === 0) return null;

    const oldest = new Date(Math.min(...allPurgeDates.map(date => date.getTime())));
    return oldest.toISOString();
  }

  public async extendRetention(entityType: 'candidate' | 'jobDescription', entityId: string, additionalDays: number): Promise<void> {
    // This would require additional storage methods
    throw new Error('Retention extension not implemented - for GDPR compliance, data should not be extended beyond 30 days without explicit consent');
  }

  public stopScheduler(): void {
    // Note: node-cron doesn't provide an easy way to stop specific tasks
    // In production, you'd want to keep track of the task references
    this.isScheduled = false;
    console.log('Retention scheduler stopped');
  }
}

// Initialize and start the retention service
export const retentionService = RetentionService.getInstance();

// Auto-start scheduler when module is imported
if (process.env.NODE_ENV !== 'test') {
  retentionService.startScheduler();
}
