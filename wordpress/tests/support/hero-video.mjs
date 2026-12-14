import { readFile } from 'node:fs/promises';

// O vídeo do hero da home (12 MB) mantém a rede ocupada e impede o
// `networkidle` pelo proxy dos testes. Nos testes da home ele é servido pelo
// vídeo sintético de 170 KB da fixture; o comportamento é o mesmo.
const light = await readFile(new URL('../../seed/media/fixtures/hero-video-test.mp4', import.meta.url));

export async function lightHeroVideo(page) {
  await page.route(/scorpion-hero-moments(-mobile)?(-\d+)?\.mp4/, (route) => route.fulfill({ status: 200, contentType: 'video/mp4', body: light }));
}
