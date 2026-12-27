import type { EventListener } from "./EventListener.js";
import type { EventListenerObject } from "./EventListenerObject.js";
import type { EventTarget } from "./EventTarget.js";

/**
 * @inline
 */

export type EventType<TEventMap> = Extract<keyof TEventMap, string>;

/**
 * @inline
 */

export type EventHandler<TEventData, T extends string, TTarget> =
	EventListener<TEventData, T, TTarget> | EventListenerObject<TEventData, T, TTarget>;

/**
 * @inline
 */

export type StoredListener<TEventMap extends object> =
	EventListener<TEventMap[keyof TEventMap], string, EventTarget<TEventMap>>;

/**
 * @inline
 */

export type StoredListenerObject<TEventMap extends object> =
	EventListenerObject<TEventMap[keyof TEventMap], string, EventTarget<TEventMap>>;
