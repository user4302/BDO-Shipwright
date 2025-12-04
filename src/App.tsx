import { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import ShipList from './components/ShipList/ShipList';
import ProcessingPopup from './components/ProcessingPopup/ProcessingPopup';
import type { Ship, TrackedData, SavedData } from '@/types/ships';
import shipsData from './data/ships.json';

const STORAGE_KEY = 'bdo_ship_tracker_data';
const DATA_SCHEMA_VERSION = '1.0';
const APP_VERSION = '0.9.6';
const BDOCODEX_URL_PREFIX = "https://bdocodex.com/us/item/"

function App() {
    const [ships, setShips] = useState<Ship[]>([]);
    const [selectedShip, setSelectedShip] = useState<Ship | null>(null);
    const [loading, setLoading] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const [popupData, setPopupData] = useState<{
        isOpen: boolean;
        itemName: string;
        requiredQuantity: number;
        materials: Array<{
            name: string;
            quantity: number;
            totalNeeded: number;
            processingType: string;
        }>;
        requirementItem: string;
    }>({
        isOpen: false,
        itemName: '',
        requiredQuantity: 0,
        materials: [],
        requirementItem: ''
    });

    const saveToLocalStorage = useCallback((shipsData: Ship[]) => {
        try {
            // Only save the tracked data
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
                }))
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(trackedData));
        } catch (error) {
            console.error('Error saving to local storage:', error);
        }
    }, []);

    const loadFromLocalStorage = useCallback((): Ship[] | null => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return null;

            const parsed = JSON.parse(data);

            // Handle both old and new data formats
            if (parsed.version === DATA_SCHEMA_VERSION && parsed.ships) {
                // New format with tracked data only
                const trackedData = parsed as TrackedData;

                // Merge with static data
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
                // Old format with full ship data
                return parsed.ships;
            }

            console.warn('Invalid data format in local storage');
            return null;
        } catch (error) {
            console.error('Error loading from local storage:', error);
            return null;
        }
    }, []);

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

    // Load data on initial render
    useEffect(() => {
        const savedShips = loadFromLocalStorage();
        setShips(savedShips || initializeShips());
        setLoading(false);
    }, [loadFromLocalStorage, initializeShips]);

    // Save to local storage when ships change
    useEffect(() => {
        if (ships.length > 0) {
            saveToLocalStorage(ships);
        }
    }, [ships, saveToLocalStorage]);

    const handleShipSelect = useCallback((ship: Ship) => {
        setSelectedShip(ship);
    }, []);

    const handleBackToList = useCallback(() => {
        setSelectedShip(null);
    }, []);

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

    const handleIncrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const requirement = selectedShip.requirements[materialIndex];
            const current = requirement.collected || 0;
            if (current < requirement.quantity) {
                handleUpdateProgress(shipId, materialIndex, current + 1);
            }
        }
    }, [selectedShip, handleUpdateProgress]);

    const handleDecrement = useCallback((shipId: number, materialIndex: number) => {
        if (selectedShip?.id === shipId) {
            const current = selectedShip.requirements[materialIndex].collected || 0;
            handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
        }
    }, [selectedShip, handleUpdateProgress]);

    const preventWheel = (e: React.WheelEvent<HTMLInputElement>) => {
        const target = e.target as HTMLInputElement;
        target.blur();
        setTimeout(() => target.focus(), 0);
    };

    const handleManualInput = useCallback((shipId: number, materialIndex: number, value: string) => {
        const numValue = parseInt(value, 10);
        handleUpdateProgress(shipId, materialIndex, isNaN(numValue) ? 0 : numValue);
    }, [handleUpdateProgress]);

    const exportData = useCallback(() => {
        // Get the raw data from localStorage
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) {
            alert('No data to export');
            return;
        }

        // Create a Blob with the raw data
        const dataBlob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        // Create and trigger download
        const link = document.createElement('a');
        link.href = url;
        link.download = `bdo-ship-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, []);

    const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const fileContent = e.target?.result as string;
                if (!fileContent) throw new Error('Empty file');

                // Parse the file to validate it's valid JSON
                const parsedData = JSON.parse(fileContent);
                if (!parsedData || !parsedData.version || !Array.isArray(parsedData.ships)) {
                    throw new Error('Invalid data format');
                }

                if (window.confirm('Are you sure you want to import this data? This will overwrite your current progress.')) {
                    // Save the raw data to localStorage
                    localStorage.setItem(STORAGE_KEY, fileContent);

                    // Reload the data from localStorage to update the UI
                    const updatedShips = loadFromLocalStorage();
                    if (updatedShips) {
                        setShips(updatedShips);
                        alert('Data imported successfully!');
                    } else {
                        throw new Error('Failed to load imported data');
                    }
                }
            } catch (error) {
                console.error('Error importing data:', error);
                alert('Error importing data. Please check the file format.');
            }
        };
        reader.onerror = () => {
            alert('Error reading file');
        };
        reader.readAsText(file);
        event.target.value = '';
    };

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

    if (loading) {
        return (
            <div className="loading">
                <div className="loading-spinner"></div>
                <p>Loading ships data...</p>
            </div>
        );
    }

    // Function to check if any method contains "Processing (L)" and "x" followed by a number
    const hasProcessingMethod = (methods: string[] | undefined): boolean => {
        if (!methods) return false;
        return methods.some(method =>
            method.includes('Processing (L)') &&
            /x\d+/.test(method.toLowerCase())
        );
    };

    const handleProcessingClick = (itemName: string, methods: string[] | undefined, requiredQuantity: number, requirementItem: string) => {
        if (!methods) return;

        // Find the processing method that contains "Processing (L)"
        const processingMethod = methods.find(method =>
            method.includes('Processing (L)') && /x\d+/.test(method.toLowerCase())
        );

        if (!processingMethod) return;

        // Extract the processing type (e.g., "Heating") from the method string
        const processingTypeMatch = processingMethod.match(/Processing \(L\) \- (\w+):/);
        const processingType = processingTypeMatch ? processingTypeMatch[1] : 'Processing';

        // Extract materials from the processing method
        // Example: "Processing (L) - Heating: Sea Monster's Ooze x1 + Zinc Ingot x100"
        const materials = processingMethod
            .split('+')
            .map(part => {
                // Remove the processing type prefix from the first part
                let name = part.trim();
                if (processingTypeMatch) {
                    name = name.replace(`Processing (L) - ${processingType}:`, '').trim();
                }

                // Split on the last occurrence of 'x' followed by numbers
                const parts = name.split(/\s+/);
                const quantityMatch = parts[parts.length - 1].match(/x(\d+)/i);

                if (!quantityMatch) return null;

                const materialName = parts.slice(0, -1).join(' ').replace(/^[-:]\s*/, '').trim();
                const quantity = parseInt(quantityMatch[1], 10);

                return {
                    name: materialName,
                    quantity,
                    totalNeeded: quantity * requiredQuantity,
                    processingType
                };
            })
            .filter(Boolean) as Array<{ name: string; quantity: number; totalNeeded: number, processingType: string }>;
        
        setPopupData({
            isOpen: true,
            itemName,
            requiredQuantity,
            materials,
            requirementItem
        });
    };

    return (
        <div className="app">
            <header className="app-header">
                <div className="header-content">
                    <h1>BDO Ship Building Tracker v{APP_VERSION}</h1>
                    <div className="hamburger-menu" ref={menuRef}>
                        <button
                            className={`hamburger ${isMenuOpen ? 'open' : ''}`}
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            aria-label="Menu"
                        >
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>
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
                                <button
                                    onClick={() => {
                                        document.getElementById('import-file')?.click();
                                    }}
                                    className="menu-item"
                                >
                                    Import Data
                                </button>
                                <button
                                    onClick={() => {
                                        exportData();
                                        setIsMenuOpen(false);
                                    }}
                                    className="menu-item"
                                >
                                    Export Data
                                </button>
                                <button
                                    onClick={() => {
                                        resetProgress();
                                        setIsMenuOpen(false);
                                    }}
                                    className="menu-item danger"
                                >
                                    Reset All Progress
                                </button>
                            </div>
                        )}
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
                            <button onClick={handleBackToList} className="back-button">
                                &larr; Back to Ships
                            </button>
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
                                            <button
                                                className="quantity-btn"
                                                onClick={() => handleDecrement(selectedShip.id, index)}
                                                aria-label="Decrease quantity"
                                            >
                                                -
                                            </button>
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
                                            <button
                                                className="quantity-btn"
                                                onClick={() => handleIncrement(selectedShip.id, index)}
                                                aria-label="Increase quantity"
                                            >
                                                +
                                            </button>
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
                                        {hasProcessingMethod(req.methods) && (
                                            <button
                                                type="button"
                                                className="processing-btn"
                                                title="Show Processing Requirements"
                                                onClick={() => handleProcessingClick(req.item, req.methods, req.quantity, req.item)}
                                            >
                                                <i className="bi bi-hammer"></i>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
            <ProcessingPopup
                isOpen={popupData.isOpen}
                onClose={() => setPopupData(prev => ({ ...prev, isOpen: false }))}
                itemName={popupData.itemName}
                requiredQuantity={popupData.requiredQuantity}
                materials={popupData.materials}
                requirementItem={popupData.requirementItem}
                onSaveProgress={(itemName, materials) => {
                    setShips(prevShips => {
                        const updatedShips = [...prevShips];
                        const shipIndex = updatedShips.findIndex(ship =>
                            ship.requirements.some(req => req.item === popupData.requirementItem)
                        );

                        if (shipIndex !== -1) {
                            updatedShips[shipIndex] = {
                                ...updatedShips[shipIndex],
                                requirements: updatedShips[shipIndex].requirements.map(req => {
                                    if (req.item === popupData.requirementItem) {
                                        const existingProgress = req.processingProgress || [];
                                        const progressIndex = existingProgress.findIndex(p => p.itemName === itemName);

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

                        saveToLocalStorage(updatedShips);
                        return updatedShips;
                    });
                }}
                getSavedProgress={(itemName, materialName) => {
                    const ship = ships.find(ship =>
                        ship.requirements.some(req => req.item === popupData.requirementItem)
                    );

                    if (ship) {
                        const requirement = ship.requirements.find(req => req.item === popupData.requirementItem);
                        if (requirement?.processingProgress) {
                            const progress = requirement.processingProgress.find(p => p.itemName === itemName);
                            if (progress) {
                                const material = progress.materials.find(m => m.name === materialName);
                                return material?.collected || 0;
                            }
                        }
                    }
                    return 0;
                }}
            />
        </div>
    );
}

export default App;
