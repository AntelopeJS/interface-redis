import type Redis from "ioredis";

/**
 * @internal
 */
export namespace internal {
  export let client: Promise<Redis>;
  export let SetClient: (client: Redis) => void;
  let isWaiting = false;
  export const UnsetClient = () => {
    if (!isWaiting) {
      isWaiting = true;
      client = new Promise((resolve) => {
        SetClient = (value) => {
          isWaiting = false;
          resolve(value);
        };
      });
    }
    return client;
  };
  void UnsetClient();
}

/**
 * Retrieves the initialized Redis client instance.
 * This is the main entry point for accessing Redis functionality.
 *
 * Every module shares this connection. Run blocking commands (`BLPOP`, `XREAD BLOCK`),
 * `WATCH` transactions and subscriptions on your own `client.duplicate()`.
 *
 * @returns A promise that resolves to the Redis client instance
 *
 * @example
 * ```typescript
 * import { GetClient } from '@antelopejs/interface-redis';
 *
 * // Basic key-value operations
 * async function storeUserData(userId: string, data: object) {
 *   const client = await GetClient();
 *   await client.set(`user:${userId}`, JSON.stringify(data));
 * }
 *
 * // Using Redis pub/sub
 * async function setupNotifications() {
 *   const client = await GetClient();
 *   const subscriber = client.duplicate({ lazyConnect: true });
 *
 *   subscriber.on('error', (error) => {
 *     console.error('Redis subscriber error', error);
 *   });
 *   subscriber.on('message', (channel, message) => {
 *     console.log(`[${channel}] ${message}`);
 *   });
 *   try {
 *     await subscriber.connect();
 *     await subscriber.subscribe('notifications');
 *   } catch (error) {
 *     subscriber.disconnect(); // Otherwise it keeps reconnecting.
 *     throw error;
 *   }
 *   return subscriber; // The caller owns this connection; quit it on shutdown.
 * }
 * ```
 * The subscribe callback acknowledges the subscription; messages arrive on the message event.
 */
export function GetClient(): Promise<Redis> {
  return internal.client;
}
