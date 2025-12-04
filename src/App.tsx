import { useState, useEffect } from 'react';
import './App.css';
import ShipList from './components/ShipList/ShipList';
import type { Ship } from '@/types/ships';
import shipsData from './data/data.json';

function App() {
  const [ships, setShips] = useState<Ship[]>([]);
  const [selectedShip, setSelectedShip] = useState<Ship | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      // Add default values for our tracking
      const shipsWithTracking = (shipsData as Ship[]).map(ship => ({
        ...ship,
        isCompleted: false,
        requirements: ship.requirements.map(req => ({
          ...req,
          collected: 0
        }))
      }));
      setShips(shipsWithTracking);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const handleShipSelect = (ship: Ship) => {
    setSelectedShip(ship);
  };

  const handleBackToList = () => {
    setSelectedShip(null);
  };

  const updateShipRequirements = (ship: Ship, materialIndex: number, collected: number) => {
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
  };

  const handleUpdateProgress = (shipId: number, materialIndex: number, collected: number) => {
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
  };

  const handleIncrement = (shipId: number, materialIndex: number) => {
    if (selectedShip && selectedShip.id === shipId) {
      const requirement = selectedShip.requirements[materialIndex];
      const current = requirement.collected || 0;
      // Don't increment beyond the required quantity
      if (current < requirement.quantity) {
        handleUpdateProgress(shipId, materialIndex, current + 1);
      }
    }
  };

  const handleDecrement = (shipId: number, materialIndex: number) => {
    if (selectedShip && selectedShip.id === shipId) {
      const current = selectedShip.requirements[materialIndex].collected || 0;
      handleUpdateProgress(shipId, materialIndex, Math.max(0, current - 1));
    }
  };

  const handleManualInput = (shipId: number, materialIndex: number, value: string) => {
    const numValue = parseInt(value, 10);
    handleUpdateProgress(shipId, materialIndex, isNaN(numValue) ? 0 : numValue);
  };

  if (loading) {
    return <div className="loading">Loading ships data...</div>;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>BDO Ship Building Tracker</h1>
      </header>
      <main className="app-content">
        {!selectedShip ? (
          <ShipList
            ships={ships}
            onShipSelect={handleShipSelect}
          />
        ) : (
          <div className="ship-details">
            <button onClick={handleBackToList} className="back-button">
              &larr; Back to Ships
            </button>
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
