import React from 'react';
import { Ship, ShipListProps } from '@/types/ships';
import styles from './ShipList.module.css';

const ShipList: React.FC<ShipListProps> = ({ ships, onShipSelect }) => {
    return (
        <div className={styles.shipList}>
            <h2 className={styles.title}>Available Ships</h2>
            <div className={styles.list}>
                {ships.map((ship) => (
                    <div
                        key={ship.id}
                        className={`${styles.shipCard} ${ship.isCompleted ? styles.completed : ''}`}
                        onClick={() => onShipSelect(ship)}
                    >
                        <h3 className={styles.shipName}>{ship.ship_name}</h3>
                        <div className={styles.progress}>
                            <div
                                className={styles.progressBar}
                                style={{
                                    width: ship.isCompleted ? '100%' : '0%'
                                }}
                            />
                            <span className={styles.progressText}>
                                {ship.isCompleted ? 'Completed' : 'Not Started'}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ShipList;
