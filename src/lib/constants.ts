/**
 * @file Constants used throughout the Black Desert Online Ship Building Tracker application.
 * Contains configuration, UI settings, ship types, and other shared constants.
 * @version 0.13.5
 */

/**
 * Core application configuration constants.
 * @namespace APP_CONFIG
 * @property {string} STORAGE_KEY - Key used for localStorage
 * @property {string} DATA_SCHEMA_VERSION - Current data schema version for migration purposes
 * @property {string} APP_VERSION - Current application version
 * @property {string} BDOCODEX_URL_PREFIX - Base URL for BDO Codex item lookups
 * @property {number} DEBOUNCE_DELAY - Debounce delay in milliseconds for input handling
 * @property {number} ANIMATION_DURATION - Default animation duration in milliseconds
 */
export const APP_CONFIG = {
    STORAGE_KEY: 'bdo_ship_tracker_data',
    DATA_SCHEMA_VERSION: '1.0',
    APP_VERSION: '0.13.7',
    BDOCODEX_URL_PREFIX: 'https://bdocodex.com/us/item/',
    DEBOUNCE_DELAY: 300,
    ANIMATION_DURATION: 300,
} as const;

/**
 * Available ship types in Black Desert Online.
 * @namespace SHIP_TYPES
 * @property {string} EPHORIA - Epheria Ship
 * @property {string} BARTALI - Bartali Sailboat
 * @property {string} AVALON - Avalon Sailboat
 * @property {string} CARAVEL - Caravel Ship
 * @property {string} GALLEASS - Galleass Ship
 * @property {string} FRIGATE - Frigate Ship
 * @property {string} CARRACK - Carrack Ship
 */
export const SHIP_TYPES = {
    EPHORIA: 'Epheria',
    BARTALI: 'Bartali',
    AVALON: 'Avalon',
    CARAVEL: 'Caravel',
    GALLEASS: 'Galleass',
    FRIGATE: 'Frigate',
    CARRACK: 'Carrack',
} as const;

/**
 * UI-related constants for layout and behavior.
 * @namespace UI_CONSTANTS
 * @property {number} MAX_QUANTITY - Maximum allowed quantity for input fields
 * @property {number} MIN_QUANTITY - Minimum allowed quantity for input fields
 * @property {number} DEFAULT_PAGE_SIZE - Default number of items per page in pagination
 * @property {number} MAX_POPUP_WIDTH - Maximum width for popup modals in pixels
 * @property {number} MOBILE_BREAKPOINT - Breakpoint width for mobile devices
 * @property {number} TABLET_BREAKPOINT - Breakpoint width for tablet devices
 */
export const UI_CONSTANTS = {
    MAX_QUANTITY: 999,
    MIN_QUANTITY: 0,
    DEFAULT_PAGE_SIZE: 20,
    MAX_POPUP_WIDTH: 600,
    MOBILE_BREAKPOINT: 768,
    TABLET_BREAKPOINT: 1024,
} as const;

/**
 * CSS custom properties used for theming and styling.
 * These variables are defined in the global stylesheet.
 * @namespace CSS_VARIABLES
 * @property {string} BG_COLOR - Main background color
 * @property {string} CARD_BG - Background color for card components
 * @property {string} TEXT_PRIMARY - Primary text color
 * @property {string} TEXT_SECONDARY - Secondary text color
 * @property {string} ACCENT_COLOR - Primary accent color for interactive elements
 * @property {string} SUCCESS_COLOR - Color for success states
 * @property {string} DANGER_COLOR - Color for error/danger states
 * @property {string} WARNING_COLOR - Color for warning states
 */
export const CSS_VARIABLES = {
    BG_COLOR: '--bg-color',
    CARD_BG: '--card-bg',
    TEXT_PRIMARY: '--text-primary',
    TEXT_SECONDARY: '--text-secondary',
    ACCENT_COLOR: '--accent-color',
    SUCCESS_COLOR: '--success-color',
    DANGER_COLOR: '--danger-color',
    WARNING_COLOR: '--warning-color',
} as const;

/**
 * Custom event names used for storage-related operations.
 * These events are dispatched on the window object.
 * @namespace STORAGE_EVENTS
 * @property {string} SHIP_UPDATED - Dispatched when ship data is updated
 * @property {string} DATA_CLEARED - Dispatched when user data is cleared
 * @property {string} DATA_IMPORTED - Dispatched when data is imported
 */
export const STORAGE_EVENTS = {
    SHIP_UPDATED: 'ship_updated',
    DATA_CLEARED: 'data_cleared',
    DATA_IMPORTED: 'data_imported',
} as const;

/**
 * User-facing error messages.
 * @namespace ERROR_MESSAGES
 * @property {string} INVALID_DATA_FORMAT - Shown when imported data is invalid
 * @property {string} STORAGE_LIMIT_EXCEEDED - Shown when local storage is full
 * @property {string} IMPORT_FAILED - Shown when data import fails
 * @property {string} EXPORT_FAILED - Shown when data export fails
 */
export const ERROR_MESSAGES = {
    LOAD_SHIPS: 'Failed to load ships data',
    SAVE_DATA: 'Failed to save data',
    LOAD_STORAGE: 'Failed to load saved data',
    INVALID_FILE: 'Invalid file format',
    NETWORK_ERROR: 'Network error occurred',
    UNKNOWN_ERROR: 'An unknown error occurred',
} as const;

export const SUCCESS_MESSAGES = {
    DATA_SAVED: 'Data saved successfully',
    DATA_CLEARED: 'Data cleared successfully',
    DATA_IMPORTED: 'Data imported successfully',
    SHIP_COMPLETED: 'Ship completed!',
} as const;
