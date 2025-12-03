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

  const handleUpdateProgress = (shipId: number, materialIndex: number, collected: number) => {
    setShips(prevShips =>
      prevShips.map(ship => {
        if (ship.id === shipId) {
          const updatedRequirements = [...ship.requirements];
          updatedRequirements[materialIndex] = {
            ...updatedRequirements[materialIndex],
            collected
          };

          const isCompleted = updatedRequirements.every(
            req => (req.collected || 0) >= req.quantity
          );

          return {
            ...ship,
            requirements: updatedRequirements,
            isCompleted
          };
        }
        return ship;
      })
    );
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
                    <span className="item-quantity">
                      {req.collected || 0} / {req.quantity}
                    </span>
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
