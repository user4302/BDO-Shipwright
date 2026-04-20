import { useCallback } from 'react';
import { Ship, SavedData } from '@/types/ships';

const DATA_SCHEMA_VERSION = '1.0';

/**
 * Hook for managing data import and export functionality
 * @param setShips - Function to update ships state
 * @param selectedShip - Currently selected ship
 * @param setSelectedShip - Function to update selected ship state
 * @param validateShipData - Function to validate ship data
 * @returns Object containing import/export functions
 */
export const useDataImportExport = (
    setShips: React.Dispatch<React.SetStateAction<Ship[]>>,
    selectedShip: Ship | null,
    setSelectedShip: React.Dispatch<React.SetStateAction<Ship | null>>,
    validateShipData: (data: any) => data is SavedData
) => {
    /**
     * Export ships data to JSON file
     * @param ships - Array of ships to export
     */
    const exportData = useCallback((ships: Ship[]) => {
        try {
            const dataToExport = {
                version: DATA_SCHEMA_VERSION,
                lastUpdated: new Date().toISOString(),
                ships: ships.map(ship => ({
                    id: ship.id,
                    isCompleted: ship.isCompleted || false,
                    requirements: ship.requirements.map(req => ({
                        item: req.item,
                        collected: req.collected || 0,
                        processingProgress: req.processingProgress,
                        barteringProgress: req.barteringProgress
                    }))
                }))
            };

            const dataStr = JSON.stringify(dataToExport, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

            const exportFileDefaultName = `bdo-ship-tracker-${new Date().toISOString().split('T')[0]}.json`;

            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
        } catch (error) {
            console.error('Error exporting data:', error);
        }
    }, []);

    /**
     * Import ships data from JSON file
     * @param event - File input change event
     */
    const importData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const fileReader = new FileReader();
        const file = event.target.files?.[0];

        if (!file) return;

        fileReader.readAsText(file, 'UTF-8');
        fileReader.onload = e => {
            try {
                const content = e.target?.result as string;
                const importedData = JSON.parse(content);

                if (validateShipData(importedData)) {
                    setShips(importedData.ships);
                    if (selectedShip) {
                        const updatedShip = importedData.ships.find((s: Ship) => s.id === selectedShip.id);
                        if (updatedShip) setSelectedShip(updatedShip);
                    }
                } else {
                    alert('Invalid data format. Please import a valid backup file.');
                }
            } catch (error) {
                console.error('Error importing data:', error);
                alert('Error importing data. Please check the file and try again.');
            }
        };
    }, [setShips, selectedShip, setSelectedShip, validateShipData]);

    return {
        exportData,
        importData
    };
};
