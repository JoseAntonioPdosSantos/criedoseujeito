'use strict';
// Toda foto é reduzida no aparelho antes de subir: a original de um celular passa de 5 MB e, numa conexão lenta,
// o envio não termina. O servidor continua conferindo e regravando o que chega.
globalThis.Foto = (() => {
  const SIDE = 1600;
  const SMALL = 1024 * 1024;

  // transparencia: guarda em PNG o que pode ter fundo transparente (logomarca). Sem ela, sai sempre JPEG.
  // Desenhar de novo também acerta a rotação do celular e tira os metadados. Se o navegador não abrir o arquivo,
  // ou se a cópia ficar maior que ele, vai o original e o servidor decide.
  async function reduzir(file, {transparencia = false} = {}) {
    try {
      const bitmap = await createImageBitmap(file, {imageOrientation: 'from-image'});
      const scale = Math.min(1, SIDE / Math.max(bitmap.width, bitmap.height));
      if (scale === 1 && file.size <= SMALL && /^image\/(jpeg|png)$/.test(file.type)) { bitmap.close(); return file; }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      const type = transparencia && file.type !== 'image/jpeg' ? 'image/png' : 'image/jpeg';
      if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const out = await new Promise(done => canvas.toBlob(done, type, 0.85));
      return out && (scale < 1 || out.size < file.size) ? out : file;
    } catch { return file; }
  }

  return {reduzir};
})();
