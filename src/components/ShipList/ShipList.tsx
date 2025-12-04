// src/components/ShipList/ShipList.tsx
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

    // Group ships by their type (assuming ship_name contains the type)
    const shipGroups = ships.reduce((groups, ship) => {
        // Extract ship type from name (e.g., "Bartali Sailboat" -> "Bartali")
        const type = ship.ship_name.split(' ')[0];
        if (!groups[type]) {
            groups[type] = [];
        }
        groups[type].push(ship);
        return groups;
    }, {} as Record<string, Ship[]>);

    return (
        <div className={styles.shipList}>
            <h2>Ship Building Progression</h2>
            <div className={styles.treeContainer}>
                {Object.entries(shipGroups).map(([type, typeShips]) => (
                    <div key={type} className={styles.shipTypeGroup}>
                        <div className={styles.shipTypeHeader}>{type} Ships</div>
                        <div className={styles.shipTypeContent}>
                            {typeShips.map((ship) => {
                                const completion = getCompletionPercentage(ship);
                                return (
                                    <div
                                        key={ship.id}
                                        className={`${styles.shipCard} ${ship.isCompleted ? styles.completed : ''}`}
                                        onClick={() => onShipSelect(ship)}
                                    >
                                        <div className={styles.shipName}>{ship.ship_name.replace(`${type} `, '')}</div>
                                        <div className={styles.progressContainer}>
                                            <div
                                                className={styles.progressBar}
                                                style={{ width: `${completion}%` }}
                                            ></div>
                                            <span className={styles.progressText}>{completion}%</span>
                                        </div>
                                        {ship.isCompleted && (
                                            <div className={styles.completedBadge}>✓</div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ShipList;