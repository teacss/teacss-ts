// port from https://github.com/ai/nanoevents

import { defineArrayAppend } from "../array-internal";
import { toArray } from "./basic";

type EventsMap = Record<string, any>;

interface DefaultEvents extends EventsMap {
  [event: string]: (...args: any) => void;
}

/** Unbind listeners; calls after a successful unsubscribe are no-ops. */
export type Unsubscribe = () => void;

function setEventValue(target: object, event: PropertyKey, value: unknown): void {
  if (Object.hasOwn(target, event)) {
    if (!Reflect.set(target, event, value)) throw new TypeError(`Cannot assign event "${String(event)}"`);
  } else {
    Object.defineProperty(target, event, { value, configurable: true, enumerable: true, writable: true });
  }
}

export interface Emitter<Events extends EventsMap = DefaultEvents> {
  /**
   * Event names in keys and arrays with listeners in values.
   *
   * ```js
   * emitter1.events = emitter2.events
   * emitter2.events = { }
   * ```
   */
  events: Partial<{ [E in keyof Events]: Events[E][] }>;

  /**
   * Add a listener for a given event.
   *
   * ```js
   * const unbind = ee.on('tick', (tickType, tickDuration) => {
   *   count += 1
   * })
   *
   * disable () {
   *   unbind()
   * }
   * ```
   *
   * @param event The event name.
   * @param cb The listener function.
   * @returns Unbind listener from event.
   */
  on<K extends keyof Events>(this: this, event: K, cb: Events[K]): Unsubscribe;

  /**
   * Calls each of the listeners registered for a given event.
   *
   * ```js
   * ee.emit('tick', tickType, tickDuration)
   * ```
   *
   * @param event The event name.
   * @param args The arguments for listeners.
   */
  emit<K extends keyof Events>(this: this, event: K, ...args: Parameters<Events[K]>): void;
}

/**
 * Create event emitter.
 *
 * ```js
 * import { createNanoEvents } from 'nanoevents'
 *
 * class Ticker {
 *   constructor() {
 *     this.emitter = createNanoEvents()
 *   }
 *   on(...args) {
 *     return this.emitter.on(...args)
 *   }
 *   tick() {
 *     this.emitter.emit('tick')
 *   }
 * }
 * ```
 */
export function createNanoEvents<Events extends EventsMap = DefaultEvents>(): Emitter<Events> {
  return {
    events: Object.create(null),
    emit(event, ...args) {
      const eventStore = this.events;
      const candidate = Object.hasOwn(eventStore, event) ? eventStore[event] : undefined;
      const listeners: Events[typeof event][] = [];
      if (Array.isArray(candidate)) {
        for (let index = 0, length = candidate.length; index < length; index++) {
          if (Object.hasOwn(candidate, index)) defineArrayAppend(listeners, candidate[index]);
        }
      }
      for (const listener of listeners) listener(...args);
    },
    on(event, cb) {
      const eventStore = this.events;
      const existing = Object.hasOwn(eventStore, event) ? eventStore[event] : undefined;
      const listeners = Array.isArray(existing) ? existing : [];
      if (listeners !== existing) {
        setEventValue(eventStore, event, listeners);
      }
      defineArrayAppend(listeners, cb);
      let subscribed = true;
      return () => {
        if (!subscribed) return;
        const candidate = Object.hasOwn(eventStore, event) ? eventStore[event] : undefined;
        const current = Array.isArray(candidate) ? candidate : [];
        setEventValue(
          eventStore,
          event,
          toArray(current).filter((i: any) => i !== cb),
        );
        subscribed = false;
      };
    },
  };
}
