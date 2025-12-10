/**
 * Main application component for the BDO Ship Building Tracker.
 * This component manages the application state, data persistence, and renders the UI.
 * It handles ship tracking, progress management, and user interactions.
 * 
 * @component
 * @returns {JSX.Element} The rendered application
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import ShipList from './components/organisms/ShipList';
import ProcessingModal from './components/organisms/ProcessingModal/ProcessingModal';
import QuickViewModal from './components/organisms/QuickViewModal/QuickViewModal';
import Button from './components/atoms/Button/Button';
import Icon from './components/atoms/Icon/Icon';
import type { Ship, TrackedData, SavedData } from '@/types/ships';
import shipsData from './data/ships.json';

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
const APP_VERSION = '0.13.6';

/**
 * Base URL for BDO Codex item lookups
 * @constant {string}
 */
const BDOCODEX_URL_PREFIX = "https://bdocodex.com/us/item/";

function App() {
    // Application state
    /**
     * State for the list of all ships with their current progress
     * @type {[Ship[], React.Dispatch<React.SetStateAction<Ship[]>>]}
     */
    const [ships, setShips] = useState<Ship[]>([]);

    /**
     * Currently selected ship in the UI
     * @type {[Ship | null, React.Dispatch<React.SetStateAction<Ship | null>>]}
     */
    const [selectedShip, setSelectedShip] = useState<Ship | null>(null);

    /**
     * Loading state for initial data fetch
     * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
     */
    const [loading, setLoading] = useState(true);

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
     * ID of the ship currently being viewed in quick view
     * @type {[number | null, React.Dispatch<React.SetStateAction<number | null>>]}
     */
    const [quickViewShipId, setQuickViewShipId] = useState<number | null>(null);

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
     * Persists the current ship tracking data to the browser's local storage.
     * This includes ship completion status and material collection progress.
     * 
     * @param {Ship[]} shipsData - Array of ship objects with their current state
     * @returns {void}
     * 
     * @example
     * // Save current ships data
     * saveToLocalStorage(updatedShips);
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
     * Retrieves and parses ship tracking data from the browser's local storage.
     * Merges the persisted data with the base ship data from ships.json.
     * 
     * @returns {Ship[] | null} - The merged ship data with saved progress, or null if no data exists
     * 
     * @example
     * // Load and apply saved data
     * const savedData = loadFromLocalStorage();
     * if (savedData) setShips(savedData);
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
            } else if (validateShipData(parsed)) {
                return parsed.ships;
            }

            console.warn('Invalid data format in local storage');
            return null;
        } catch (error) {
            console.error('Error loading from local storage:', error);
            return null;
        }
    }, []);

    /**
     * Validates if the provided data matches the expected SavedData structure.
     * @param {any} data - The data to validate
     * @returns {boolean} True if the data is valid, false otherwise
     */
    const validateShipData = (data: any): data is SavedData => {
        return (
            data &&
            data.version === DATA_SCHEMA_VERSION &&
            Array.isArray(data.ships) &&
            data.ships.every((ship: any) =>
                typeof ship === 'object' &&
                'id' in ship &&
                'ship_name' in ship &&
                Array.isArray(ship.requirements)
            )
        );
    };

    /**
     * Initializes the ships data with default values.
     * @returns {Ship[]} The initialized ship data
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

    /**
     * Load data from local storage or initialize with default data on component mount.
     */
    useEffect(() => {
        const savedShips = loadFromLocalStorage();
        setShips(savedShips || initializeShips());
        setLoading(false);
    }, [loadFromLocalStorage, initializeShips]);

    /**
     * Save ship data to local storage whenever it changes.
     */
    useEffect(() => {
        if (ships.length > 0) {
            saveToLocalStorage(ships);
        }
    }, [ships, saveToLocalStorage]);

    /**
     * Handles ship selection from the ship list.
     * @param {Ship} ship - The selected ship
     */
    const handleShipSelect = useCallback((ship: Ship) => {
        setSelectedShip(ship);
    }, []);

    /**
     * Handles navigation back to the ship list view.
     */
    const handleBackToList = useCallback(() => {
        setSelectedShip(null);
    }, []);

    /**
     * Updates the collected quantity for a specific material requirement of a ship.
     * @param {Ship} ship - The ship to update
     * @param {number} materialIndex - Index of the material in the requirements array
     * @param {number} collected - The new collected quantity
     * @returns {Ship} The updated ship object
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
     * Handles progress updates for ship materials.
     * @param {number} shipId - ID of the ship to update
     * @param {number} materialIndex - Index of the material to update
     * @param {number} collected - New collected quantity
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
    }, [selectedShip, updateShipRequirements]);

    /**
     * Handles incrementing the collected quantity of a material.
     * @param {number} shipId - ID of the ship
     * @param {number} materialIndex - Index of the material to increment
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
     * Handles incrementing the collected quantity of a specific item by name.
     * @param {number} shipId - ID of the ship
     * @param {string} itemName - Name of the item to increment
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
     * Handles decrementing the collected quantity of a specific item by name.
     * @param {number} shipId - ID of the ship
     * @param {string} itemName - Name of the item to decrement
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
     * Handles decrementing the collected quantity of a material.
     * @param {number} shipId - ID of the ship
     * @param {number} materialIndex - Index of the material to decrement
     */
    const handleDecrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const current = selectedShip.requirements[materialIndex].collected || 0;
            handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
        }
    }, [selectedShip, handleUpdateProgress]);

    /**
     * Prevents the mouse wheel from changing input values.
     * @param {React.WheelEvent<HTMLInputElement>} e - The wheel event
     */
    const preventWheel = (e: React.WheelEvent<HTMLInputElement>) => {
        const target = e.target as HTMLInputElement;
        target.blur();
        setTimeout(() => target.focus(), 0);
    };

    /**
     * Handles manual input of collected quantity.
     * @param {number} shipId - ID of the ship
     * @param {number} materialIndex - Index of the material
     * @param {string} value - The new value as a string
     */
    const handleManualInput = useCallback((shipId: number, materialIndex: number, value: string) => {
        const numValue = parseInt(value, 10);
        handleUpdateProgress(shipId, materialIndex, numValue);
    }, [handleUpdateProgress]);

    /**
     * Saves the processing progress for an item.
     * @param {string} itemName - Name of the item being processed
     * @param {any} materials - The materials and their quantities
     */
    const onSaveProcessingProgress = useCallback((itemName: string, materials: any) => {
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
    const exportData = () => {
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
    };

    /**
     * Handles importing ship data from a JSON file.
     * @param {React.ChangeEvent<HTMLInputElement>} event - The file input change event
     */
    const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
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
    };

    /**
     * Resets all progress to default values.
     */
    const resetProgress = useCallback(() => {
        if (window.confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
            const defaultShips = initializeShips();
            setShips(defaultShips);
            saveToLocalStorage(defaultShips);
            if (selectedShip) {
                const resetShip = defaultShips.find(ship => ship.id === selectedShip.id);
                if (resetShip) setSelectedShip(resetShip);
            }
        }
    }, [initializeShips, selectedShip, saveToLocalStorage]);

    /**
     * Checks if an item has processing or crafting requirements.
     * @param {any} item - The item to check
     * @returns {boolean} True if processing/crafting is required
     */
    const hasProcessingMethod = (item: any): boolean => {
        return item.processing?.required === true || item.crafting?.required === true;
    };

    /**
     * Handles clicks on the processing button for an item.
     * @param {string} itemName - Name of the item
     * @param {any} item - The item data
     * @param {number} requiredQuantity - Total quantity needed
     * @param {string} requirementItem - The original requirement item name
     */
    const handleProcessingClick = (itemName: string, item: any, requiredQuantity: number, requirementItem: string) => {
        const processingData = item.processing || item.crafting;
        if (!processingData?.methods?.length) return;

        // Get the first method (we'll handle multiple methods later if needed)
        const method = processingData.methods[0];
        const isCrafting = !!item.crafting;

        // Map the items to the expected format
        const materials = method.items.map((material: { name: string; quantity: number; notes?: string }) => ({
            name: material.name,
            quantity: material.quantity,
            totalNeeded: material.quantity * requiredQuantity,
            processingType: isCrafting ? undefined : method.type,
            notes: material.notes
        }));

        setPopupData({
            isOpen: true,
            itemName,
            requiredQuantity,
            materials,
            requirementItem
        });
    };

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
                    <div className="ship-details">
                        <div className="ship-details-header">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleBackToList}
                                className="back-button flex items-center gap-2"
                            >
                                <Icon name="arrow-left" />
                                Back to Ships
                            </Button>
                            {selectedShip.isCompleted && (
                                <span className="completion-badge">Completed!</span>
                            )}
                        </div>
                        <h2>{selectedShip.ship_name}</h2>
                        <div className="requirements-list">
                            {selectedShip.requirements.map((req, index) => (
                                <div key={index} className="requirement-item">
                                    <div className="requirement-header">
                                        <span className="item-name">{req.item}</span>
                                        <div className="quantity-controls">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="quantity-btn"
                                                onClick={() => handleDecrement(selectedShip.id, index)}
                                                aria-label="Decrease quantity"
                                            >
                                                -
                                            </Button>
                                            <input
                                                type="number"
                                                min="0"
                                                max={req.quantity}
                                                value={req.collected || 0}
                                                onChange={(e) => handleManualInput(selectedShip.id, index, e.target.value)}
                                                onWheel={preventWheel}
                                                className="quantity-input"
                                                aria-label={`${req.item} quantity`}
                                            />
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="quantity-btn"
                                                onClick={() => handleIncrement(selectedShip.id, index)}
                                                aria-label="Increase quantity"
                                            >
                                                +
                                            </Button>
                                            <span className="required-quantity">/ {req.quantity}</span>
                                        </div>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${(Math.min(100, ((req.collected || 0) / req.quantity) * 100)).toFixed(3)}%`,
                                                backgroundColor: (req.collected || 0) >= req.quantity ? '#2ecc71' : '#3498db'
                                            }}
                                        />
                                        <div className="progress-text">
                                            {req.collected || 0} / {req.quantity}
                                        </div>
                                    </div>
                                    {req.methods && (
                                        <div className="requirement-methods">
                                            <h4>How to obtain:</h4>
                                            <ul className="method-list">
                                                {req.methods.map((method, i) => (
                                                    <li key={i} className="method-item">{method}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {req.bdo_item_id && (
                                        <a
                                            href={BDOCODEX_URL_PREFIX + req.bdo_item_id}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bdocodex-link"
                                        >
                                            View on BDO Codex
                                        </a>
                                    )}
                                    <div className="item-name-container">
                                        {hasProcessingMethod(req) && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="processing-btn"
                                                aria-label="Show Processing Requirements"
                                                onClick={() => handleProcessingClick(req.item, req, req.quantity, req.item)}
                                            ><Icon name="hammer" /></Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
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
                onIncrement={handleItemIncrement}
                onDecrement={handleItemDecrement}
                currentQuickViewShipId={quickViewShipId}
                trackedShips={ships.map(ship => ({
                    id: ship.id,
                    requirements: ship.requirements.map(req => ({
                        item: req.item,
                        collected: req.collected || 0
                    }))
                }))}
            />
        </div>
    );
}

export default App;
