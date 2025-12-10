import { SavedData } from '@/types/ships';

/**
 * Validates if the provided data matches the expected SavedData structure.
 * @param {any} data - The data to validate
 * @returns {boolean} True if the data is valid, false otherwise
 */
export const validateShipData = (data: any): data is SavedData => {
    return (
        data &&
        data.version === '1.0' && // Using the constant value since we can't import from App.tsx
        Array.isArray(data.ships) &&
        data.ships.every((ship: any) =>
            typeof ship === 'object' &&
            'id' in ship &&
            'ship_name' in ship &&
            Array.isArray(ship.requirements)
        )
    );
};
