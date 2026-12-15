import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
    const PORT = process.env.PORT;

    if (!PORT) {
      throw new Error('Переменная окружения PORT не задана');
    }

    const app = await NestFactory.create(AppModule);
    await app.listen(PORT, () =>
      console.log(`Server started on port ${PORT} = http://localhost:${PORT}`),
    );
}

await bootstrap();
