// ==============================================================================
// RRB SALON — REAL-TIME SYNCHRONIZATION ENGINE (SSE / EVENT BUS)
// ==============================================================================

type EventCallback = (data: any) => void;

interface RealtimeClient {
  id: string;
  userId?: string;
  send: (event: string, data: any) => void;
}

class RealtimeEventBus {
  private clients: Map<string, RealtimeClient> = new Map();

  addClient(id: string, send: (event: string, data: any) => void, userId?: string) {
    this.clients.set(id, { id, send, userId });
  }

  removeClient(id: string) {
    this.clients.delete(id);
  }

  subscribe(callback: (event: any) => void, userId?: string) {
    const id = Math.random().toString(36).substring(7);
    this.clients.set(id, {
      id,
      userId,
      send: (_event: string, data: any) => callback(data),
    });
    return () => this.removeClient(id);
  }

  broadcast(event: string, data: any, targetUserId?: string) {
    this.clients.forEach((client) => {
      if (!targetUserId || client.userId === targetUserId) {
        try {
          client.send(event, data);
        } catch (e) {
          // Client disconnected
        }
      }
    });
  }

  emitBookingUpdate(bookingId: string, status: string, extra?: any) {
    const payload = {
      bookingId,
      status,
      timestamp: new Date().toISOString(),
      ...extra,
    };
    this.broadcast('BOOKING_STATUS_CHANGE', payload);
  }

  emitNotification(dataOrTarget: any, data?: any) {
    if (data !== undefined) {
      this.broadcast('NOTIFICATION', data, dataOrTarget);
    } else {
      this.broadcast('NOTIFICATION', dataOrTarget);
    }
  }

  emitCMSUpdate(key: string, data?: any, action: string = 'CMS_CONTENT_UPDATED') {
    const payload = {
      type: 'CMS_CONTENT_UPDATED',
      key,
      data,
      action,
      timestamp: new Date().toISOString(),
    };
    this.broadcast('CMS_CONTENT_UPDATED', payload);
  }
}

// Global singleton instance
declare global {
  // eslint-disable-next-line no-var
  var realtimeBus: RealtimeEventBus | undefined;
}

export const realtimeBus = global.realtimeBus || (global.realtimeBus = new RealtimeEventBus());

/**
 * Triggered on backend status changes (e.g. Booking confirmed, staff assigned)
 */
export function emitBookingStatusUpdate(bookingReference: string, newStatus: string, userId: string, extraData?: any) {
  const payload = {
    bookingReference,
    status: newStatus,
    timestamp: new Date().toISOString(),
    ...extraData,
  };
  realtimeBus.broadcast('BOOKING_STATUS_CHANGE', payload, userId);
  realtimeBus.broadcast('ADMIN_ACTIVITY', { type: 'BOOKING_UPDATE', ...payload });
}
