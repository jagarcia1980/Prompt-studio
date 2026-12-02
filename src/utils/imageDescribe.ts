export interface ImageDescriptionResult {
  subjectEn: string;
  subjectEs: string;
  preservationEn: string;
  preservationEs: string;
}

async function compressDataUrlForAnalysis(dataUrl: string): Promise<{
  imageBase64: string;
  mimeType: string;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1024;
      let targetWidth = img.naturalWidth || img.width;
      let targetHeight = img.naturalHeight || img.height;

      if (targetWidth > maxDim || targetHeight > maxDim) {
        if (targetWidth >= targetHeight) {
          targetHeight = Math.round((targetHeight / targetWidth) * maxDim);
          targetWidth = maxDim;
        } else {
          targetWidth = Math.round((targetWidth / targetHeight) * maxDim);
          targetHeight = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, targetWidth);
      canvas.height = Math.max(1, targetHeight);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('No se pudo procesar la imagen en el navegador.'));
        return;
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.84);
      const commaIndex = jpegDataUrl.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Formato de imagen no compatible.'));
        return;
      }

      resolve({
        imageBase64: jpegDataUrl.slice(commaIndex + 1),
        mimeType: 'image/jpeg',
      });
    };

    img.onerror = () => {
      reject(new Error('No se pudo leer la fotografía seleccionada.'));
    };

    img.src = dataUrl;
  });
}

export async function describeImageWithGemini(
  dataUrl: string
): Promise<ImageDescriptionResult> {
  const { imageBase64, mimeType } = await compressDataUrlForAnalysis(dataUrl);

  const response = await fetch('/api/describe-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, mimeType }),
  });

  const payload = (await response.json().catch(() => ({}))) as Partial<
    ImageDescriptionResult & { error?: string }
  >;

  if (!response.ok) {
    throw new Error(
      payload.error || `Error del servidor (${response.status}) al describir la imagen.`
    );
  }

  return {
    subjectEn: payload.subjectEn || '',
    subjectEs: payload.subjectEs || '',
    preservationEn: payload.preservationEn || '',
    preservationEs: payload.preservationEs || '',
  };
}
