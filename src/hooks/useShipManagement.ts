import { useCallback } from 'react';
import { Ship } from '@/types/ships';

const STORAGE_KEY = 'bdo_ship_tracker_data';

/**
 * Custom hook for managing ship-related operations
 * @param {Function} initializeShips - Function to initialize ships with default values
 * @param {Function} setShips - State setter for ships
 * @param {Function} setSelectedShip - State setter for selected ship
 * @returns {Object} Ship management functions
 */
export const useShipManagement = (
    initializeShips: () => Ship[],
    setShips: React.Dispatch<React.SetStateAction<Ship[]>>,
    setSelectedShip: (ship: Ship | null) => void
) => {
    /**
     * Resets all progress to default values.
     * Shows a confirmation dialog before proceeding.
     * @returns {void}
     */
    const resetProgress = useCallback(() => {
        if (window.confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
            const defaultShips = initializeShips();
            setShips(defaultShips);
            setSelectedShip(null);
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [initializeShips, setShips, setSelectedShip]);

    return {
        resetProgress
    };
};
