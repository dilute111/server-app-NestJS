import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const port = Number(process.env.PORT);

  const app = await NestFactory.create(AppModule);

  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Server app')
      .setDescription('Документация REST API')
      .setVersion('1.0')
      .build();
    const document = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('/api/docs', app, document);
  }

  await app.listen(port, () =>
    console.log(`Server started on port ${port} = http://localhost:${port}`),
  );
}

await bootstrap();
