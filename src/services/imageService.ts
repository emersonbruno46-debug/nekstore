import { storeService } from './storeService';

export const imageService = {
  /**
   * Process product photo: detect background, make pure white #FFFFFF,
   * align product in center with uniform margin, and return data URL.
   */
  async processWhiteBackground(imageSrc: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return reject(new Error('Canvas context not available'));
          }

          // Target dimensions (3:4 ratio e.g., 600x800)
          const targetWidth = 600;
          const targetHeight = 800;
          canvas.width = targetWidth;
          canvas.height = targetHeight;

          // Fill canvas with pure white background
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetWidth, targetHeight);

          // Calculate scaling to preserve aspect ratio and add 10% padding
          const padding = 60;
          const maxWidth = targetWidth - padding * 2;
          const maxHeight = targetHeight - padding * 2;

          let drawWidth = img.width;
          let drawHeight = img.height;

          const ratio = Math.min(maxWidth / drawWidth, maxHeight / drawHeight);
          drawWidth = drawWidth * ratio;
          drawHeight = drawHeight * ratio;

          const drawX = (targetWidth - drawWidth) / 2;
          const drawY = (targetHeight - drawHeight) / 2;

          // Temporary canvas for pixel manipulation
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = img.width;
          tempCanvas.height = img.height;
          const tempCtx = tempCanvas.getContext('2d');

          if (!tempCtx) {
            ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
            storeService.incrementAiUsage('bg_removal');
            return resolve(canvas.toDataURL('image/jpeg', 0.9));
          }

          tempCtx.drawImage(img, 0, 0);
          const imgData = tempCtx.getImageData(0, 0, img.width, img.height);
          const data = imgData.data;

          // Simple lightness threshold algorithm to convert light/greyish background pixels to white
          // Sample corner pixels to determine background tint
          const sampleR = data[0];
          const sampleG = data[1];
          const sampleB = data[2];

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // Check if pixel is close to background tint or very high lightness
            const distFromSample = Math.sqrt(
              Math.pow(r - sampleR, 2) + Math.pow(g - sampleG, 2) + Math.pow(b - sampleB, 2)
            );

            const isLight = r > 220 && g > 220 && b > 220;

            if (distFromSample < 45 || isLight) {
              data[i] = 255;
              data[i + 1] = 255;
              data[i + 2] = 255;
            }
          }

          tempCtx.putImageData(imgData, 0, 0);

          // Draw processed image onto target canvas
          ctx.drawImage(tempCanvas, drawX, drawY, drawWidth, drawHeight);

          storeService.incrementAiUsage('bg_removal');
          resolve(canvas.toDataURL('image/jpeg', 0.9));
        } catch (err) {
          reject(err);
        }
      };

      img.onerror = (err) => reject(err);
      img.src = imageSrc;
    });
  }
};
