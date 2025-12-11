/**
 * ShipList Component
 * 
 * A hierarchical tree view component that displays ships in BDO with their progression paths.
 * Uses LeaderLine to draw connections between related ships and shows completion progress.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Ship[]} props.ships - Array of ship data
 * @param {(ship: Ship) => void} props.onShipSelect - Callback when a ship is selected
 * @returns {JSX.Element} The rendered ship list component
 */

import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import { Ship } from '@/types/ships';
import styles from './ShipList.module.css';
import ShipCard from '../ShipCard/ShipCard';

// TypeScript declaration for LeaderLine library
declare const LeaderLine: any;

declare global {
    interface Window {
        LeaderLine: typeof LeaderLine;
    }
}

/**
 * Represents a connection between two ships in the tree view
 */
interface Connection {
    from: string;  // Source ship name
    to: string;    // Target ship name
}

/**
 * Props for the ShipList component
 */
interface ShipListProps {
    ships: Ship[];  // Array of ship data
    onShipSelect: (ship: Ship) => void;  // Callback when a ship is selected
}

/**
 * Extended Ship interface with children for tree structure
 */
interface ShipNode extends Ship {
    children: ShipNode[];  // Child nodes in the ship hierarchy
}

/**
 * Props for the ShipNode component
 */
interface ShipNodeProps {
    ship: ShipNode;  // Ship data for this node
    level: number;   // Depth level in the tree (0 for root)
    onSelect: (ship: Ship) => void;  // Callback when node is selected
    onToggleComplete: (shipId: string) => void;  // Callback when completion is toggled
}

/**
 * Recursive component that renders a single ship node in the tree
 * @param {ShipNodeProps} props - Component props
 * @returns {JSX.Element} The rendered ship node
 */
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
            <div
                id={`ship-${ship.ship_name.replace(/[:\s]/g, '-')}`}
                className={`${styles.shipCard} ${ship.isCompleted ? styles.completed : ''}`}
                onClick={() => onSelect(ship)}
                style={{
                    position: 'relative',
                    zIndex: 10,
                    backgroundColor: 'rgba(30, 35, 42, 0.9)'
                }}
            >
                <div className={styles.shipName}>{ship.ship_name}</div>
                <div className={styles.progressContainer}>
                    <div
                        className={styles.progressBar}
                        style={{ width: `${completion}%` }}
                    />
                    <span className={styles.progressText}>
                        {completion.toFixed(3)}%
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

/**
 * Main ShipList component that renders the ship hierarchy with connections
 * @param {ShipListProps} props - Component props
 * @returns {JSX.Element} The rendered ship list with connections
 */
const ShipList: React.FC<ShipListProps> = ({ ships, onShipSelect }) => {
    // Refs for managing lines and container
    const lineRefs = useRef<{ [key: string]: any }>({});  // Stores LeaderLine instances
    const containerRef = useRef<HTMLDivElement>(null);    // Reference to container element
    const nodesRendered = useRef(false);                  // Tracks if nodes have been rendered

    /**
     * Creates a map of ship names to ship objects for O(1) lookups
     */
    const shipMap = useMemo(() => {
        const map = new Map<string, ShipNode>();
        ships.forEach(ship => {
            map.set(ship.ship_name, { ...ship, children: [] });
        });
        return map;
    }, [ships]);

    /**
     * Defines the parent-child relationships between ships
     * This maps each ship to its direct upgrades/variants
     */
    const shipHierarchy = useMemo<Record<string, string[]>>(() => ({
        'Bartali Sailboat': ['Epheria Sailboat', 'Epheria Frigate'],
        'Epheria Sailboat': ['Improved Epheria Sailboat', 'Epheria Caravel'],
        'Epheria Frigate': ['Improved Epheria Frigate', 'Epheria Galleass'],
        'Epheria Caravel': ['Epheria Carrack: Advance', 'Epheria Carrack: Balance'],
        'Epheria Galleass': ['Epheria Carrack: Volante', 'Epheria Carrack: Valor']
    }), []);

    /**
     * Builds the ship hierarchy tree structure from the flat ships array
     * @returns {ShipNode[]} Array of root nodes with their children
     */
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

    /**
     * Sorts ships based on their type and name for consistent display
     * @param {ShipNode[]} ships - Array of ship nodes to sort
     * @returns {ShipNode[]} Sorted array of ship nodes
     */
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

    /**
     * Draws connection lines between related ships using LeaderLine
     * Handles the visual representation of the ship progression paths
     */
    const drawConnections = useCallback(() => {
        if (!window.LeaderLine) return;

        // Wait for the next tick to ensure all elements are rendered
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
                const startElement = document.getElementById(`ship-${conn.from.replace(/[\s:]/g, '-')}`);
                const endElement = document.getElementById(`ship-${conn.to.replace(/[\s:]/g, '-')}`);

                if (startElement && endElement) {
                    // Remove any existing line between these elements
                    const existingLine = lineRefs.current[`${conn.from}-${conn.to}`];
                    if (existingLine) {
                        existingLine.remove();
                    }

                    // Create a new line
                    const line = new window.LeaderLine({
                        start: startElement,
                        end: endElement,
                        color: 'rgba(52, 152, 219, 0.6)',
                        size: 5,
                        path: 'grid',
                        startSocket: 'bottom',
                        endSocket: 'top',
                        startSocketGravity: 15,
                        endSocketGravity: -15,
                        dash: { animation: true }
                    });

                    // Store line reference
                    lineRefs.current[`${conn.from}-${conn.to}`] = line;
                }
            });
        });
    }, []);

    /**
     * Handles window resize events to update line positions
     * Ensures connections stay properly aligned with their nodes
     */
    useEffect(() => {
        const handleResize = () => {
            Object.values(lineRefs.current).forEach((line: any) => line.position());
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    /**
     * Effect hook to draw connections when the component mounts or updates
     * Includes a fallback for async LeaderLine loading
     */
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

    /**
     * Cleanup function to remove all LeaderLine instances on unmount
     * Prevents memory leaks and visual artifacts
     */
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