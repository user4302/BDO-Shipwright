import { useState, useCallback, useEffect } from 'react';
import type { Ship, TrackedData } from '../types/ships';
import { APP_CONFIG } from '../lib/constants';
import shipsData from '../data/ships.json';

// Destructure configuration constants
const { STORAGE_KEY, DATA_SCHEMA_VERSION } = APP_CONFIG;

/**
 * Custom React hook for managing ship building progress and state.
 * Handles loading/saving ship data to/from local storage and provides methods
 * to update ship requirements and track progress.
 *
 * @returns {Object} An object containing:
 *   - ships: Array of ship objects with their current progress
 *   - loading: Boolean indicating if data is being loaded
 *   - quickViewShipId: ID of the currently selected ship for quick view
 *   - setShips: Function to update the ships array
 *   - setQuickViewShipId: Function to set the quick view ship ID
 *   - handleUpdateProgress: Function to update progress of a ship's material
 *   - updateShipRequirements: Function to update requirements for a specific ship
 *   - initializeShips: Function to initialize ships with default values
 */
export const useShips = () => {
    // State for storing the list of ships and their progress
    const [ships, setShips] = useState<Ship[]>([]);

    // Loading state to handle initial data loading
    const [loading, setLoading] = useState(true);

    // Track which ship is currently in quick view mode
    const [quickViewShipId, setQuickViewShipId] = useState<number | null>(null);

    /**
     * Saves the current ship data to local storage.
     */
    const saveToLocalStorage = useCallback((shipsData: Ship[]) => {
        try {
            const trackedData: TrackedData = {
                version: DATA_SCHEMA_VERSION,
                lastUpdated: new Date().toISOString(),
                ships: shipsData.map(ship => ({
                    id: ship.id,
                    isCompleted: ship.isCompleted || false,
                    requirements: ship.requirements.map(req => ({
                        item: req.item,
                        collected: req.collected || 0,
                        processingProgress: req.processingProgress
                    }))
                })),
                quickViewShipId: quickViewShipId || undefined
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(trackedData));
        } catch (error) {
            console.error('Error saving to local storage:', error);
        }
    }, [quickViewShipId]);

    /**
     * Loads ship data from local storage.
     */
    const loadFromLocalStorage = useCallback((): Ship[] | null => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return null;

            const parsed = JSON.parse(data);

            if (parsed.version === DATA_SCHEMA_VERSION && parsed.ships) {
                const trackedData = parsed as TrackedData;
                if (trackedData.quickViewShipId !== undefined) {
                    setQuickViewShipId(trackedData.quickViewShipId);
                }

                return (shipsData as Ship[]).map(ship => {
                    const trackedShip = trackedData.ships.find(s => s.id === ship.id);
                    if (!trackedShip) return ship;

                    return {
                        ...ship,
                        isCompleted: trackedShip.isCompleted || false,
                        requirements: ship.requirements.map(req => {
                            const trackedReq = trackedShip.requirements.find(r => r.item === req.item);
                            return {
                                ...req,
                                collected: trackedReq?.collected || 0,
                                processingProgress: trackedReq?.processingProgress
                            };
                        })
                    };
                });
            }
            return null;
        } catch (error) {
            console.error('Error loading from local storage:', error);
            return null;
        }
    }, []);

    /**
     * Initializes the ships data with default values.
     */
    const initializeShips = useCallback((): Ship[] => {
        return (shipsData as Ship[]).map(ship => ({
            ...ship,
            isCompleted: false,
            requirements: ship.requirements.map(req => ({
                ...req,
                collected: 0
            }))
        }));
    }, []);

    // Load ship data from localStorage when the component mounts
    useEffect(() => {
        const savedShips = loadFromLocalStorage();
        // If no saved data exists, initialize with default values
        setShips(savedShips || initializeShips());
        setLoading(false);
    }, [loadFromLocalStorage, initializeShips]);

    // Auto-save ship data whenever it changes
    useEffect(() => {
        // Only save if we have ships data to prevent saving empty state
        if (ships.length > 0) {
            // Use a deep comparison to prevent unnecessary saves
            const shouldSave = JSON.stringify(ships) !== JSON.stringify(loadFromLocalStorage() || []);
            if (shouldSave) {
                saveToLocalStorage(ships);
            }
        }
    }, [ships, saveToLocalStorage, loadFromLocalStorage]);

    /**
     * Updates the collected quantity for a specific material requirement of a ship.
     */
    const updateShipRequirements = useCallback((ship: Ship, materialIndex: number, collected: number): Ship => {
        const updatedRequirements = [...ship.requirements];
        const requirement = { ...updatedRequirements[materialIndex] }; // Create a new requirement object
        const newCollected = Math.max(0, Math.min(requirement.quantity, isNaN(collected) ? 0 : collected));

        // Only update if the value has changed
        if (requirement.collected === newCollected) {
            return ship;
        }

        updatedRequirements[materialIndex] = {
            ...requirement,
            collected: newCollected
        };

        const isCompleted = updatedRequirements.every(
            req => (req.collected || 0) >= req.quantity
        );

        // Only return a new ship object if something actually changed
        return {
            ...ship,
            requirements: updatedRequirements,
            isCompleted: ship.isCompleted !== isCompleted ? isCompleted : ship.isCompleted
        };
    }, []);

    /**
     * Handles progress updates for ship materials.
     */
    const handleUpdateProgress = useCallback((shipId: number, materialIndex: number, collected: number) => {
        setShips(prevShips => {
            return prevShips.map(ship => {
                if (ship.id === shipId) {
                    const updatedRequirements = [...ship.requirements];
                    const requirement = { ...updatedRequirements[materialIndex] };

                    // Only update if the value has changed
                    if (requirement.collected === collected) {
                        return ship; // No change needed
                    }

                    updatedRequirements[materialIndex] = {
                        ...requirement,
                        collected: collected
                    };

                    // Check if all requirements are completed
                    const isCompleted = updatedRequirements.every(
                        req => (req.collected || 0) >= req.quantity
                    );

                    // Return a new ship object with updated requirements
                    return {
                        ...ship,
                        requirements: updatedRequirements,
                        isCompleted: isCompleted
                    };
                }
                return ship; // Return unchanged ship
            });
        });
    }, []);

    // Expose the state and methods to components that use this hook
    return {
        ships,                   // The complete list of ships with their current state
        loading,                 // Loading state indicator
        quickViewShipId,         // ID of the ship currently in quick view
        setShips,                // Function to update the ships array
        setQuickViewShipId,      // Function to set which ship is in quick view
        handleUpdateProgress,    // Handler for material progress updates
        updateShipRequirements,  // Function to update ship requirements
        initializeShips          // Function to initialize ships with default values
    };
};

export default useShips;
