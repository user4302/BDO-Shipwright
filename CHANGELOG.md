# Changelog

## [0.12.15] - 2025-12-14

### Fixed
- Removed unused `onOpenProcessingPopup` prop from `ShipRequirementItem` component in `App.tsx`

## [0.12.14] - 2025-12-14

### Fixed
- Added scroll wheel prevention for number inputs in ShipRequirementItem component
- Reordered action buttons in ShipRequirementItem to prioritize processing button
- Removed unused ShipDetailsHeader component and its styles
- Cleaned up unused imports and variables in App.tsx

### UI/UX
- Improved mobile layout for requirement items
- Enhanced button positioning and spacing in the requirements list
- Added better visual feedback for interactive elements

## [0.12.13] - 2025-12-14

### Fixed
- Resolved type mismatch in MaterialRequirement interface by changing `bdo_item_id` from string to number to match actual data structure
- Updated ShipRequirementItem component to handle number type for bdoItemId prop
- Fixed processing progress type definitions in MaterialRequirement interface
- Standardized processing progress property naming between `processing_progress` and `processingProgress`

### Refactored
- Replaced manual requirement rendering in App.tsx with new ShipRequirementItem component
- Improved type safety across ship requirement handling
- Enhanced component structure by moving requirement item logic to a dedicated component

### UI/UX
- Improved type safety in ship requirement handling
- Enhanced code maintainability by centralizing requirement item rendering logic
- Added proper TypeScript types for better development experience

## [0.12.12] - 2025-12-13

### Changed
- Reorganized CSS styles between ShipCard and ShipList components for better maintainability
- Moved all ship card specific styles to ShipCard.module.css
- Improved responsive design for mobile devices
- Enhanced progress text visibility with better contrast and positioning

## [0.12.11] - 2025-12-11

### Added
- Added ShipCard component for better code organization and reusability
- Enhanced ship card styling with hover effects and better visual hierarchy
- Added support for Bootstrap Icons for the completed badge

### Changed
- Refactored ShipList to use the new ShipCard component
- Updated connection line styling for better visibility
- Improved error handling in the connection drawing logic

### Fixed
- Fixed an issue with ship card IDs not matching between components
- Fixed connection lines not appearing between ship cards
- Improved cleanup of LeaderLine instances when unmounting

## [0.12.10] - 2025-12-10

### Fixed
- Fixed hamburger menu dropdown styling and z-index issues
- Improved quick view progress bar and button layout
- Ensured proper visibility of menu items and action buttons

## [0.12.9] - 2025-12-10

### Added
- Added increment/decrement buttons for completed items in Quick View

### Changed
- Improved layout of progress bars and action buttons in Quick View
- Enhanced button visibility and positioning for better UX
- Updated version to 0.11.12


## [0.12.8] - 2025-12-10

### Added
- Added visual distinction for completed items in Quick View
- Added subtle separator between completed and incomplete items

### Changed
- Improved sorting of requirements (incomplete first, then alphabetically)
- Enhanced hover effects for better interactivity

## [0.12.7] - 2025-12-10

### Fixed
- Fixed issue where first ship (ID: 0) wasn't being selected in the dropdown

## [0.12.6] - 2025-12-10

### Fixed
- Fixed scrolling issues in the Quick View popup
- Resolved style conflicts between Quick View and main ship list
- Improved layout and spacing in the requirements list

### Changed
- Renamed 'Set Goal Ship' to 'Quick View' for better clarity
- Removed redundant action buttons (selection is now automatic)
- Updated percentage display to show one decimal place

## [0.12.5] - 2025-12-10

### Added
- Added progress tracking to Goal Ship popup requirements
- Display progress bars with collected/total counts and percentages
- Visual feedback for completed requirements with color coding

### Changed
- Improved UI/UX of requirement items in the Goal Ship popup
- Updated version to 0.11.8

## [0.12.4] - 2025-12-10

### Changed
- Replaced searchable list with a dropdown in the Goal Ship popup
- Improved mobile responsiveness of the Goal Ship popup
- Updated version to 0.11.7

## [0.12.3] - 2025-12-10

### Added
- Implemented ship selection in the Goal Ship popup
- Added search functionality to filter ships by name or requirements
- Added confirmation dialog when selecting a goal ship
- Persisted goal ship selection in local storage

### Changed
- Updated version to 0.11.6
- Improved UI/UX of the Goal Ship popup with better visual feedback
- Enhanced TypeScript types for better type safety

## [0.12.1] - 2025-12-10

### Added
- Implemented Goal Ship popup component with overlay and close functionality
- Added proper TypeScript types and interfaces for the Goal Ship feature
- Integrated Goal Ship popup with the main application state

### Changed
- Fixed TypeScript errors and improved code organization
- Updated version to 0.11.5
- Improved error handling in data import/export functions
- Enhanced UI/UX for the goal setting feature

## [0.12.0] - 2025-12-10

