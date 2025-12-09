import { FC, useState, useMemo } from 'react';
import './GoalShipPopup.css';
import type { Ship } from '@/types/ships';

interface GoalShipPopupProps {
    isOpen: boolean;
    onClose: () => void;
    ships: Ship[];
    onSelectShip: (shipId: number) => void;
    currentGoalShipId?: number | null;
    trackedShips?: Array<{
        id: number;
        requirements: Array<{
            item: string;
            collected: number;
        }>;
    }>;
}

const GoalShipPopup: FC<GoalShipPopupProps> = ({
    isOpen,
    onClose,
    ships,
    onSelectShip,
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
        setSelectedShipId(newShipId);
    };

    const handleConfirm = () => {
        if (selectedShipId !== null) {
            onSelectShip(selectedShipId);
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="goal-popup" onClick={e => e.stopPropagation()}>
                <div className="popup-header">
                    <h3>Set Goal Ship</h3>
                    <button className="close-button" onClick={onClose}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
                <div className="popup-content">
                    <div className="ship-selector">
                        <select
                            value={selectedShipId || ''}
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
                            <h4>Requirements for {selectedShip.ship_name}:</h4>
                            <ul className="requirements-list">
                                {selectedShip.requirements.map((req, idx) => {
                                    // Find the tracked requirement for this item
                                    const trackedShip = trackedShips.find(s => s.id === selectedShip.id);
                                    const trackedReq = trackedShip?.requirements?.find(r => r.item === req.item);
                                    const collected = trackedReq?.collected || 0;
                                    const progress = Math.min(100, (collected / req.quantity) * 100);
                                    const progressText = `${collected} / ${req.quantity} (${progress.toFixed(3)}%)`;

                                    return (
                                        <li key={idx} className="requirement-item">
                                            <div className="requirement-name">
                                                {req.item} × {req.quantity}
                                            </div>
                                            <div className="requirement-progress">
                                                <div className="progress-bar">
                                                    <div
                                                        className="progress-fill"
                                                        style={{
                                                            width: `${progress}%`,
                                                            backgroundColor: progress === 100 ? '#2ecc71' : '#3498db'
                                                        }}
                                                    />
                                                    <span className="progress-text">{progressText}</span>
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}

                    <div className="popup-actions">
                        <button
                            className="btn-cancel"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn-confirm"
                            onClick={handleConfirm}
                            disabled={!selectedShipId}
                        >
                            Set as Goal
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GoalShipPopup;
