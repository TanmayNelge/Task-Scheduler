import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useJobSocket(onUpdate) {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on('job:completed', ({ jobId }) => {
      toast.success(`Job ${jobId.slice(0, 8)} completed`);
      onUpdate?.();
    });

    socket.on('job:failed', ({ jobId, reason }) => {
      toast.error(`Job ${jobId.slice(0, 8)} failed: ${reason?.slice(0, 60) || 'unknown error'}`);
      onUpdate?.();
    });

    socket.on('job:active', () => onUpdate?.());
    socket.on('job:progress', () => onUpdate?.());

    return () => socket.disconnect();
  }, [onUpdate]);

  return socketRef;
}