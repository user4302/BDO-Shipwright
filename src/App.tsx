import { useState, useEffect, useCallback } from 'react';
import './App.css';
import ShipList from './components/ShipList/ShipList';
import type { Ship, SavedData } from '@/types/ships';
import shipsData from './data/data.json';

const STORAGE_KEY = 'bdo_ship_tracker_data';
const CURRENT_VERSION = '1.0';
const APP_VERSION = '0.6.1'

function App() {
  const [ships, setShips] = useState<Ship[]>([]);
  const [selectedShip, setSelectedShip] = useState<Ship | null>(null);
  const [loading, setLoading] = useState(true);

  const saveToLocalStorage = useCallback((data: Ship[]) => {
    try {
      const dataToSave: SavedData = {
        version: CURRENT_VERSION,
        lastUpdated: new Date().toISOString(),
        ships: data
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving to local storage:', error);
    }
  }, []);

  const loadFromLocalStorage = useCallback((): Ship[] | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return null;

      const parsed = JSON.parse(data);
      if (validateShipData(parsed)) {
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
      data.version === CURRENT_VERSION &&
      Array.isArray(data.ships) &&
      data.ships.every((ship: any) =>
        typeof ship === 'object' &&
        'id' in ship &&
        'ship_name' in ship &&
        Array.isArray(ship.requirements)
      )
    );
  };

  const initializeShips = useCallback(() => {
    return (shipsData as Ship[]).map(ship => ({
      ...ship,
      isCompleted: false,
      requirements: ship.requirements.map(req => ({
        ...req,
        collected: 0
      }))
    }));
  }, []);

  useEffect(() => {
    // Try to load from local storage first
    const savedData = loadFromLocalStorage();

    if (savedData) {
      setShips(savedData);
      setLoading(false);
    } else {
      // If no saved data, load default data
      const timer = setTimeout(() => {
        const shipsWithTracking = initializeShips();
        setShips(shipsWithTracking);
        setLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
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
    // Ensure collected is within valid range (0 to quantity)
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

    // Also update the selectedShip if it's the one being modified
    if (selectedShip && selectedShip.id === shipId) {
      const updatedShip = updateShipRequirements(selectedShip, materialIndex, collected);
      setSelectedShip(updatedShip);
    }
  }, [selectedShip, updateShipRequirements]);

  const handleIncrement = useCallback((shipId: number, materialIndex: number) => {
    if (selectedShip && selectedShip.id === shipId) {
      const requirement = selectedShip.requirements[materialIndex];
      const current = requirement.collected || 0;
      // Don't increment beyond the required quantity
      if (current < requirement.quantity) {
        handleUpdateProgress(shipId, materialIndex, current + 1);
      }
    }
  }, [selectedShip, handleUpdateProgress]);

  const handleDecrement = useCallback((shipId: number, materialIndex: number) => {
    if (selectedShip && selectedShip.id === shipId) {
      const current = selectedShip.requirements[materialIndex].collected || 0;
      handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
    }
  }, [selectedShip, handleUpdateProgress]);

  const handleManualInput = useCallback((shipId: number, materialIndex: number, value: string) => {
    const numValue = parseInt(value, 10);
    handleUpdateProgress(shipId, materialIndex, isNaN(numValue) ? 0 : numValue);
  }, [handleUpdateProgress]);

  const exportData = useCallback(() => {
    const data: SavedData = {
      version: CURRENT_VERSION,
      lastUpdated: new Date().toISOString(),
      ships: ships
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `bdo-ship-tracker-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [ships]);

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as SavedData;
        if (data && data.ships) {
          if (window.confirm('Are you sure you want to import this data? This will overwrite your current progress.')) {
            setShips(data.ships);
            saveToLocalStorage(data.ships);
            alert('Data imported successfully!');
          }
        } else {
          throw new Error('Invalid data format');
        }
      } catch (error) {
        console.error('Error importing data:', error);
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
    // Reset the input so the same file can be imported again if needed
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

  return (
    <div className="app">
      <header className="app-header">
        <h1>BDO Ship Building Tracker v{APP_VERSION}</h1>
        <div className="app-actions">
          <div className="import-export-buttons">
            <input
              type="file"
              id="import-file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={importData}
            />
            <button
              onClick={() => document.getElementById('import-file')?.click()}
              className="action-button"
              title="Import saved data"
            >
              Import
            </button>
            <button
              onClick={exportData}
              className="action-button"
              title="Export current progress"
            >
              Export
            </button>
            <button
              onClick={resetProgress}
              className="action-button danger"
              title="Reset all progress"
            >
              Reset
            </button>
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
                        className="quantity-input"
                        aria-label={`Quantity for ${req.item} (0 to ${req.quantity})`}
                      />
                      <button
                        className="quantity-btn"
                        onClick={() => handleIncrement(selectedShip.id, index)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                      <span className="quantity-divider">/</span>
                      <span className="required-quantity">{req.quantity}</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, ((req.collected || 0) / req.quantity) * 100)}%`
                      }}
                    />
                  </div>
                  <div className="requirement-methods">
                    <h4>How to obtain:</h4>
                    <ul>
                      {req.methods.map((method, i) => (
                        <li key={i}>{method}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
