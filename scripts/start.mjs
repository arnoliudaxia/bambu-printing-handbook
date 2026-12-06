import { createPreviewServer } from './preview.mjs';

const port = Number(process.env.MANUAL_PORT ?? 8001);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid MANUAL_PORT');
const server = await createPreviewServer();
server.listen(port, '127.0.0.1', () => {
  console.log(`Preview: http://127.0.0.1:${port}/`);
});
