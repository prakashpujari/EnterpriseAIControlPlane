import 'dotenv/config';
import { createApp } from './api/app';
import { env } from './config';
import { logger } from './utils/logger';
import { LangSmithService } from './services/langsmith-service';

async function bootstrap() {
  try {
    // Initialize LangSmith
    LangSmithService.configure();

    const app = createApp();
    const port = env.PORT || 3000;

    app.listen(port, () => {
      logger.info(`Server running on port ${port} in ${env.NODE_ENV} mode`);
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

bootstrap();