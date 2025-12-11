// src/components/ShipList/ShipList.tsx
import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import { Ship } from '@/types/ships';
import styles from './ShipList.module.css';
import ShipCard from '../ShipCard/ShipCard';

// TypeScript declaration for LeaderLine
declare const LeaderLine: any;

declare global {
    interface Window {
        LeaderLine: typeof LeaderLine;
    }
}

interface Connection {
    from: string;
    to: string;
}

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
        Number(
            (ship.requirements.reduce((sum, req) => {
                const collected = req.collected || 0;
                const quantity = req.quantity || 1; // Prevent division by zero
                const itemCompletion = Math.min(1, Math.max(0, collected / quantity)); // Clamp between 0 and 1
                return sum + itemCompletion;
            }, 0) / ship.requirements.length * 100).toFixed(3)
        )
    );

    return (
        <div
            className={styles.shipNode}
            style={{ '--level': level } as React.CSSProperties}
        >
            <ShipCard
                ship={{
                    ...ship,
                    isCompleted: ship.isCompleted || completion >= 100
                }}
                onClick={() => onSelect(ship)}
                className={styles.shipNodeCard}
                style={{
                    position: 'relative',
                    zIndex: 10,
                    backgroundColor: 'rgba(30, 35, 42, 0.9)'
                }}
            />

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
    const lineRefs = useRef<{ [key: string]: any }>({});
    const containerRef = useRef<HTMLDivElement>(null);
    const nodesRendered = useRef(false);

    // Create a map of ship names to ship objects for easier lookup
    const shipMap = useMemo(() => {
        const map = new Map<string, ShipNode>();
        ships.forEach(ship => {
            map.set(ship.ship_name, { ...ship, children: [] });
        });
        return map;
    }, [ships]);

    // Define the ship hierarchy manually based on the known structure
    const shipHierarchy = useMemo<Record<string, string[]>>(() => ({
        'Bartali Sailboat': ['Epheria Sailboat', 'Epheria Frigate'],
        'Epheria Sailboat': ['Improved Epheria Sailboat', 'Epheria Caravel'],
        'Epheria Frigate': ['Improved Epheria Frigate', 'Epheria Galleass'],
        'Epheria Caravel': ['Epheria Carrack: Advance', 'Epheria Carrack: Balance'],
        'Epheria Galleass': ['Epheria Carrack: Volante', 'Epheria Carrack: Valor']
    }), []);

    // Build the ship tree
    const rootShips = useMemo(() => {
        const roots: ShipNode[] = [];
        const processed = new Set<string>();

        // First pass: process all ships
        ships.forEach(ship => {
            if (processed.has(ship.ship_name)) return;

            const node = shipMap.get(ship.ship_name);
            if (!node) return;

            // Add children to this node
            const children = shipHierarchy[ship.ship_name] || [];
            children.forEach(childName => {
                const childNode = shipMap.get(childName);
                if (childNode && !node.children.some(c => c.ship_name === childName)) {
                    node.children.push(childNode);
                }
            });

            // If this is a root node (no parents), add to roots
            const isRoot = !Object.values(shipHierarchy).some(parentChildren =>
                parentChildren.includes(ship.ship_name)
            );

            if (isRoot) {
                roots.push(node);
            }

            processed.add(ship.ship_name);
        });

        return roots;
    }, [ships, shipMap, shipHierarchy]);

    // Sort ships by their progression order
    const sortShips = useCallback((ships: ShipNode[]): ShipNode[] => {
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
    }, []);

    // Function to draw connections between nodes
    const drawConnections = useCallback(() => {
        if (!window.LeaderLine) return;

        requestAnimationFrame(() => {
            // Clear existing lines
            Object.values(lineRefs.current).forEach(line => line && line.remove());
            lineRefs.current = {};

            // Define connections based on hierarchy
            const connections: Connection[] = [
                // Bartali Sailboat connections
                { from: 'Bartali Sailboat', to: 'Epheria Sailboat' },
                { from: 'Bartali Sailboat', to: 'Epheria Frigate' },

                // Epheria Sailboat connections
                { from: 'Epheria Sailboat', to: 'Improved Epheria Sailboat' },
                { from: 'Epheria Sailboat', to: 'Epheria Caravel' },

                // Improved Epheria Sailboat connections
                { from: 'Improved Epheria Sailboat', to: 'Epheria Caravel' },

                // Epheria Frigate connections
                { from: 'Epheria Frigate', to: 'Improved Epheria Frigate' },
                { from: 'Epheria Frigate', to: 'Epheria Galleass' },

                // Improved Epheria Frigate connections
                { from: 'Improved Epheria Frigate', to: 'Epheria Galleass' },

                // Epheria Caravel connections
                { from: 'Epheria Caravel', to: 'Epheria Carrack: Advance' },
                { from: 'Epheria Caravel', to: 'Epheria Carrack: Balance' },

                // Epheria Galleass connections
                { from: 'Epheria Galleass', to: 'Epheria Carrack: Volante' },
                { from: 'Epheria Galleass', to: 'Epheria Carrack: Valor' }
            ];

            connections.forEach((conn: Connection) => {
                // Update the ID generation to match ShipCard
                const getElementId = (name: string) =>
                    `ship-${name.replace(/[\s:]+/g, '-').toLowerCase()}`;

                const startId = getElementId(conn.from);
                const endId = getElementId(conn.to);

                const startElement = document.getElementById(startId);
                const endElement = document.getElementById(endId);

                if (startElement && endElement) {
                    // Remove any existing line between these elements
                    const lineKey = `${startId}-${endId}`;
                    if (lineRefs.current[lineKey]) {
                        lineRefs.current[lineKey].remove();
                    }

                    try {
                        // Create a new line with dotted style
                        const line = new window.LeaderLine({
                            start: startElement,
                            end: endElement,
                            color: 'rgba(52, 152, 219, 0.6)',
                            size: 5,
                            path: 'grid',
                            startSocket: 'bottom',
                            endSocket: 'top',
                            startSocketGravity: 30,
                            endSocketGravity: -30,
                            startPlug: 'behind',
                            endPlug: 'behind',
                            startPlugSize: 1.5,
                            endPlugSize: 1.5,
                            dash: {
                                animation: true,
                            }
                        });

                        // Store line reference
                        lineRefs.current[lineKey] = line;
                    } catch (error) {
                        console.error(`Error creating line from ${startId} to ${endId}:`, error);
                    }
                } else {
                    console.warn(`Could not find elements for connection: ${startId} -> ${endId}`, {
                        startElement: !!startElement,
                        endElement: !!endElement
                    });
                }
            });
        });
    }, []);

    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            Object.values(lineRefs.current).forEach((line: any) => line.position());
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Draw connections on mount and update
    useEffect(() => {
        if (!window.LeaderLine) {
            // If LeaderLine isn't loaded yet, wait a bit and try again
            const timer = setTimeout(() => {
                drawConnections();
            }, 100);
            return () => clearTimeout(timer);
        }

        if (nodesRendered.current) {
            drawConnections();
        } else {
            nodesRendered.current = true;
            // Add a small delay to ensure all nodes are rendered
            const timer = setTimeout(() => {
                drawConnections();
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [ships, drawConnections]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            Object.values(lineRefs.current).forEach((line: any) => line && line.remove());
            lineRefs.current = {};
        };
    }, []);

    const sortedRootShips = useMemo(() => sortShips(rootShips), [rootShips, sortShips]);

    return (
        <div ref={containerRef} className={styles.treeContainer}>
            {sortedRootShips.map((ship) => (
                <React.Fragment key={ship.id}>
                    <ShipNode
                        ship={ship}
                        level={0}
                        onSelect={onShipSelect}
                        onToggleComplete={(shipId) => console.log(`Toggling completion for ship ${shipId}`)}
                    />
                </React.Fragment>
            ))}
        </div>
    );
};

export default ShipList;