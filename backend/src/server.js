const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/db');

async function startServer() {
  try {
    await prisma.$connect();
    const server = app.listen(env.port, () => {
      console.log(`NovaMart API running on http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      await prisma.$disconnect();
      server.close(() => process.exit(0));
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
