import { useState, useCallback } from 'react';

interface UseWebcamOptions {
  video: boolean;
  audio: boolean;
}

export const useWebcam = (options: UseWebcamOptions) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { video, audio } = options;

  const requestPermissions = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError(
        'Webcam API not available. This can happen if the page is not served over HTTPS or from localhost, or if it is in an iframe without the correct "allow" policy (e.g., allow="camera").'
      );
      setStream(null);
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video, audio });
      setStream(mediaStream);
      setError(null);
    } catch (err) {
      console.error("Error accessing media devices.", err);
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') {
          setError('Permission denied. Please check your browser\'s site settings and ensure you have granted camera permissions for this site. You may have previously blocked it.');
        } else if (err.name === 'NotFoundError') {
          setError('No camera found. Please ensure a webcam is connected and enabled.');
        } else if (err.name === 'NotReadableError') {
            setError('Camera is already in use by another application or browser tab.');
        } else {
          setError(`An error occurred: ${err.name}. Check browser or OS privacy settings.`);
        }
      } else {
        setError('An unknown error occurred while accessing the webcam.');
      }
      setStream(null);
    }
  }, [video, audio]);

  return { stream, error, requestPermissions };
};

