import net from 'node:net';

// No contêiner `node`, encaminha localhost:<porta de WORDPRESS_URL> para o
// serviço wordpress, preservando o Host que o WordPress espera.
export default async function globalSetup() {
  const upstream = process.env.SCORPION_UPSTREAM;
  if (!upstream) return undefined;
  const [host, port] = upstream.split(':');
  const listenPort = Number(new URL(process.env.SCORPION_BASE_URL ?? 'http://localhost:8889').port || 80);
  const server = net.createServer((client) => {
    const target = net.connect(Number(port), host);
    client.pipe(target).pipe(client);
    const close = () => { client.destroy(); target.destroy(); };
    client.on('error', close);
    target.on('error', close);
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(listenPort, '127.0.0.1', resolve));
  return () => new Promise((resolve) => server.close(resolve));
}
