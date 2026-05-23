/**
 * EventEmitter.js — Lightweight pub/sub event system
 * Used for decoupled communication between modules
 */

export default class EventEmitter {
  constructor() {
    this._listeners = {};
  }

  /**
   * Subscribe to an event
   * @param {string} event — Event name
   * @param {Function} callback — Handler function
   * @returns {Function} Unsubscribe function
   */
  on(event, callback) {
    if (!this._listeners[event]) {
      this._listeners[event] = [];
    }
    this._listeners[event].push(callback);
    
    // Return unsubscribe function
    return () => this.off(event, callback);
  }

  /**
   * Subscribe to an event once
   */
  once(event, callback) {
    const wrapper = (...args) => {
      callback(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }

  /**
   * Unsubscribe from an event
   */
  off(event, callback) {
    if (!this._listeners[event]) return;
    this._listeners[event] = this._listeners[event].filter(cb => cb !== callback);
  }

  /**
   * Emit an event with data
   */
  emit(event, ...args) {
    if (!this._listeners[event]) return;
    for (const callback of this._listeners[event]) {
      callback(...args);
    }
  }

  /**
   * Remove all listeners
   */
  destroy() {
    this._listeners = {};
  }
}
