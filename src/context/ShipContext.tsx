import React, { createContext, useContext, useCallback, useMemo } from 'react';
import type { Ship } from '../types/ships';
import useShips from '../hooks/useShips';

/**
 * Represents the progress of a processing material
 * @property {string} name - The name of the material
 * @property {number} collected - The number of items collected for this material
 */
type ProcessingMaterialProgress = {
    name: string;
    collected: number;
};

/**
 * The shape of the ShipContext value
 * @property {Ship[]} ships - List of all available ships
 * @property {boolean} loading - Loading state for ships data
 * @property {number | null} quickViewShipId - ID of the ship currently in quick view
 * @property {Ship | null} selectedShip - Currently selected ship
 * @property {(ship: Ship | null) => void} setSelectedShip - Function to set the selected ship
 * @property {(shipId: number, materialIndex: number, collected: number) => void} handleUpdateProgress - Update progress for a material
 * @property {(shipId: number, materialIndex: number) => void} handleIncrement - Increment material count by index
 * @property {(shipId: number, materialIndex: number) => void} handleDecrement - Decrement material count by index
 * @property {(shipId: number, itemName: string) => void} handleItemIncrement - Increment material count by item name
 * @property {(shipId: number, itemName: string) => void} handleItemDecrement - Decrement material count by item name
 * @property {(shipId: number, materialIndex: number, value: string) => void} handleManualInput - Handle manual input of material count
 * @property {(id: number | null) => void} setQuickViewShipId - Set the quick view ship ID
 */
type ShipContextType = {
    ships: Ship[];
    loading: boolean;
    quickViewShipId: number | null;
    selectedShip: Ship | null;
    setSelectedShip: (ship: Ship | null) => void;
    setShips: React.Dispatch<React.SetStateAction<Ship[]>>;
    handleUpdateProgress: (shipId: number, materialIndex: number, collected: number) => void;
    handleIncrement: (shipId: number, materialIndex: number) => void;
    handleDecrement: (shipId: number, materialIndex: number) => void;
    handleItemIncrement: (shipId: number, itemName: string) => void;
    handleItemDecrement: (shipId: number, itemName: string) => void;
    handleManualInput: (shipId: number, materialIndex: number, value: string) => void;
    setQuickViewShipId: (id: number | null) => void;
    initializeShips: () => Ship[];
    getSavedProgress: (itemName: string, materialName: string) => number;
};

const ShipContext = createContext<ShipContextType | undefined>(undefined);

/**
 * ShipProvider component that provides ship-related state and actions to its children
 * 
 * @component
 * @example
 * ```tsx
 * <ShipProvider>
 *   <App />
 * </ShipProvider>
 * ```
 * 
 * @param {Object} props - The component props
 * @param {React.ReactNode} props.children - Child components that will have access to the ship context
 * @returns {React.ReactElement} The provider component
 */
