import { useState, useCallback, useEffect } from 'react';
import type { Ship, TrackedData } from '@/types/ships';
import { APP_CONFIG } from '@/lib/constants';
import shipsData from '../data/ships.json';

const { STORAGE_KEY, DATA_SCHEMA_VERSION } = APP_CONFIG;

export const useShips = () => {
    const [ships, setShips] = useState<Ship[]>([]);
    const [loading, setLoading] = useState(true);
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

    // Load data on mount
    useEffect(() => {
        const savedShips = loadFromLocalStorage();
        setShips(savedShips || initializeShips());
        setLoading(false);
    }, [loadFromLocalStorage, initializeShips]);

    // Save data when it changes
    useEffect(() => {
        if (ships.length > 0) {
            saveToLocalStorage(ships);
        }
    }, [ships, saveToLocalStorage]);

    /**
     * Updates the collected quantity for a specific material requirement of a ship.
     */
    const updateShipRequirements = useCallback((ship: Ship, materialIndex: number, collected: number): Ship => {
        const updatedRequirements = [...ship.requirements];
        const requirement = updatedRequirements[materialIndex];
        const newCollected = Math.max(0, Math.min(requirement.quantity, isNaN(collected) ? 0 : collected));

        updatedRequirements[materialIndex] = {
            ...requirement,
            collected: newCollected
        };

        const isCompleted = updatedRequirements.every(
            req => (req.collected || 0) >= req.quantity
        );

        return {
            ...ship,
            requirements: updatedRequirements,
            isCompleted
        };
    }, []);

    /**
     * Handles progress updates for ship materials.
     */
    const handleUpdateProgress = useCallback((shipId: number, materialIndex: number, collected: number) => {
        setShips(prevShips =>
            prevShips.map(ship => {
                if (ship.id === shipId) {
                    return updateShipRequirements(ship, materialIndex, collected);
                }
                return ship;
            })
        );
    }, [updateShipRequirements]);

    return {
        ships,
        loading,
        quickViewShipId,
        setShips,
        setQuickViewShipId,
        handleUpdateProgress,
        updateShipRequirements
    };
};

export default useShips;
