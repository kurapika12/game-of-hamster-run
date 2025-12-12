import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store';
import { Hands, Results } from '../types';

const InputManager: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  
  const setPlayerX = useGameStore((state) => state.setPlayerX);
  const setInputType = useGameStore((state) => state.setInputType);
  const setCameraReady = useGameStore((state) => state.setCameraReady);
  const isCameraReady = useGameStore((state) => state.isCameraReady);

  // Mouse Input Handler
  const handleMouseMove = (e: MouseEvent) => {
    // Normalize mouse X from 0..windowWidth to -1..1
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    // Clamp
    const clampedX = Math.max(-1, Math.min(1, x));
    setPlayerX(clampedX);
  };

  // Initialize Mouse Fallback immediately
  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize MediaPipe
  useEffect(() => {
    let hands: Hands | null = null;
    let camera: any = null;
    let animationFrameId: number;

    const initMediaPipe = async () => {
      try {
        if (!window.Hands) {
          throw new Error('MediaPipe Hands script not loaded');
        }

        hands = new window.Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${file}`;
          },
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        hands.onResults((results: Results) => {
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            const indexFinger = landmarks[8]; // Index finger tip
            
            // MediaPipe x is 0 (left) to 1 (right)
            // Flip it because webcam is mirrored usually, or game requires mirroring
            // Let's assume webcam is mirrored: Moving hand right (in reality) -> moves right on screen.
            // MP: 0 is Left, 1 is Right.
            // Map 0..1 to -1..1
            
            const rawX = indexFinger.x;
            // Invert X for mirror effect
            const invertedX = 1 - rawX;
            const mappedX = (invertedX * 2) - 1;
            
            setPlayerX(mappedX);
            
            if (!useGameStore.getState().isCameraReady) {
              setCameraReady(true);
              setInputType('CAMERA');
            }
          }
        });

        if (videoRef.current) {
          const video = videoRef.current;
          
          // Request camera
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          video.srcObject = stream;
          await video.play();

          const processVideo = async () => {
             if (video.videoWidth > 0 && video.videoHeight > 0) {
                await hands?.send({ image: video });
             }
             animationFrameId = requestAnimationFrame(processVideo);
          };
          processVideo();
        }

      } catch (err) {
        console.error("MediaPipe initialization failed:", err);
        // setError("Camera access denied or failed. Using mouse.");
        setInputType('MOUSE');
      }
    };

    initMediaPipe();

    return () => {
      if (hands) hands.close();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (videoRef.current && videoRef.current.srcObject) {
         const stream = videoRef.current.srcObject as MediaStream;
         stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <video 
        ref={videoRef} 
        style={{ 
          position: 'absolute', 
          top: 10, 
          left: 10, 
          width: '160px', 
          height: '120px', 
          transform: 'scaleX(-1)', // Mirror preview
          zIndex: 50,
          opacity: 0.8,
          borderRadius: '8px',
          display: isCameraReady ? 'block' : 'none',
          border: '2px solid white'
        }} 
        playsInline 
        muted
      />
      {!isCameraReady && !error && (
        <div className="absolute top-2 left-2 z-50 text-white text-xs bg-black/50 p-2 rounded">
          Initializing Camera... (Move mouse to play if camera fails)
        </div>
      )}
      {error && (
        <div className="absolute top-2 left-2 z-50 text-red-300 text-xs bg-black/80 p-2 rounded">
          {error}
        </div>
      )}
    </>
  );
};

export default InputManager;