// src/components/ShipList/ShipList.tsx
import React from 'react';
import { Ship } from '@/types/ships';
import styles from './ShipList.module.css';

interface ShipListProps {
    ships: Ship[];
    onShipSelect: (ship: Ship) => void;
}

interface ShipNode extends Ship {
    children: ShipNode[];
}

interface ShipNodeProps {
    ship: ShipNode;
    level: number;
    onSelect: (ship: Ship) => void;
    onToggleComplete: (shipId: string) => void;
}

const ShipNode: React.FC<ShipNodeProps> = ({ ship, level, onSelect, onToggleComplete }) => {
    const hasChildren = ship.children && ship.children.length > 0;
    const completion = ship.requirements.length === 0 ? 0 : Math.min(
        100,
        Math.round(
            (ship.requirements.reduce((sum, req) => sum + (req.collected || 0), 0) /
                ship.requirements.reduce((sum, req) => sum + req.quantity, 0)) * 100
        )
    );

    return (
        <div
            className={styles.shipNode}
            style={{ '--level': level } as React.CSSProperties}
        >
            <div
                className={`${styles.shipCard} ${ship.isCompleted ? styles.completed : ''}`}
                onClick={() => onSelect(ship)}
            >
                <div className={styles.shipName}>{ship.ship_name}</div>
                <div className={styles.progressContainer}>
                    <div
                        className={styles.progressBar}
                        style={{ width: `${completion}%` }}
                    />
                    <span className={styles.progressText}>
                        {completion}%
                    </span>
                </div>
                {ship.isCompleted && (
                    <div className={styles.completedBadge}>✓</div>
                )}
            </div>

            {hasChildren && (
                <div className={styles.childrenContainer}>
                    {ship.children.map((child) => (
                        <ShipNode
                            key={child.id}
                            ship={child}
                            level={level + 1}
                            onSelect={onSelect}
                            onToggleComplete={onToggleComplete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const ShipList: React.FC<ShipListProps> = ({ ships, onShipSelect }) => {
    // Create a map of ship names to ship objects for easier lookup
    const shipMap = new Map<string, ShipNode>();
    const rootShips: ShipNode[] = [];

    // First pass: create all nodes
    ships.forEach(ship => {
        shipMap.set(ship.ship_name, { ...ship, children: [] });
    });

    // Define the ship hierarchy manually based on the known structure
    const shipHierarchy: Record<string, string[]> = {
        'Bartali Sailboat': ['Epheria Sailboat', 'Epheria Frigate'],
        'Epheria Sailboat': ['Improved Epheria Sailboat', 'Epheria Caravel'],
        'Epheria Frigate': ['Improved Epheria Frigate', 'Epheria Galleass'],
        'Epheria Caravel': ['Epheria Carrack: Advance', 'Epheria Carrack: Balance'],
        'Epheria Galleass': ['Epheria Carrack: Volante', 'Epheria Carrack: Valor']
    };

    // Second pass: build the tree based on the hierarchy
    ships.forEach(ship => {
        const node = shipMap.get(ship.ship_name)!;
        const children = shipHierarchy[ship.ship_name] || [];

        // Add children to this node
        children.forEach(childName => {
            const childNode = shipMap.get(childName);
            if (childNode) {
                node.children.push(childNode);
            }
        });

        // If this is a root node (no parents), add to rootShips
        const isRoot = !Object.values(shipHierarchy).some(parentChildren =>
            parentChildren.includes(ship.ship_name)
        );

        if (isRoot) {
            rootShips.push(node);
        }
    });

    // Sort ships by their progression order
    const sortShips = (ships: ShipNode[]): ShipNode[] => {
        // Define the order of ship types
        const typeOrder: Record<string, number> = {
            'Bartali': 1,
            'Epheria': 2,
            'Improved': 3,
            'Caravel': 4,
            'Galleass': 5,
            'Carrack': 6
        };

        return [...ships].sort((a, b) => {
            // Sort by type first
            const aType = Object.keys(typeOrder).find(type => a.ship_name.includes(type)) || '';
            const bType = Object.keys(typeOrder).find(type => b.ship_name.includes(type)) || '';

            if (aType !== bType) {
                return (typeOrder[aType] || 999) - (typeOrder[bType] || 999);
            }

            // Then sort by name
            return a.ship_name.localeCompare(b.ship_name);
        });
    };

    const handleToggleComplete = (shipId: string) => {
        // This will be handled by the parent component if needed
        console.log(`Toggling completion for ship ${shipId}`);
    };

    // Sort the root ships
    const sortedRootShips = sortShips(rootShips);

    return (
        <div className={styles.treeContainer}>
            {sortedRootShips.map((ship) => (
                <ShipNode
                    key={ship.id}
                    ship={ship}
                    level={0}
                    onSelect={onShipSelect}
                    onToggleComplete={handleToggleComplete}
                />
            ))}
        </div>
    );
};

export default ShipList;