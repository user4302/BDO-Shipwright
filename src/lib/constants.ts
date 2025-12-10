/**
 * Application constants
 */

export const APP_CONFIG = {
    STORAGE_KEY: 'bdo_ship_tracker_data',
    DATA_SCHEMA_VERSION: '1.0',
    APP_VERSION: '0.12.11',
    BDOCODEX_URL_PREFIX: 'https://bdocodex.com/us/item/',
    DEBOUNCE_DELAY: 300,
    ANIMATION_DURATION: 300,
} as const;

export const SHIP_TYPES = {
    EPHORIA: 'Epheria',
    BARTALI: 'Bartali',
    AVALON: 'Avalon',
    CARAVEL: 'Caravel',
    GALLEASS: 'Galleass',
    FRIGATE: 'Frigate',
    CARRACK: 'Carrack',
} as const;

export const UI_CONSTANTS = {
    MAX_QUANTITY: 999,
    MIN_QUANTITY: 0,
    DEFAULT_PAGE_SIZE: 20,
    MAX_POPUP_WIDTH: 600,
    MOBILE_BREAKPOINT: 768,
    TABLET_BREAKPOINT: 1024,
} as const;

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

export const STORAGE_EVENTS = {
    SHIP_UPDATED: 'ship_updated',
    DATA_CLEARED: 'data_cleared',
    DATA_IMPORTED: 'data_imported',
} as const;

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
