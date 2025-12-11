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
// Remove unused validateShipData import
import { StorageService } from './services/storageService';

/**
 * Current application version for reference
 * @constant {string}
 */
const APP_VERSION = '0.13.9';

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
        handleUpdateProgress,
        initializeShips,
        getSavedProgress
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
     * Handles file import for ship data
     * @param {React.ChangeEvent<HTMLInputElement>} event - The file input change event
     */
    const handleFileImport = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const importedShips = await StorageService.handleFileImport(event);
        if (importedShips) {
            setShips(importedShips);

            // Update the selected ship if needed
            if (selectedShip) {
                const updatedShip = importedShips.find(s => s.id === selectedShip.id);
                if (updatedShip) setSelectedShip(updatedShip);
            }
        }
        // Clear the input to allow re-importing the same file
        event.target.value = '';
    }, [selectedShip, setShips, setSelectedShip]);

    // Initialize ship management hook with correct types
    const { resetProgress } = useShipManagement(
        initializeShips, // This comes from the context
        setShips,
        (ship: Ship | null) => setSelectedShip(ship)
    );

    // Memoize callbacks with useCallback
    const handleExport = useCallback(() => {
        try {
            StorageService.exportData();
        } catch (error) {
            console.error('Error exporting data:', error);
            alert('Error exporting data. Please check the file and try again.');
        }
    }, []);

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
                                            handleFileImport(e);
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
                                            handleExport();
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
                onSaveProgress={(itemName: string, materials: any) => {
                    // Find the ship and requirement index that matches the item being processed
                    const ship = ships.find(s =>
                        s.requirements.some((req: any) => req.item === popupData.requirementItem)
                    );
                    if (ship) {
                        const requirementIndex = ship.requirements.findIndex(
                            (req: any) => req.item === popupData.requirementItem
                        );
                        if (requirementIndex !== -1) {
                            handleUpdateProgress(ship.id, requirementIndex, materials);
                        }
                    }
                }}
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
