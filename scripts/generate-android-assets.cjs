const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function main() {
  const logoPath = path.join(__dirname, '..', 'AvivaEBD2.0', 'assets', 'logo-ieab.png');
  const resourcesDir = path.join(__dirname, '..', 'resources');

  if (!fs.existsSync(logoPath)) {
    throw new Error('Logo IEAB não encontrada: ' + logoPath);
  }

  fs.mkdirSync(resourcesDir, { recursive: true });

  async function makeAsset(size, logoBox, outputPath) {
    const logo = await sharp(logoPath)
      .resize(logoBox, logoBox, { fit: 'contain', withoutEnlargement: false })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 12, g: 74, b: 110, alpha: 1 }
      }
    })
      .composite([{ input: logo, gravity: 'centre' }])
      .png()
      .toFile(outputPath);
  }

  await makeAsset(1024, 850, path.join(resourcesDir, 'icon.png'));
  await makeAsset(2732, 1350, path.join(resourcesDir, 'splash.png'));

  console.log('Ícone e tela de abertura IEAB gerados em resources/.');
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
