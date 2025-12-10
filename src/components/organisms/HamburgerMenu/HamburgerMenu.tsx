/**
 * @fileoverview Hamburger Menu Component
 * @component HamburgerMenu
 * @description A responsive dropdown menu that toggles on click, typically used for navigation or actions.
 * Supports custom menu items with icons and danger styling. Automatically closes when clicking outside.
 * @example
 * <HamburgerMenu
 *   items={[
 *     { label: 'Home', icon: 'home', onClick: () => navigate('/') },
 *     { label: 'Reset', icon: 'reset', onClick: handleReset, danger: true }
 *   ]}
 *   className="custom-menu"
 * />
 */

import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../atoms/Icon/Icon';
import Button from '../../atoms/Button/Button';
import './HamburgerMenu.css';

/**
 * Represents a single menu item in the hamburger menu
 */
interface MenuItem {
    /** Display text for the menu item */
    label: string;
    /** Optional icon name to display before the label */
    icon?: string;
    /** Callback function when the menu item is clicked */
    onClick: () => void;
    /** Whether to apply danger styling to the item */
    danger?: boolean;
}

/**
 * Props for the HamburgerMenu component
 */
interface HamburgerMenuProps {
    /** Array of menu items to display */
    items: MenuItem[];
    /** Additional CSS class names */
    className?: string;
}

/**
 * HamburgerMenu Component
 * 
 * A collapsible menu that displays a list of actions or navigation items.
 * Automatically handles click-outside behavior to close the menu.
 * 
 * @param {HamburgerMenuProps} props - Component props
 * @returns {JSX.Element} The rendered hamburger menu component
 */
const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
    items,
    className = '',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Handle clicks outside the menu to close it
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    /**
     * Toggles the menu's open/closed state
     */
    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className={`hamburger-menu ${className}`} ref={menuRef}>
            <Button
                variant="ghost"
                size="sm"
                onClick={toggleMenu}
                aria-label="Menu"
                className={`hamburger ${isOpen ? 'open' : ''}`}
            >
                <span></span>
                <span></span>
                <span></span>
            </Button>

            {isOpen && (
                <div className="dropdown-menu">
                    {items.map((item, index) => (
                        <Button
                            key={index}
                            variant={item.danger ? 'danger' : 'ghost'}
                            size="md"
                            className={`menu-item ${item.danger ? 'danger' : ''} w-full justify-start`}
                            onClick={() => {
                                item.onClick();
                                setIsOpen(false);
                            }}
                        >
                            {item.icon && <Icon name={item.icon} className="menu-item-icon" />}
                            {item.label}
                        </Button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HamburgerMenu;
