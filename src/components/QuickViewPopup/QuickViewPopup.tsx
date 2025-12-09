import { FC, useState, useMemo } from 'react';
import './QuickViewPopup.css';
import type { Ship } from '@/types/ships';

interface QuickViewPopupProps {
    isOpen: boolean;
    onClose: () => void;
    ships: Ship[];
    onSelectShip: (shipId: number) => void;
    onIncrement: (shipId: number, itemName: string) => void;
    onDecrement: (shipId: number, itemName: string) => void;
    currentGoalShipId?: number | null;
    trackedShips?: Array<{
        id: number;
        requirements: Array<{
            item: string;
            collected: number;
        }>;
    }>;
}

const QuickViewPopup: FC<QuickViewPopupProps> = ({
    isOpen,
    onClose,
    ships,
    onSelectShip,
    onIncrement,
    onDecrement,
    currentGoalShipId,
    trackedShips = []
}) => {
    const [selectedShipId, setSelectedShipId] = useState<number | null>(currentGoalShipId || null);
    const selectedShip = useMemo(() =>
        ships.find(ship => ship.id === selectedShipId) || null,
        [ships, selectedShipId]
    );

    const handleSelectShip = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newShipId = parseInt(e.target.value, 10);
        if (!isNaN(newShipId)) {
            setSelectedShipId(newShipId);
            onSelectShip(newShipId);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="goal-popup" onClick={e => e.stopPropagation()}>
                <div className="popup-header">
                    <h3>Quick View</h3>
                    <button className="close-button" onClick={onClose}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
                <div className="popup-content">
                    <div className="ship-selector">
                        <select
                            value={selectedShipId !== null && selectedShipId !== undefined ? selectedShipId : ''}
                            onChange={handleSelectShip}
                            className="ship-dropdown"
                        >
                            <option value="">-- Select a ship --</option>
                            {ships.map(ship => (
                                <option key={ship.id} value={ship.id}>
                                    {ship.ship_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedShip && (
                        <div className="ship-requirements-preview">
                            <h4>Requirements for {selectedShip.ship_name}</h4>
                            <div className="goal-requirements-list">
                                {selectedShip.requirements
                                    .map(req => {
                                        const trackedShip = trackedShips.find(s => s.id === selectedShip.id);
                                        const trackedReq = trackedShip?.requirements?.find(r => r.item === req.item);
                                        const collected = trackedReq?.collected || 0;
                                        const isComplete = collected >= req.quantity;
                                        const progress = Math.min(100, (collected / req.quantity) * 100);
                                        const progressText = `${collected} / ${req.quantity} (${progress.toFixed(1)}%)`;

                                        return {
                                            ...req,
                                            isComplete,
                                            progress,
                                            progressText,
                                            collected
                                        };
                                    })
                                    .sort((a, b) => {
                                        // Sort by completion status (incomplete first) then by name
                                        if (a.isComplete !== b.isComplete) {
                                            return a.isComplete ? 1 : -1;
                                        }
                                        return a.item.localeCompare(b.item);
                                    })
                                    .map((req, idx) => (
                                        <div
                                            key={idx}
                                            className={`goal-requirement-item ${req.isComplete ? 'completed' : ''}`}
                                        >
                                            <div className="goal-requirement-name">
                                                {req.item} <span className="text-muted">× {req.quantity}</span>
                                            </div>
                                            <div className="goal-requirement-progress">
                                                <div className="goal-progress-bar">
                                                    <div
                                                        className="goal-progress-fill"
                                                        style={{
                                                            width: `${req.progress}%`,
                                                            backgroundColor: req.isComplete ? '#2ecc71' : '#3498db'
                                                        }}
                                                    />
                                                </div>
                                                <div className="goal-requirement-actions">
                                                    <button
                                                        className="quantity-btn minus"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onDecrement(selectedShip.id, req.item);
                                                        }}
                                                        disabled={false}
                                                        type="button"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="goal-progress-text">{req.progressText}</span>
                                                    <button
                                                        className="quantity-btn plus"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onIncrement(selectedShip.id, req.item);
                                                        }}
                                                        disabled={false}
                                                        type="button"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
};

export default QuickViewPopup;
