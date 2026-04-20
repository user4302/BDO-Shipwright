import { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import ShipList from './components/ShipList/ShipList';
import ProcessingPopup from './components/ProcessingPopup/ProcessingPopup';
import BarteringPopup from './components/BarteringPopup/BarteringPopup';
import QuickViewPopup from './components/QuickViewPopup/QuickViewPopup';
import type { Ship } from '@/types/ships';
import { useProcessingLogic } from './components/ProcessingPopup/ProcessingHooks';
import { useBarteringLogic } from './components/BarteringPopup/BarteringHooks';
import { useDataPersistence } from './hooks/useDataPersistence';
import { useShipProgress } from './hooks/useShipProgress';
import { useDataImportExport } from './hooks/useDataImportExport';
import { useModalScrollLock } from './hooks/useModalScrollLock';
import { preventWheel } from './utils/appUtils';
import { APP_VERSION, BDOCODEX_URL_PREFIX, STORAGE_KEY } from './config/constants';


function App() {
    const [ships, setShips] = useState<Ship[]>([]);
    const [selectedShip, setSelectedShip] = useState<Ship | null>(null);
    const [loading, setLoading] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isGoalPopupOpen, setIsGoalPopupOpen] = useState(false);
    const [goalShipId, setGoalShipId] = useState<number | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const [processingPopupData, setProcessingPopupData] = useState<{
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

    const { saveToLocalStorage, loadFromLocalStorage, validateShipData, initializeShips } = useDataPersistence();

    // Load data on initial render
    useEffect(() => {
        const result = loadFromLocalStorage();
        if (result) {
            setShips(result);
            // Check if there's a goal ship ID in the loaded data
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                const parsed = JSON.parse(data);
                if (parsed.goalShipId !== undefined) {
                    setGoalShipId(parsed.goalShipId);
                }
            }
        } else {
            setShips(initializeShips());
        }
        setLoading(false);
    }, [loadFromLocalStorage, initializeShips]);

    // Save to local storage when ships change
    useEffect(() => {
        if (ships.length > 0) {
            saveToLocalStorage(ships, goalShipId);
        }
    }, [ships, saveToLocalStorage, goalShipId]);

    // Prevent body scrolling when any modal is open
    useModalScrollLock(processingPopupData.isOpen, barteringPopupData.isOpen, isGoalPopupOpen);

    const handleShipSelect = useCallback((ship: Ship) => {
        setSelectedShip(ship);
    }, []);

    const handleBackToList = useCallback(() => {
        setSelectedShip(null);
    }, []);

    const {
        handleIncrement,
        handleDecrement,
        handleManualInput,
        handleItemIncrement,
        handleItemDecrement
    } = useShipProgress(ships, setShips, selectedShip, setSelectedShip);

    const { hasProcessingMethod, handleProcessingClick, onSaveProcessingProgress, getSavedProgress } = useProcessingLogic(ships, setShips);

    const { hasBarteringMethod, handleBarteringClick, onSaveBarteringProgress, getSavedBarteringProgress } = useBarteringLogic(ships, setShips);

    const { exportData, importData } = useDataImportExport(setShips, selectedShip, setSelectedShip, validateShipData);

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

    const handleProcessingClickWrapper = (itemName: string, item: any, requiredQuantity: number, requirementItem: string) => {
        const result = handleProcessingClick(itemName, item, requiredQuantity, requirementItem);
        if (result) {
            setProcessingPopupData({
                isOpen: true,
                itemName: result.itemName,
                requiredQuantity: result.requiredQuantity,
                materials: result.materials,
                requirementItem: result.requirementItem
            });
        }
    };

    const handleBarteringClickWrapper = (itemName: string, item: any, requiredQuantity: number, requirementItem: string) => {
        const result = handleBarteringClick(itemName, item, requiredQuantity, requirementItem);
        if (result) {
            setBarteringPopupData({
                isOpen: true,
                itemName: result.itemName,
                requiredQuantity: result.requiredQuantity,
                materials: result.materials,
                requirementItem: result.requirementItem,
                bartersNeeded: result.bartersNeeded
            });
        }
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
                                            exportData(ships);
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
                                                onClick={() => handleProcessingClickWrapper(req.item, req, req.quantity, req.item)}
                                            >
                                                <i className="bi bi-hammer"></i>
                                            </button>
                                        )}
                                        {hasBarteringMethod(req) && (
                                            <button
                                                type="button"
                                                className="bartering-btn"
                                                title="Show Bartering Requirements"
                                                onClick={() => handleBarteringClickWrapper(req.item, req, req.quantity, req.item)}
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
                isOpen={processingPopupData.isOpen}
                onClose={() => setProcessingPopupData(prev => ({ ...prev, isOpen: false }))}
                itemName={processingPopupData.itemName}
                requiredQuantity={processingPopupData.requiredQuantity}
                materials={processingPopupData.materials}
                onSaveProgress={onSaveProcessingProgress}
                getSavedProgress={(itemName, materialName) => getSavedProgress(itemName, materialName, processingPopupData.requirementItem)}
            />
            <BarteringPopup
                isOpen={barteringPopupData.isOpen}
                onClose={() => setBarteringPopupData(prev => ({ ...prev, isOpen: false }))}
                itemName={barteringPopupData.itemName}
                requiredQuantity={barteringPopupData.requiredQuantity}
                materials={barteringPopupData.materials}
                onSaveProgress={onSaveBarteringProgress}
                getSavedProgress={(itemName, materialName) => getSavedBarteringProgress(itemName, materialName, barteringPopupData.requirementItem)}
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
