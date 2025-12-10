/**
 * Main application component for the BDO Ship Building Tracker.
 * This component manages the application state, data persistence, and renders the UI.
 * It handles ship tracking, progress management, and user interactions.
 * 
 * @component
 * @returns {JSX.Element} The rendered application
 */
import { useState, useCallback, useRef } from 'react';
import './App.css';
import ShipList from './components/organisms/ShipList';
import ShipDetails from './components/organisms/ShipDetails/ShipDetails';
import ProcessingModal from './components/organisms/ProcessingModal/ProcessingModal';
import QuickViewModal from './components/organisms/QuickViewModal/QuickViewModal';
import Button from './components/atoms/Button/Button';
import { useShipContext } from './context/ShipContext';
import { useShipManagement } from './hooks/useShipManagement';
import { prepareProcessingData } from './utils/processingUtils';
import Icon from './components/atoms/Icon/Icon';
import type { Ship } from './types/ships';
import { validateShipData } from './utils/validation';

/**
 * Key used for storing data in localStorage
 * @constant {string}
 */
const STORAGE_KEY = 'bdo_ship_tracker_data';

/**
 * Current schema version for data structure validation
 * @constant {string}
 */
const DATA_SCHEMA_VERSION = '1.0';

/**
 * Current application version for reference
 * @constant {string}
 */
const APP_VERSION = '0.13.7';

/**
 * Base URL for BDO Codex item lookups
 * @constant {string}
 */
// BDO Codex URL prefix for item lookups
// const BDOCODEX_URL_PREFIX = "https://bdocodex.com/us/item/";

