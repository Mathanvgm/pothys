'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

export interface RealtimeStockPayload {
  productId: string;
  sku: string;
  newStock: number;
  status?: string;
  price?: number;
  title?: string;
  updatedAt?: string;
}

export interface RealtimeProductPayload {
  id: string;
  sku: string;
  name?: string;
  title?: string;
  price: number;
  salePrice?: number;
  stock: number;
  status: string;
  image?: string;
  category?: string;
  updatedAt?: string;
  deleted?: boolean;
}

export interface RealtimeOrderPayload {
  orderId: string;
  orderStatus: string;
  trackingNumber?: string;
  updatedAt?: string;
}

const SOCKET_ENDPOINT = process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api$/, '')
  : 'http://localhost:5001';

/**
 * Shared singleton hook to connect customer storefront to real-time events.
 */
export function useRealtimeStorefront(customerId?: string) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastStockUpdate, setLastStockUpdate] = useState<RealtimeStockPayload | null>(null);
  const [lastOrderUpdate, setLastOrderUpdate] = useState<RealtimeOrderPayload | null>(null);
  const [lastProductEvent, setLastProductEvent] = useState<{
    type: 'created' | 'updated' | 'deleted';
    product: any;
  } | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(SOCKET_ENDPOINT, {
      query: { role: 'storefront', customerId },
      auth: { role: 'storefront', customerId },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 15,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('join', { role: 'storefront', room: 'storefront', customerId });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    // Stock update broadcast
    socket.on('stock:updated', (payload: RealtimeStockPayload) => {
      setLastStockUpdate(payload);
    });

    // Full product lifecycle broadcasts
    socket.on('product:created', (payload: any) => {
      setLastProductEvent({ type: 'created', product: payload });
    });

    socket.on('product:updated', (payload: any) => {
      setLastProductEvent({ type: 'updated', product: payload });
      // Also update stock if present
      if (typeof payload.stock === 'number') {
        setLastStockUpdate({
          productId: payload.id || payload._id,
          sku: payload.sku,
          newStock: payload.stock,
          price: payload.price,
          status: payload.status,
          title: payload.name || payload.title,
        });
      }
    });

    socket.on('product:deleted', (payload: any) => {
      setLastProductEvent({ type: 'deleted', product: payload });
    });

    // Order status update broadcast
    socket.on('order:updated', (payload: RealtimeOrderPayload) => {
      setLastOrderUpdate(payload);
    });

    socket.on('order:statusUpdated', (payload: any) => {
      setLastOrderUpdate({
        orderId: payload.orderId || payload.id,
        orderStatus: payload.orderStatus,
        trackingNumber: payload.trackingNumber,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [customerId]);

  return {
    isConnected,
    lastStockUpdate,
    lastOrderUpdate,
    lastProductEvent,
  };
}

