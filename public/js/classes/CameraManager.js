/**
 * CameraManager - Unified WebRTC & Native Mobile Camera Controller
 * Supports live in-app viewfinder, front/rear camera flip, instant photo capture,
 * and seamless fallback to native camera apps.
 */
class CameraManager {
  static stream = null;
  static callback = null;
  static nativeInputId = 'cameraInput';
  static currentFacingMode = 'environment'; // 'environment' (rear) or 'user' (front)

  /**
   * Open the camera for live photo capture
   * @param {Function} onCaptured - Callback receiving the captured File object
   * @param {string} fallbackInputId - ID of native input with capture="environment"
   */
  static async open(onCaptured, fallbackInputId = 'cameraInput') {
    this.callback = onCaptured;
    this.nativeInputId = fallbackInputId;

    const modal = document.getElementById('liveCameraModal');
    const video = document.getElementById('cameraVideoFeed');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.warn('WebRTC not supported on this browser. Falling back to native camera.');
      this.useNativeFallback();
      return;
    }

    try {
      if (this.stream) {
        this.stopStream();
      }

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: this.currentFacingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });

      if (video) {
        video.srcObject = this.stream;
        await video.play();
      }

      if (modal) {
        modal.classList.remove('hidden');
      }
    } catch (err) {
      console.warn('Could not start WebRTC camera stream:', err);
      if (typeof UIManager !== 'undefined') {
        UIManager.showToast('Camera stream busy or blocked. Opening device camera...', 'warning');
      }
      this.useNativeFallback();
    }
  }

  /**
   * Toggle between rear (environment) and front (user) cameras
   */
  static async switchCamera() {
    this.currentFacingMode = this.currentFacingMode === 'environment' ? 'user' : 'environment';
    const video = document.getElementById('cameraVideoFeed');

    try {
      this.stopStream();

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { exact: this.currentFacingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });

      if (video) {
        video.srcObject = this.stream;
        await video.play();
      }
    } catch (_err) {
      // If exact facingMode fails, try ideal
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: this.currentFacingMode }
          },
          audio: false
        });
        if (video) {
          video.srcObject = this.stream;
          await video.play();
        }
      } catch (fallbackErr) {
        console.warn('Switch camera failed:', fallbackErr);
        if (typeof UIManager !== 'undefined') {
          UIManager.showToast('Only one camera is available on this device.', 'warning');
        }
      }
    }
  }

  /**
   * Capture the current frame from the video stream
   */
  static snapPhoto() {
    const video = document.getElementById('cameraVideoFeed');
    const canvas = document.getElementById('cameraCaptureCanvas');

    if (!video || !canvas || !this.stream) {
      this.close();
      return;
    }

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 960;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          if (typeof UIManager !== 'undefined') {
            UIManager.showToast('Failed to process image frame.', 'error');
          }
          this.close();
          return;
        }

        const fileName = `snap-${Date.now()}.jpg`;
        const file = new File([blob], fileName, { type: 'image/jpeg', lastModified: Date.now() });

        if (this.callback) {
          this.callback(file);
        }

        this.close();
      },
      'image/jpeg',
      0.88
    );
  }

  /**
   * Switch to phone's native camera input
   */
  static useNativeFallback() {
    this.close();
    const nativeInput = document.getElementById(this.nativeInputId);
    if (nativeInput) {
      nativeInput.click();
    }
  }

  /**
   * Stop active stream and hide camera modal
   */
  static close() {
    this.stopStream();
    const modal = document.getElementById('liveCameraModal');
    if (modal) {
      modal.classList.add('hidden');
    }
  }

  /**
   * Internal stream track cleanup
   */
  static stopStream() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    const video = document.getElementById('cameraVideoFeed');
    if (video) {
      video.srcObject = null;
    }
  }
}

// Clean up camera stream on window unload
window.addEventListener('beforeunload', () => {
  CameraManager.stopStream();
});
