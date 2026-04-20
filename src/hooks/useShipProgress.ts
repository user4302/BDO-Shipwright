import { useCallback } from 'react';
import { Ship } from '@/types/ships';

/**
 * Hook for managing ship progress tracking and updates
 * @param ships - Array of ships
 * @param setShips - Function to update ships state
 * @param selectedShip - Currently selected ship
 * @param setSelectedShip - Function to update selected ship state
 * @returns Object containing progress management functions
 */
export const useShipProgress = (
    ships: Ship[],
    setShips: React.Dispatch<React.SetStateAction<Ship[]>>,
    selectedShip: Ship | null,
    setSelectedShip: React.Dispatch<React.SetStateAction<Ship | null>>
) => {
    /**
     * Update ship requirements with new collected amount
     * @param ship - Ship to update
     * @param materialIndex - Index of material to update
     * @param collected - New collected amount
     * @returns Updated ship object
     */
    const updateShipRequirements = useCallback((ship: Ship, materialIndex: number, collected: number) => {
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
     * Handle progress update for a specific ship and material
     * @param shipId - ID of ship to update
     * @param materialIndex - Index of material to update
     * @param collected - New collected amount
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

        if (selectedShip?.id === shipId) {
            const updatedShip = updateShipRequirements(selectedShip, materialIndex, collected);
            setSelectedShip(updatedShip);
        }
    }, [selectedShip, updateShipRequirements, setShips, setSelectedShip]);

    /**
     * Increment collected amount for a material
     * @param shipId - ID of ship
     * @param materialIndex - Index of material to increment
     */
    const handleIncrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const requirement = selectedShip.requirements[materialIndex];
            const current = requirement.collected || 0;
            if (current < requirement.quantity) {
                handleUpdateProgress(shipId, materialIndex, current + 1);
            }
        }
    }, [selectedShip, handleUpdateProgress]);

    /**
     * Increment collected amount for a material by item name
     * @param shipId - ID of ship
     * @param itemName - Name of material to increment
     */
    const handleItemIncrement = useCallback((shipId: number, itemName: string) => {
        const ship = ships.find(s => s.id === shipId);
        if (!ship) return;

        const materialIndex = ship.requirements.findIndex(req => req.item === itemName);
        if (materialIndex === -1) return;

        const requirement = ship.requirements[materialIndex];
        const current = requirement.collected || 0;
        if (current < requirement.quantity) {
            handleUpdateProgress(shipId, materialIndex, current + 1);
        }
    }, [ships, handleUpdateProgress]);

    /**
     * Decrement collected amount for a material by item name
     * @param shipId - ID of ship
     * @param itemName - Name of material to decrement
     */
    const handleItemDecrement = useCallback((shipId: number, itemName: string) => {
        const ship = ships.find(s => s.id === shipId);
        if (!ship) return;

        const materialIndex = ship.requirements.findIndex(req => req.item === itemName);
        if (materialIndex === -1) return;

        const current = ship.requirements[materialIndex].collected || 0;
        handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
    }, [ships, handleUpdateProgress]);

    /**
     * Decrement collected amount for a material
     * @param shipId - ID of ship
     * @param materialIndex - Index of material to decrement
     */
    const handleDecrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const current = selectedShip.requirements[materialIndex].collected || 0;
            handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
        }
    }, [selectedShip, handleUpdateProgress]);

    /**
     * Handle manual input for collected amount
     * @param shipId - ID of ship
     * @param materialIndex - Index of material to update
     * @param value - New value as string
     */
    const handleManualInput = useCallback((shipId: number, materialIndex: number, value: string) => {
        const numValue = parseInt(value, 10);
        handleUpdateProgress(shipId, materialIndex, numValue);
    }, [handleUpdateProgress]);

    return {
        updateShipRequirements,
        handleUpdateProgress,
        handleIncrement,
        handleDecrement,
        handleManualInput,
        handleItemIncrement,
        handleItemDecrement
    };
};
