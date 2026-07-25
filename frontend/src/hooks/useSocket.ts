import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { addNotification } from '../store/slices/notificationSlice';
import toast from 'react-hot-toast';

let socketInstance: Socket | null = null;

export const useSocket = () => {
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const initialized = useRef(false);

  useEffect(() => {
    if (!token || initialized.current) return;
    initialized.current = true;

    socketInstance = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('notification', (notif) => {
      dispatch(addNotification(notif));
      toast(notif.title, { icon: '🔔' });
    });

    socketInstance.on('announcement', (data) => {
      toast.success(data.title, { duration: 6000 });
    });

    socketInstance.on('payment_success', () => {
      toast.success('Payment successful! Enrollment activated.');
    });

    return () => {
      // keep connection alive across component remounts within session
    };
  }, [token, dispatch]);

  return socketInstance;
};

export const getSocket = () => socketInstance;
