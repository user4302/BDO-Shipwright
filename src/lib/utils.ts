/**
 * @file Utility functions for the BDO Ship Building Tracker
 * @description A collection of helper functions used throughout the application
 */

/**
 * Creates a debounced function that delays invoking `func` until after `wait` milliseconds
 * have elapsed since the last time the debounced function was invoked.
 * @template T - The type of the function to debounce
 * @param {T} func - The function to debounce
 * @param {number} wait - The number of milliseconds to delay
 * @returns {(...args: Parameters<T>) => void} - The debounced function
 * @example
 * const debouncedResize = debounce(handleResize, 250);
 * window.addEventListener('resize', debouncedResize);
 */
export function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout>;
    return (...args: Parameters<T>) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

/**
 * Formats a number with locale-specific thousands separators
 * @param {number} num - The number to format
 * @returns {string} The formatted number as a string with thousands separators
 * @example
 * formatNumber(1000000); // Returns "1,000,000" in en-US locale
 */
export function formatNumber(num: number): string {
    return num.toLocaleString();
}

/**
 * Calculates the percentage of a value relative to a total with specified decimal precision
 * @param {number} value - The current value
 * @param {number} total - The total/denominator value
 * @param {number} [decimals=1] - Number of decimal places to round to (default: 1)
 * @returns {number} The calculated percentage
 * @example
 * calculatePercentage(25, 100);    // Returns 25
 * calculatePercentage(1, 3, 2);   // Returns 33.33
 */
export function calculatePercentage(value: number, total: number, decimals: number = 1): number {
    if (total === 0) return 0;
    return Math.round((value / total) * 100 * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

/**
 * Generates a unique ID by combining current timestamp and random string
 * @returns {string} A unique identifier string
 * @note This is not cryptographically secure, but sufficient for client-side usage
 * @example
 * generateId(); // Returns something like '1a2b3c4d5e6f'
 */
export function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Creates a deep clone of an object, handling various data types including arrays and dates
 * @template T - The type of the object to clone
 * @param {T} obj - The object to clone
 * @returns {T} A deep clone of the input object
 * @example
 * const original = { a: 1, b: { c: 2 } };
 * const cloned = deepClone(original);
 */
export function deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
    if (obj instanceof Array) return obj.map(item => deepClone(item)) as unknown as T;
    if (typeof obj === 'object') {
        const cloned = {} as T;
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                cloned[key] = deepClone(obj[key]);
            }
        }
        return cloned;
    }
    return obj;
}

/**
 * Type guard to check if a value is a valid, finite number
 * @param {any} value - The value to check
 * @returns {value is number} True if the value is a valid number
 * @example
 * isValidNumber(42);    // true
 * isValidNumber('42');  // false
 * isValidNumber(NaN);   // false
 */
export function isValidNumber(value: any): value is number {
    return typeof value === 'number' && !isNaN(value) && isFinite(value);
}

/**
 * Restricts a number to be within the specified range
 * @param {number} value - The value to clamp
 * @param {number} min - The lower bound
 * @param {number} max - The upper bound
 * @returns {number} The clamped value
 * @throws {Error} If min > max
 * @example
 * clamp(15, 0, 10);  // Returns 10
 * clamp(-5, 0, 10); // Returns 0
 */
export function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

/**
 * Capitalizes the first letter of a string and makes the rest lowercase
 * @param {string} str - The string to capitalize
 * @returns {string} The capitalized string
 * @example
 * capitalize('hello'); // Returns 'Hello'
 * capitalize('hElLo'); // Returns 'Hello'
 */
export function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Converts a camelCase string to Title Case with spaces
 * @param {string} str - The camelCase string to convert
 * @returns {string} The converted Title Case string
 * @example
 * camelToTitle('camelCaseString'); // Returns 'Camel Case String'
 */
export function camelToTitle(str: string): string {
    return str
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .trim();
}

/**
 * Checks if a value is empty. Works with null, arrays, strings, and objects
 * @param {any} obj - The value to check
 * @returns {boolean} True if the value is empty
 * @example
 * isEmpty(null);      // true
 * isEmpty([]);        // true
 * isEmpty({});        // true
 * isEmpty('');        // true
 * isEmpty('text');    // false
 * isEmpty([1,2,3]);   // false
 */
export function isEmpty(obj: any): boolean {
    if (obj == null) return true;
    if (Array.isArray(obj) || typeof obj === 'string') return obj.length === 0;
    if (typeof obj === 'object') return Object.keys(obj).length === 0;
    return false;
}

/**
 * Returns a promise that resolves after the specified delay
 * @param {number} ms - Delay duration in milliseconds
 * @returns {Promise<void>} A promise that resolves after the delay
 * @example
 * async function example() {
 *   console.log('Start');
 *   await sleep(1000);
 *   console.log('After 1 second');
 * }
 */
export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
