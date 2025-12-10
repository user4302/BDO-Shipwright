import { useState, useEffect } from 'react';

/**
 * A custom React hook that persists state to localStorage and keeps it in sync across browser tabs.
 * 
 * @template T - The type of the state to be stored in localStorage
 * @param {string} key - The key under which to store the value in localStorage
 * @param {T} initialValue - The initial value to use if no value exists in localStorage
 * @returns {[T, (value: T | ((val: T) => T)) => void]} A stateful value and a function to update it
 * 
 * @example
 * const [name, setName] = useLocalStorage('username', 'Guest');
 */
export function useLocalStorage<T>(
    key: string,
    initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
    /**
     * Reads the current value from localStorage or returns the initial value if not found.
     * Handles JSON parsing and any potential errors during the read operation.
     * 
     * @private
     * @returns {T} The parsed value from localStorage or the initial value
     */
    const readValue = (): T => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.warn(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    };

    // State to store our value
    // Pass initial state function to useState so logic is only executed once
    const [storedValue, setStoredValue] = useState<T>(readValue);

    /**
     * Wrapped setter function that updates both the React state and localStorage.
     * Supports both direct value updates and functional updates (like the standard useState setter).
     * 
     * @param {T | ((val: T) => T)} value - The new value or a function that receives the previous value
     * @returns {void}
     */
    const setValue = (value: T | ((val: T) => T)) => {
        try {
            // Allow value to be a function so we have same API as useState
            const valueToStore = value instanceof Function ? value(storedValue) : value;

            // Save to React state
            setStoredValue(valueToStore);

            // Save to localStorage
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.warn(`Error setting localStorage key "${key}":`, error);
        }
    };

    // Set up event listener to sync changes across browser tabs
    useEffect(() => {
        /**
         * Handles storage events to keep the state in sync across browser tabs
         */
        const handleStorageChange = () => {
            setStoredValue(readValue());
        };

        // Listen for changes to localStorage from other tabs/windows
        window.addEventListener('storage', handleStorageChange);

        // Clean up the event listener when the component unmounts
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []); // Empty array ensures effect is only run on mount and unmount

    // Return the stored value and the setter function, similar to useState
    return [storedValue, setValue];
}
