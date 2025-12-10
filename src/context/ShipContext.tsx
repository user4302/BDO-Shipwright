import React, { createContext, useContext, useCallback, useMemo } from 'react';
import type { Ship } from '@/types/ships';
import useShips from '@/hooks/useShips';

type ProcessingMaterialProgress = {
    name: string;
    collected: number;
};

type ShipContextType = {
    ships: Ship[];
    loading: boolean;
    quickViewShipId: number | null;
    selectedShip: Ship | null;
    setSelectedShip: (ship: Ship | null) => void;
    handleUpdateProgress: (shipId: number, materialIndex: number, collected: number) => void;
    handleIncrement: (shipId: number, materialIndex: number) => void;
    handleDecrement: (shipId: number, materialIndex: number) => void;
    handleItemIncrement: (shipId: number, itemName: string) => void;
    handleItemDecrement: (shipId: number, itemName: string) => void;
    handleManualInput: (shipId: number, materialIndex: number, value: string) => void;
    setQuickViewShipId: (id: number | null) => void;
};

const ShipContext = createContext<ShipContextType | undefined>(undefined);

export const ShipProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const {
        ships,
        loading,
        quickViewShipId,
        setShips,
        setQuickViewShipId: setQuickViewShipIdFromHook,
        handleUpdateProgress,
        updateShipRequirements
    } = useShips();

    const [selectedShip, setSelectedShip] = React.useState<Ship | null>(null);

    const handleIncrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const requirement = selectedShip.requirements[materialIndex];
            const current = requirement.collected || 0;
            if (current < requirement.quantity) {
                handleUpdateProgress(shipId, materialIndex, current + 1);
            }
        }
    }, [selectedShip, handleUpdateProgress]);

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

    const handleItemDecrement = useCallback((shipId: number, itemName: string) => {
        const ship = ships.find(s => s.id === shipId);
        if (!ship) return;

        const materialIndex = ship.requirements.findIndex(req => req.item === itemName);
        if (materialIndex === -1) return;

        const current = ship.requirements[materialIndex].collected || 0;
        handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
    }, [ships, handleUpdateProgress]);

    const handleDecrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const current = selectedShip.requirements[materialIndex].collected || 0;
            handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
        }
    }, [selectedShip, handleUpdateProgress]);

    const handleManualInput = useCallback((shipId: number, materialIndex: number, value: string) => {
        const numValue = parseInt(value, 10);
        handleUpdateProgress(shipId, materialIndex, numValue);
    }, [handleUpdateProgress]);

    const setQuickViewShipId = useCallback((id: number | null) => {
        setQuickViewShipIdFromHook(id);
    }, [setQuickViewShipIdFromHook]);

    // Processing related functions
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

    const value = useMemo(() => ({
        ships,
        loading,
        quickViewShipId,
        selectedShip,
        setSelectedShip,
        handleUpdateProgress,
        handleIncrement,
        handleDecrement,
        handleItemIncrement,
        handleItemDecrement,
        handleManualInput,
        setQuickViewShipId,
        onSaveProcessingProgress,
        getSavedProgress
    }), [
        ships,
        loading,
        quickViewShipId,
        selectedShip,
        handleUpdateProgress,
        handleIncrement,
        handleDecrement,
        handleItemIncrement,
        handleItemDecrement,
        handleManualInput,
        onSaveProcessingProgress,
        getSavedProgress
    ]);

    return (
        <ShipContext.Provider value={value}>
            {children}
        </ShipContext.Provider>
    );
};

export const useShipContext = () => {
    const context = useContext(ShipContext);
    if (context === undefined) {
        throw new Error('useShipContext must be used within a ShipProvider');
    }
    return context;
};

export default ShipContext;