function App() {
    // Use the ship context for state management
    const {
        ships,
        loading,
        quickViewShipId,
        setQuickViewShipId,
        selectedShip,
        setSelectedShip,
        setShips,
        handleUpdateProgress
    } = useShipContext();

    /**
     * Controls mobile menu visibility
     * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
     */
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    /**
     * Controls quick view popup visibility
     * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
     */
    const [isQuickViewPopupOpen, setIsQuickViewPopupOpen] = useState(false);

    /**
     * Reference to the menu element for handling click outside events
     * @type {React.RefObject<HTMLDivElement>}
     */
    const menuRef = useRef<HTMLDivElement>(null);

    /**
     * State for the processing popup/modal
     * @type {[{
     *   isOpen: boolean,
     *   itemName: string,
     *   requiredQuantity: number,
     *   materials: any[],
     *   requirementItem: string
     * }, React.Dispatch<React.SetStateAction<{
     *   isOpen: boolean,
     *   itemName: string,
     *   requiredQuantity: number,
     *   materials: any[],
     *   requirementItem: string
     * }>>]}
     */
    const [popupData, setPopupData] = useState<{
        isOpen: boolean;        // Whether the popup is currently visible
        itemName: string;       // Display name of the item being processed
        requiredQuantity: number; // Total quantity of the item needed
        materials: any[];       // Array of materials required for processing
        requirementItem: string; // The original item this processing is for
    }>({
        isOpen: false,
        itemName: '',
        requiredQuantity: 0,
        materials: [],
        requirementItem: ''
    });


    /**
     * Handles ship selection from the ship list.
     * @param {Ship} ship - The selected ship
     */
    const handleShipSelect = useCallback((ship: Ship) => {
        setSelectedShip(ship);
    }, [setSelectedShip]);

    /**
     * Handles navigation back to the ship list view.
     */
    const handleBackToList = useCallback(() => {
        setSelectedShip(null);
    }, [setSelectedShip]);


    /**
     * Saves the processing progress for an item.
     * @param {string} itemName - Name of the item being processed
     * @param {any} materials - The materials and their quantities
     */
    const onSaveProcessingProgress = useCallback((itemName: string, materials: any) => {
        // Find the ship and requirement index that matches the item being processed
        ships.forEach((ship, shipIndex) => {
            const requirementIndex = ship.requirements.findIndex(req => req.item === popupData.requirementItem);
            if (requirementIndex !== -1) {
                handleUpdateProgress(ship.id, requirementIndex, materials);
            }
        });
    }, [ships, handleUpdateProgress, popupData.requirementItem]);

    /**
     * Gets the saved progress for a specific material.
     * @param {string} itemName - Name of the item
     * @param {string} materialName - Name of the material
     * @returns {number} The collected quantity
     */
    const getSavedProgress = useCallback((itemName: string, materialName: string): number => {
        const ship = ships.find(ship =>
            ship.requirements.some((req: any) => req.item === popupData.requirementItem)
        );

        if (ship) {
            const requirement = ship.requirements.find((req: any) => req.item === popupData.requirementItem);
            if (requirement?.processingProgress) {
                const progress = requirement.processingProgress.find((p: any) => p.itemName === itemName);
                if (progress) {
                    const material = progress.materials.find((m: any) => m.name === materialName);
                    return material?.collected || 0;
                }
            }
        }
        return 0;
    }, [ships, popupData.requirementItem]);

    /**
     * Exports the current ship data as a JSON file.
     */
    const exportData = useCallback(() => {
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
                        processingProgress: req.processingProgress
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
    }, [ships]);

    /**
     * Handles importing ship data from a JSON file.
     * @param {React.ChangeEvent<HTMLInputElement>} event - The file input change event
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
                    // Reset all ships with the imported data
                    const updatedShips = ships.map(ship => {
                        const importedShip = importedData.ships.find((s: Ship) => s.id === ship.id);
                        if (!importedShip) return ship;

                        return {
                            ...ship,
                            isCompleted: importedShip.isCompleted || false,
                            requirements: ship.requirements.map(req => {
                                const importedReq = importedShip.requirements.find((r: any) => r.item === req.item);
                                return importedReq
                                    ? { ...req, collected: importedReq.collected || 0, processingProgress: importedReq.processingProgress }
                                    : req;
                            })
                        };
                    });

                    // Update the ships state
                    setShips(updatedShips);

                    // Update the selected ship if needed
                    if (selectedShip) {
                        const updatedShip = updatedShips.find(s => s.id === selectedShip.id);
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
    }, [ships, selectedShip, setShips, setSelectedShip]);

    // Function to initialize ships with default values
    const initializeShips = useCallback((): Ship[] => {
        // This should return the default ships data structure
        // You can import it from your data file or define it here
        return ships.map(ship => ({
            ...ship,
            isCompleted: false,
            requirements: ship.requirements.map(req => ({
                ...req,
                collected: 0,
                processingProgress: []
            }))
        }));
    }, [ships]);

    // Initialize ship management hook with correct types
    const { resetProgress } = useShipManagement(
        initializeShips,
        setShips,
        (ship: Ship | null) => setSelectedShip(ship)
    );


    /**
     * Handles clicks on the processing button for an item.
     * @param {string} itemName - Name of the item
     * @param {any} item - The item data
     * @param {number} requiredQuantity - Total quantity needed
     * @param {string} requirementItem - The original requirement item name
     */
    // Handle processing click for items
    const handleProcessingClick = useCallback((itemName: string, item: any, requiredQuantity: number, requirementItem: string) => {
        if (!selectedShip) return;

        const processingData = prepareProcessingData(itemName, item, requiredQuantity, requirementItem);
        if (!processingData) return;

        setPopupData({
            isOpen: true,
            ...processingData
        });
    }, [selectedShip]);

    // Show loading state while data is being loaded
    if (loading) {
        return (
            <div className="loading">
                <div className="loading-spinner"></div>
                <p>Loading ships data...</p>
            </div>
        );
    }

    return (
        <div className="app">
            <header className="app-header">
                <div className="header-content">
                    <h1>BDO Ship Building Tracker v{APP_VERSION}</h1>
                    <div className="header-actions">
                        <Button
                            variant="ghost"
                            size="sm"  // or "xs" for extra small
                            onClick={() => setIsQuickViewPopupOpen(true)}
                            aria-label="Set Quick View"
                        >
                            <Icon name="star" />
                        </Button>
                        <div className="hamburger-menu" ref={menuRef}>
                            <Button
                                variant="ghost"
                                size="sm"
                                className={`hamburger ${isMenuOpen ? 'open' : ''}`}
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                aria-label="Menu"
                            >
                                <span></span>
                                <span></span>
                                <span></span>
                            </Button>
                            {isMenuOpen && (
                                <div className="dropdown-menu">
                                    <input
                                        type="file"
                                        id="import-file"
                                        accept=".json"
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                            importData(e);
                                            setIsMenuOpen(false);
                                        }}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="md"
                                        onClick={() => document.getElementById('import-file')?.click()}
                                        className="menu-item w-full justify-start"
                                    >
                                        Import Data
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="md"
                                        onClick={() => {
                                            exportData();
                                            setIsMenuOpen(false);
                                        }}
                                        className="menu-item w-full justify-start"
                                    >
                                        Export Data
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="md"
                                        onClick={() => {
                                            resetProgress();
                                            setIsMenuOpen(false);
                                        }}
                                        className="menu-item w-full justify-start"
                                    >
                                        Reset All Progress
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>
            <main className="app-content">
                {!selectedShip ? (
                    <ShipList
                        ships={ships}
                        onShipSelect={handleShipSelect}
                    />
                ) : (
                    <ShipDetails
                        ship={selectedShip}
                        onBack={handleBackToList}
                        showActions={true}
                    />
                )}
            </main >
            <ProcessingModal
                isOpen={popupData.isOpen}
                onClose={() => setPopupData(prev => ({ ...prev, isOpen: false }))}
                itemName={popupData.itemName}
                requiredQuantity={popupData.requiredQuantity}
                materials={popupData.materials}
                onSaveProgress={onSaveProcessingProgress}
                getSavedProgress={getSavedProgress}
            />
            <QuickViewModal
                isOpen={isQuickViewPopupOpen}
                onClose={() => setIsQuickViewPopupOpen(false)}
                ships={ships}
                onSelectShip={(shipId) => setQuickViewShipId(shipId)}
                currentQuickViewShipId={quickViewShipId}
                trackedShips={ships.map(ship => ({
                    id: ship.id,
                    requirements: ship.requirements.map(req => ({
                        item: req.item,
                        collected: req.collected || 0
                    }))
                }))}
            />
        </div >
    );
}

export default App;