### Added
- Added a star icon button for setting a goal ship (UI only, functionality to be implemented)
- New header actions container to group UI controls
- Hover and active states for the new goal button

### Changed
- Updated version to 0.11.4
- Improved header layout to accommodate new controls
- Enhanced hamburger menu styling to match new design


## [0.11.2] - 2025-12-06

### Added
- Added base ship requirements to all ship upgrades
- Included detailed upgrade instructions for each ship
- Added BDO item IDs for base ship requirements

### Changed
- Updated version to 0.11.2


## [0.11.1] - 2025-12-06

### Fixed
- Fixed progress calculation in processing popup to use average of individual completion percentages
- Updated version to 0.11.1


## [0.11.0] - 2025-12-06

### Added
- Added support for 'crafting' key in ship data (works alongside 'processing')
- Added material-specific notes display in processing/crafting popup
- Improved material display with better styling and organization
- Added detailed material requirements for Epheria Caravel and Galleass components

### Changed
- Updated version to 0.11.0
- Enhanced README with new features and updated version information
- Improved processing/crafting UI to handle both types of materials

### Fixed
- Fixed item names and quantities in ship data
- Improved handling of material notes in the UI
- Fixed display of processing/crafting requirements for better clarity


## [0.9.9] - 2025-12-06

### Fixed
- Fixed close button alignment in processing popup
- Improved close button hover animation
- Updated version to 0.9.9

## [0.9.8] - 2025-12-04

### Improved
- Added scrollbar styling to prevent layout shifts
- Ensured consistent scrollbar appearance across browsers
- Improved scrollbar visibility and interaction
- Updated version to 0.9.8

## [0.9.7] - 2025-12-04

### Fixed
- Fixed issue with processing progress not being saved correctly
- Removed all references to the unused `requirementItem` prop
- Updated version to 0.9.7

## [0.9.6] - 2025-12-04

### Fixed
- Removed unused `requirementItem` prop from ProcessingPopup component
- Fixed TypeScript build error that was causing Netlify deployment to fail

## [0.9.5] - 2025-12-04

### Fixed
- Fixed issue where material names containing 'x' (like Flax) were being truncated in the processing popup
- Improved parsing logic to handle various material name formats
- Added better whitespace handling for material names and quantities
- Ensured consistent trimming of material names and processing types
- Updated type definitions for better type safety

## [0.9.4] - 2025-12-04

### Improved
- Redesigned processing popup with cleaner UI and better layout
- Fixed progress bar styling and calculations
- Improved responsive design for mobile devices
- Enhanced type safety with proper TypeScript interfaces for processing
- Fixed bdo_item_id type in ships data

## [0.9.3] - 2025-12-04

### Improved
- Enhanced processing popup note to clarify material quantity estimates
- Improved styling of the processing note for better visibility
- Made it clear that shown quantities guarantee parent requirement completion

## [0.9.2] - 2025-12-04

### Added
- Added a helpful note in the processing popup explaining that the material quantities shown are maximum estimates

### Improved
- Enhanced processing popup UI with cleaner material names
- Added processing type (e.g., "Heating") to the materials subtitle
- Improved type safety with proper TypeScript interfaces
- Better code organization for material processing logic

## [0.9.1] - 2025-12-04

### Fixed
- Fixed processing popup not showing material values
- Improved state management for material tracking
- Added proper initialization of collected quantities
- Fixed progress bar calculation and display

## [0.9.0] - 2025-12-04

### Added
- Processing popup that shows material requirements for craftable items
- Visual breakdown of materials needed for each processing step
- Support for multiple material requirements in processing recipes
- Responsive design for the processing popup on all device sizes

### Changed
- Updated version to 0.9.0 to reflect significant new feature addition
- Improved processing indicator to show detailed requirements on click
- Enhanced user experience with clear material quantity calculations

## [0.8.3] - 2025-12-04

### Changed
- Improved processing indicator logic to show only for items with quantity requirements (e.g., "x5")
- Fixed item name display in requirement cards
- Updated version to 0.8.3

## [0.8.2] - 2025-12-04

### Added
- Processing indicator icon for items that require processing
- Visual feedback for processing requirements with a hammer icon

### Changed
- Updated UI to show processing requirements more clearly
- Improved mobile responsiveness for requirement cards

## [0.8.1] - 2025-12-04

### Changed
- Improved ship data formatting and readability
- Standardized acquisition method descriptions
- Added Processing (L) indicators for craftable items
- Enhanced consistency in Crow Coin Shop entries
- Streamlined Panokseon blueprint and material descriptions
- Updated sea monster drop locations and quantities

## [0.8.0] - 2025-12-04

### Changed
- Improved progress calculation to handle varying item quantities more accurately
- Each requirement now contributes equally to the overall completion percentage
- Progress now reflects the completion status of each individual requirement
- Updated version to 0.8.0 to reflect the significant change in progress calculation logic

### Fixed
- Fixed issue where items with larger quantities had disproportionate impact on progress
- Ensured consistent progress calculation across all ship requirements

