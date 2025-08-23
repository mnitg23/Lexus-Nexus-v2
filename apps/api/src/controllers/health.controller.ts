import { Request, Response, NextFunction } from 'express';
import { DatabaseService } from '../utils/database';
import { env } from '../utils/env';

export class HealthController {
  static async health(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const startTime = Date.now();
      
      // Check database connection
      const isDatabaseConnected = await DatabaseService.isConnected();
      
      const uptime = process.uptime();
      const timestamp = new Date().toISOString();
      
      const health = {
        status: 'ok' as const,
        timestamp,
        uptime,
        version: process.env.npm_package_version || '1.0.0',
        database: {
          status: isDatabaseConnected ? 'connected' as const : 'disconnected' as const,
        },
        environment: env.NODE_ENV,
        responseTime: Date.now() - startTime,
      };

      const statusCode = isDatabaseConnected ? 200 : 503;
      
      res.status(statusCode).json({
        success: true,
        data: health,
      });
    } catch (error) {
      console.error('Health check failed:', error);
      res.status(503).json({
        success: false,
        message: 'Health check failed',
        data: {
          status: 'error',
          timestamp: new Date().toISOString(),
          uptime: process.uptime(),
          version: process.env.npm_package_version || '1.0.0',
          database: {
            status: 'disconnected',
          },
          environment: env.NODE_ENV,
        },
      });
    }
  }

  static async ready(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Check if the service is ready to accept traffic
      const isDatabaseConnected = await DatabaseService.isConnected();
      
      if (isDatabaseConnected) {
        res.status(200).json({
          success: true,
          message: 'Service is ready',
        });
      } else {
        res.status(503).json({
          success: false,
          message: 'Service is not ready - database connection failed',
        });
      }
    } catch (error) {
      res.status(503).json({
        success: false,
        message: 'Service is not ready',
      });
    }
  }

  static async live(req: Request, res: Response, next: NextFunction): Promise<void> {
    // Simple liveness check - just return 200 if the process is running
    res.status(200).json({
      success: true,
      message: 'Service is alive',
      timestamp: new Date().toISOString(),
    });
  }
}