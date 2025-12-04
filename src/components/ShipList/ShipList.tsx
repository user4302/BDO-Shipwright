import React from 'react';
import { Ship } from '@/types/ships';
import styles from './ShipList.module.css';

interface ShipListProps {
    ships: Ship[];
    onShipSelect: (ship: Ship) => void;
}

const ShipList: React.FC<ShipListProps> = ({ ships, onShipSelect }) => {
    const getCompletionPercentage = (ship: Ship) => {
        if (ship.requirements.length === 0) return 0;

        const total = ship.requirements.reduce((sum, req) => sum + req.quantity, 0);
        const collected = ship.requirements.reduce((sum, req) => sum + (req.collected || 0), 0);

        return Math.min(100, Math.round((collected / total) * 100));
    };

    return (
        <div className={styles.shipList}>
            <h2>Available Ships</h2>
            <div className={styles.shipGrid}>
                {ships.map((ship) => {
                    const completion = getCompletionPercentage(ship);

                    return (
                        <div
                            key={ship.id}
                            className={`${styles.shipCard} ${ship.isCompleted ? styles.completed : ''}`}
                            onClick={() => onShipSelect(ship)}
                        >
                            <div className={styles.shipName}>{ship.ship_name}</div>
                            <div className={styles.progressContainer}>
                                <div
                                    className={styles.progressBar}
                                    style={{ width: `${completion}%` }}
                                ></div>
                                <span className={styles.progressText}>{completion}%</span>
                            </div>
                            {ship.isCompleted && (
                                <div className={styles.completedBadge}>Completed</div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ShipList;