## [0.7.9] - 2025-12-04

### Added
- Added Panokseon ship with all required materials and acquisition methods
- Added centralized BDO Codex URL handling in App.tsx

### Changed
- Renamed data.json to ships.json for better clarity
- Updated data structure to remove redundant bdocodex_url in favor of dynamic URL generation
- Improved BDO Codex link generation to use item IDs

## [0.7.8] - 2025-12-04

### Fixed
- Improved progress percentage display to show 3 decimal places for more accurate tracking
- Fixed issue where progress bars showed 100% when items were not fully completed
- Ensured consistent decimal precision across all progress displays

## [0.7.7] - 2025-12-04

### Fixed
- Prevented mouse wheel from changing input field values to avoid accidental changes while scrolling
- Improved input field behavior to maintain focus after wheel events

## [0.7.6] - 2025-12-04

### Changed
- Removed default number input spinners from quantity input fields
- Improved input field styling for better consistency with custom controls
- Updated version to 0.7.6 across all relevant files

## [0.7.5] - 2025-12-04

### Changed
- Renamed `CURRENT_VERSION` to `DATA_SCHEMA_VERSION` for better clarity
- Simplified export/import functionality to use raw localStorage data
- Updated file naming convention for exports to include 'backup' for clarity

### Fixed
- Fixed potential issues with data import/export reliability
- Improved error handling during file operations

## [0.7.4] - 2025-12-04

### Changed
- Improved hamburger menu positioning in the top-right corner
- Enhanced header layout with centered title
- Removed background from hamburger button for cleaner look

### Fixed
- Fixed hamburger menu animation to show proper X when open
- Adjusted spacing between menu lines for better visual balance
- Ensured proper alignment of menu items in dropdown

## [0.7.3] - 2025-12-04

### Added
- Hamburger menu for better mobile navigation
- Smooth animations for menu toggle

### Changed
- Improved header layout and responsiveness
- Enhanced mobile experience with better menu handling

### Fixed
- Fixed hamburger menu animation to show proper X when open
- Improved menu positioning on different screen sizes

## [0.7.1] - 2025-12-04

### Fixed
- Restored progress bar styling with dark background
- Fixed quantity display position in input controls
- Added back divider before "How to obtain" section
- Improved styling of method list items
- Fixed spacing and alignment in requirement items

## [0.7.0] - 2025-12-04

### Added
- Optimized data storage to only save user-tracked progress
- New data structure for tracking user progress separately from static data
- Added input validation for quantity controls

### Changed
- Improved data handling to preserve user progress across updates
- Enhanced quantity input with increment/decrement buttons
- Updated progress bar styling for better visibility
- Refactored component structure for better maintainability

## [0.6.1] - 2025-12-04

### Changed
- Made ship cards more compact with reduced padding and margins
- Improved spacing between cards and tree nodes
- Optimized card layout for better space utilization
- Reduced visual weight of progress bars and badges
- Removed unnecessary animations and simplified hover effects

## [0.6.0] - 2025-12-04

### Added
- Implemented LeaderLine for dynamic SVG connections between ship cards
- Added responsive line drawing that updates on window resize
- New connection visualization with animated dashed lines

### Changed
- Updated ship card styling for better visual hierarchy
- Improved performance with memoization and optimized rendering
- Enhanced type safety with TypeScript interfaces for LeaderLine

## [0.5.0] - 2025-04-12

### Added
- Enhanced ship tree visualization with connecting lines and gradients
- New ShipNode component for better code organization and maintainability
- Improved type safety with TypeScript interfaces

### Changed
- Refactored component structure for better performance
- Improved tree rendering with proper spacing and alignment
- Enhanced visual feedback with smooth transitions and hover effects
- Updated progress calculation to be more efficient

## [0.4.0] - 2025-04-12

### Changed
- Simplified ship tree layout for better performance and maintainability
- Removed complex tree visualization in favor of a cleaner card-based design
- Improved card styling with better hover effects and transitions
- Enhanced responsive design for mobile devices
- Updated progress bar styling for better visibility

## [0.3.0] - 2025-04-12

### Added
- Complete tree visualization with connecting lines between ship nodes
- Visual hierarchy improvements for better ship progression tracking
- Enhanced sorting logic for ship types and names

### Changed
- Completely redesigned ship tree layout for better visual representation
- Improved responsive design for various screen sizes
- Updated card styling with better hover effects and transitions
- Fixed tree structure rendering for proper parent-child relationships

## [0.2.0] - 2025-04-12

### Added
- Hierarchical tree view for ship upgrade paths
- Visual indicators for ship progression and relationships
- Improved UI with better visual hierarchy
- Version tracking with VERSION file

### Changed
- Updated README with project information and setup instructions
- Improved code organization and type safety
- Enhanced responsive design for better mobile experience

## [0.1.0] - 2025-04-11

### Added
- Initial project setup with React and TypeScript
- Basic ship tracking functionality
- Local storage persistence
- Import/Export functionality
