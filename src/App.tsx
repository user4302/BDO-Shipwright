import { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import ShipList from './components/ShipList/ShipList';
import ProcessingPopup from './components/ProcessingPopup/ProcessingPopup';
import BarteringPopup from './components/BarteringPopup/BarteringPopup';
import QuickViewPopup from './components/QuickViewPopup/QuickViewPopup';
import type { Ship, TrackedData, SavedData } from '@/types/ships';
import shipsData from './data/ships.json';

const STORAGE_KEY = 'bdo_ship_tracker_data';
const DATA_SCHEMA_VERSION = '1.0';
const APP_VERSION = '0.12.11';
const BDOCODEX_URL_PREFIX = "https://bdocodex.com/us/item/"

function App() {
    const [ships, setShips] = useState<Ship[]>([]);
    const [selectedShip, setSelectedShip] = useState<Ship | null>(null);
    const [loading, setLoading] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isGoalPopupOpen, setIsGoalPopupOpen] = useState(false);
    const [goalShipId, setGoalShipId] = useState<number | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const scrollPositionRef = useRef<number>(0);

    const [popupData, setPopupData] = useState<{
        isOpen: boolean;
        itemName: string;
        requiredQuantity: number;
        materials: any[];
        requirementItem: string;
    }>({
        isOpen: false,
        itemName: '',
        requiredQuantity: 0,
        materials: [],
        requirementItem: ''
    });

    const [barteringPopupData, setBarteringPopupData] = useState<{
        isOpen: boolean;
        itemName: string;
        requiredQuantity: number;
        materials: any[];
        requirementItem: string;
        bartersNeeded?: number;
    }>({
        isOpen: false,
        itemName: '',
        requiredQuantity: 0,
        materials: [],
        requirementItem: '',
        bartersNeeded: 0
    });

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
                        processingProgress: req.processingProgress,
                        barteringProgress: req.barteringProgress
                    }))
                })),
                goalShipId: goalShipId || undefined
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(trackedData));
        } catch (error) {
            console.error('Error saving to local storage:', error);
        }
    }, [goalShipId]);

    const loadFromLocalStorage = useCallback((): Ship[] | null => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return null;

            const parsed = JSON.parse(data);

            if (parsed.version === DATA_SCHEMA_VERSION && parsed.ships) {
                const trackedData = parsed as TrackedData;
                if (trackedData.goalShipId !== undefined) {
                    setGoalShipId(trackedData.goalShipId);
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
                                processingProgress: trackedReq?.processingProgress,
                                barteringProgress: trackedReq?.barteringProgress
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

    // Prevent body scrolling when any modal is open
    useEffect(() => {
        const isAnyModalOpen = popupData.isOpen || barteringPopupData.isOpen || isGoalPopupOpen;

        console.log('🔍 Modal state changed:', {
            isAnyModalOpen,
            popupDataIsOpen: popupData.isOpen,
            barteringDataIsOpen: barteringPopupData.isOpen,
            goalPopupIsOpen: isGoalPopupOpen
        });

        if (isAnyModalOpen) {
            // Save current scroll position using documentElement
            const scrollY = document.documentElement.scrollTop || document.body.scrollTop;
            console.log('📍 Saving scroll position:', scrollY);

            // Store scroll position in ref for restoration
            scrollPositionRef.current = scrollY;

            // Add modal-open class and set top position to maintain scroll position
            document.body.classList.add('modal-open');
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.left = '0';
            document.body.style.right = '0';

            console.log('🔒 Applied modal styles:', {
                position: document.body.style.position,
                top: document.body.style.top,
                left: document.body.style.left,
                right: document.body.style.right,
                classList: document.body.classList.toString(),
                storedScrollPosition: scrollPositionRef.current
            });
        } else {
            // Remove modal-open class
            console.log('🔓 Closing modal, restoring scroll');
            document.body.classList.remove('modal-open');

            // Restore scroll position from ref
            const scrollY = scrollPositionRef.current;
            console.log('📍 Restoring scroll position:', scrollY);

            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';

            console.log('🔓 Removed modal styles:', {
                position: document.body.style.position,
                top: document.body.style.top,
                left: document.body.style.left,
                right: document.body.style.right,
                classList: document.body.classList.toString(),
                restoringTo: scrollY
            });

            // Use requestAnimationFrame to ensure DOM updates before scrolling
            requestAnimationFrame(() => {
                console.log('⚡ About to scroll to:', scrollY);
                window.scrollTo(0, scrollY);
                setTimeout(() => {
                    console.log('✅ Final scroll position after restoration:', window.scrollY);
                }, 100);
            });
        }

        // Cleanup on unmount
        return () => {
            console.log('🧹 Cleanup: removing modal styles');
            document.body.classList.remove('modal-open');
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            const scrollY = scrollPositionRef.current;
            requestAnimationFrame(() => {
                window.scrollTo(0, scrollY);
            });
        };
    }, [popupData.isOpen, barteringPopupData.isOpen, isGoalPopupOpen]);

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

    const preventWheel = (e: React.WheelEvent<HTMLInputElement>) => {
        const target = e.target as HTMLInputElement;
        target.blur();
        setTimeout(() => target.focus(), 0);
    };

    const handleManualInput = useCallback((shipId: number, materialIndex: number, value: string) => {
        const numValue = parseInt(value, 10);
        handleUpdateProgress(shipId, materialIndex, numValue);
    }, [handleUpdateProgress]);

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

    const onSaveBarteringProgress = useCallback((itemName: string, materials: any) => {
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
                            const existingProgress = req.barteringProgress || [];
                            const progressIndex = existingProgress.findIndex((p: any) => p.itemName === itemName);

                            const newProgress = [...existingProgress];
                            if (progressIndex !== -1) {
                                newProgress[progressIndex] = { itemName, materials };
                            } else {
                                newProgress.push({ itemName, materials });
                            }

                            return {
                                ...req,
                                barteringProgress: newProgress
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

    const getSavedBarteringProgress = useCallback((itemName: string, materialName: string): number => {
        const ship = ships.find(ship =>
            ship.requirements.some((req: any) => req.item === barteringPopupData.requirementItem)
        );

        if (ship) {
            const requirement = ship.requirements.find((req: any) => req.item === barteringPopupData.requirementItem);
            if (requirement?.barteringProgress) {
                const progress = requirement.barteringProgress.find((p: any) => p.itemName === itemName);
                if (progress) {
                    const material = progress.materials.find((m: any) => m.name === materialName);
                    return material?.collected || 0;
                }
            }
        }
        return 0;
    }, [ships, barteringPopupData.requirementItem]);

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
    };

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

    // Function to check if processing/crafting is required for an item
    const hasProcessingMethod = (item: any): boolean => {
        return item.processing?.required === true || item.crafting?.required === true;
    };

    // Function to check if bartering is required for an item
    const hasBarteringMethod = (item: any): boolean => {
        return item.bartering?.required === true;
    };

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

    const handleBarteringClick = (itemName: string, item: any, requiredQuantity: number, requirementItem: string) => {
        const barteringData = item.bartering;
        if (!barteringData?.methods?.length) return;

        // Get the first method (we'll handle multiple methods later if needed)
        const method = barteringData.methods[0];

        // Calculate bartering requirements
        // Each barter yields 100 main items
        // Need 2 items total for one barter (any combination)
        const bartersNeeded = Math.ceil(requiredQuantity / 100);

        const materials = method.items.map((material: { name: string; quantity: number }) => {
            // Don't multiply - each item can contribute up to its quantity
            // But we only need 2 total items per barter
            return {
                name: material.name,
                quantity: material.quantity,
                totalNeeded: material.quantity // No multiplication
            };
        });

        setBarteringPopupData({
            isOpen: true,
            itemName,
            requiredQuantity,
            materials,
            requirementItem,
            bartersNeeded: bartersNeeded
        });
    };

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
                        <button
                            className="icon-button"
                            onClick={() => setIsGoalPopupOpen(true)}
                            title="Set Goal Ship"
                        >
                            <i className="bi bi-star"></i>
                        </button>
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
                                        {hasProcessingMethod(req) && (
                                            <button
                                                type="button"
                                                className="processing-btn"
                                                title="Show Processing Requirements"
                                                onClick={() => handleProcessingClick(req.item, req, req.quantity, req.item)}
                                            >
                                                <i className="bi bi-hammer"></i>
                                            </button>
                                        )}
                                        {hasBarteringMethod(req) && (
                                            <button
                                                type="button"
                                                className="bartering-btn"
                                                title="Show Bartering Requirements"
                                                onClick={() => handleBarteringClick(req.item, req, req.quantity, req.item)}
                                            >
                                                <i className="bi bi-arrow-left-right"></i>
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
                onSaveProgress={onSaveProcessingProgress}
                getSavedProgress={getSavedProgress}
            />
            <BarteringPopup
                isOpen={barteringPopupData.isOpen}
                onClose={() => setBarteringPopupData(prev => ({ ...prev, isOpen: false }))}
                itemName={barteringPopupData.itemName}
                requiredQuantity={barteringPopupData.requiredQuantity}
                materials={barteringPopupData.materials}
                onSaveProgress={onSaveBarteringProgress}
                getSavedProgress={getSavedBarteringProgress}
                bartersNeeded={barteringPopupData.bartersNeeded}
            />
            <QuickViewPopup
                isOpen={isGoalPopupOpen}
                onClose={() => setIsGoalPopupOpen(false)}
                ships={ships}
                onSelectShip={(shipId) => setGoalShipId(shipId)}
                onIncrement={handleItemIncrement}
                onDecrement={handleItemDecrement}
                currentGoalShipId={goalShipId}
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