export const ShipProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const {
        ships,
        loading,
        quickViewShipId,
        setQuickViewShipId: setQuickViewShipIdFromHook,
        handleUpdateProgress,
        setShips,
        updateShipRequirements,
        initializeShips
    } = useShips();

    // State for the currently selected ship
    const [selectedShip, setSelectedShip] = React.useState<Ship | null>(null);

    /**
     * Increments the collected count for a specific material by index
     * @param {number} shipId - The ID of the ship
     * @param {number} materialIndex - Index of the material in the requirements array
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
     * Increments the collected count for a specific material by item name
     * @param {number} shipId - The ID of the ship
     * @param {string} itemName - Name of the material item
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
     * Decrements the collected count for a specific material by item name
     * @param {number} shipId - The ID of the ship
     * @param {string} itemName - Name of the material item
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
  * Decrements the collected count for a specific material by index
  * @param {number} shipId - The ID of the ship
  * @param {number} materialIndex - Index of the material in the requirements array
  */
    const handleDecrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const current = selectedShip.requirements[materialIndex].collected || 0;
            handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
        }
    }, [selectedShip, handleUpdateProgress]);

    /**
     * Handles manual input of collected count for a material
     * @param {number} shipId - The ID of the ship
     * @param {number} materialIndex - Index of the material in the requirements array
     * @param {string} value - The new value for the collected count
     */
    const handleManualInput = useCallback((shipId: number, materialIndex: number, value: string) => {
        const numValue = parseInt(value, 10);
        handleUpdateProgress(shipId, materialIndex, numValue);
    }, [handleUpdateProgress]);

    /**
     * Sets the quick view ship ID
     * @param {number | null} id - The ID of the ship to show in quick view
     */
    const setQuickViewShipId = useCallback((id: number | null) => {
        setQuickViewShipIdFromHook(id);
    }, [setQuickViewShipIdFromHook]);

    /**
 * Saves the progress of processing materials for a specific item
 * @param {string} itemName - The name of the item being processed
 * @param {ProcessingMaterialProgress[]} materials - Array of materials with their collected counts
 */
    const onSaveProcessingProgress = useCallback((itemName: string, materials: ProcessingMaterialProgress[]) => {
        setShips(prevShips => {
            const updatedShips = [...prevShips];
            const shipIndex = updatedShips.findIndex(ship =>
                ship.requirements.some((req: any) => req.item === itemName)
            );

            if (shipIndex !== -1) {
                updatedShips[shipIndex] = {
                    ...updatedShips[shipIndex],
                    requirements: updatedShips[shipIndex].requirements.map((req: any) => {
                        if (req.item === itemName) {
                            const existingProgress = req.processingProgress || [];
                            const progressIndex = existingProgress.findIndex((p: any) => p.itemName === itemName);

                            const newProgress = [...existingProgress];
                            if (progressIndex !== -1) {
                                newProgress[progressIndex] = { itemName, materials };
                            } else {
                                newProgress.push({ itemName, materials });
                            }

                            return {
                                ...req,
                                processingProgress: newProgress
                            };
                        }
                        return req;
                    })
                };
            }
            return updatedShips;
        });
    }, []);

    /**
     * Retrieves the saved progress for a specific material
     * @param {string} itemName - The name of the item
     * @param {string} materialName - The name of the material
     * @returns {number} The number of collected items for the material
     */
    const getSavedProgress = useCallback((itemName: string, materialName: string): number => {
        const ship = ships.find(ship =>
            ship.requirements.some((req: any) => req.item === itemName)
        );

        if (ship) {
            const requirement = ship.requirements.find((req: any) => req.item === itemName);
            if (requirement?.processingProgress) {
                const progress = requirement.processingProgress.find((p: any) => p.itemName === itemName);
                if (progress) {
                    const material = progress.materials.find((m: any) => m.name === materialName);
                    return material?.collected || 0;
                }
            }
        }
        return 0;
    }, [ships]);

    // Memoize the context value to prevent unnecessary re-renders
    const contextValue = React.useMemo(() => ({
        ships,
        loading,
        quickViewShipId,
        selectedShip,
        setSelectedShip,
        setShips,
        handleUpdateProgress,
        handleIncrement,
        handleDecrement,
        handleItemIncrement,
        handleItemDecrement,
        handleManualInput,
        setQuickViewShipId: setQuickViewShipIdFromHook,
        initializeShips,
        onSaveProcessingProgress,
        getSavedProgress
    }), [
        ships,
        loading,
        quickViewShipId,
        selectedShip,
        setShips,
        handleUpdateProgress,
        handleIncrement,
        handleDecrement,
        handleItemIncrement,
        handleItemDecrement,
        handleManualInput,
        setQuickViewShipIdFromHook,
        onSaveProcessingProgress,
        getSavedProgress
    ]);

    return (
        <ShipContext.Provider value={contextValue}>
            {children}
        </ShipContext.Provider>
    );
};

/**
 * Custom hook to access the ship context
 * @returns {ShipContextType} The ship context value
 * @throws {Error} If used outside of a ShipProvider
 */
export const useShipContext = () => {
    const context = useContext(ShipContext);
    if (context === undefined) {
        throw new Error('useShipContext must be used within a ShipProvider');
    }
    return context;
};

export default ShipContext;
