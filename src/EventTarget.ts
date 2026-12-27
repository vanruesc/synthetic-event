import type { Event } from "./Event.js";

import type {
	EventHandler,
	EventType,
	StoredListener,
	StoredListenerObject
} from "./EventTargetTypes.js";

/**
 * An event target that can dispatch events to registered listeners.
 */

export class EventTarget<TEventMap extends object = object> {

	/**
	 * @see {@link listenerFunctions}
	 */

	private _listenerFunctions?: Map<string, Set<StoredListener<TEventMap>>>;

	/**
	 * @see {@link listenerFunctions}
	 */

	private _listenerObjects?: Map<string, Set<StoredListenerObject<TEventMap>>>;

	/**
	 * A collection of event listener functions.
	 */

	protected get listenerFunctions(): Map<string, Set<StoredListener<TEventMap>>> {

		this._listenerFunctions ??= new Map();
		return this._listenerFunctions;

	}

	/**
	 * A collection of event listener objects.
	 */

	protected get listenerObjects(): Map<string, Set<StoredListenerObject<TEventMap>>> {

		this._listenerObjects ??= new Map();
		return this._listenerObjects;

	}

	/**
	 * Selects the listener map that corresponds to the given listener.
	 *
	 * @param listener - A listener function or object.
	 * @return The corresponding listener map.
	 */

	private getListenerMap(listener: unknown): Map<string, Set<unknown>> {

		return typeof listener === "function" ? this.listenerFunctions : this.listenerObjects;

	}

	/**
	 * Registers an event handler of a specific event type on the event target.
	 *
	 * @param type - The event type to listen for.
	 * @param listener - An event listener or callback.
	 */

	addEventListener<T extends EventType<TEventMap>>(type: T, listener: EventHandler<TEventMap[T], T, this>): void {

		const listenerMap = this.getListenerMap(listener);
		const listeners = listenerMap.get(type);

		if(listeners === undefined) {

			listenerMap.set(type, new Set([listener]));

		} else {

			listeners.add(listener);

		}

	}

	/**
	 * Removes an event handler of a specific event type from the event target.
	 *
	 * @param type - The event type to remove.
	 * @param listener - The event listener to remove.
	 */

	hasEventListener<T extends EventType<TEventMap>>(type: T, listener: EventHandler<TEventMap[T], T, this>): boolean {

		const listeners = this.getListenerMap(listener).get(type);
		return listeners?.has(listener) ?? false;

	}

	/**
	 * Removes an event handler of a specific event type from the event target.
	 *
	 * @param type - The event type to remove.
	 * @param listener - The event listener to remove.
	 */

	removeEventListener<T extends EventType<TEventMap>>(type: T, listener: EventHandler<TEventMap[T], T, this>): void {

		const listenerMap = this.getListenerMap(listener);
		const listeners = listenerMap.get(type);

		if(listeners !== undefined && listeners.delete(listener) && listeners.size === 0) {

			listenerMap.delete(type);

		}

	}

	/**
	 * Dispatches an event at the specified event target, invoking the affected event listeners in the appropriate order.
	 *
	 * Event listeners can safely be added and removed while an event is being dispatched.
	 *
	 * @see https://262.ecma-international.org/#sec-map.prototype.foreach for more info on the iteration behavior.
	 * @param event - The event to dispatch.
	 * @param target - An event target.
	 */

	dispatchEvent<T extends EventType<TEventMap>>(
		event: Event<T> & TEventMap[T],
		target: EventTarget<TEventMap> = this
	): void {

		const listenerFunctions = target._listenerFunctions?.get(event.type);
		const listenerObjects = target._listenerObjects?.get(event.type);

		const dispatchedEvent = event as Event<T, EventTarget<TEventMap>> & TEventMap[T];
		dispatchedEvent.target = target;

		if(listenerFunctions !== undefined) {

			for(const listener of listenerFunctions) {

				listener.call(target, dispatchedEvent);

			}

		}

		if(listenerObjects !== undefined) {

			for(const listener of listenerObjects) {

				listener.handleEvent(dispatchedEvent);

			}

		}

	}

	/**
	 * Removes all listeners.
	 */

	clearEventListeners(): void {

		this.listenerFunctions.clear();
		this.listenerObjects.clear();

	}

}
