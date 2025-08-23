import app from './app';
import { env } from './utils/env';
import { DatabaseService } from './utils/database';
import { AuthService } from './services/auth.service';

async function startServer() {
  try {
    // Connect to database
    await DatabaseService.connect();
    
    // Start cleanup job for expired tokens
    setInterval(async () => {
      try {
        await AuthService.cleanupExpiredTokens();
        console.log('🧹 Cleaned up expired refresh tokens');
      } catch (error) {
        console.error('❌ Error cleaning up expired tokens:', error);
      }
    }, 60 * 60 * 1000); // Run every hour

    // Start server
    const server = app.listen(env.PORT, () => {
      console.log(`🚀 Server running on ${env.API_URL}`);
      console.log(`📝 Environment: ${env.NODE_ENV}`);
      console.log(`🗄️  Database connected`);
      console.log(`🔧 Health check: ${env.API_URL}/health`);
      console.log(`📚 API docs: ${env.API_URL}/api`);
    });

    // Handle server errors
    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${env.PORT} is already in use`);
      } else {
        console.error('❌ Server error:', error);
      }
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();