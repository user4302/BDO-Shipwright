import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the ships.json file
const shipsFilePath = join(__dirname, 'src', 'data', 'ships.json');

// Read the ships data
const shipsData = JSON.parse(readFileSync(shipsFilePath, 'utf-8'));

// Process each ship and its requirements
const updatedShips = shipsData.map(ship => ({
    ...ship,
    requirements: ship.requirements.map(req => {
        // Check if processing is required
        const requiresProcessing = req.methods ? req.methods.some(method =>
            typeof method === 'string' && method.includes('Processing (L)')
        ) : false;

        // Remove the old requiresProcessing field
        const { requiresProcessing: _, ...rest } = req;

        // If processing is not required, return the rest of the object as is
        if (!requiresProcessing) {
            return rest;
        }

        // Extract processing details from methods
        const processingMethods = req.methods
            .filter(method => typeof method === 'string' && method.includes('Processing (L)'))
            .map(method => {
                // Extract items and quantities from the processing method
                // Example: "Processing (L) - Heating: Melted Iron Shard x5 + Coal x5"
                const items = [];
                const itemRegex = /(\w+(?:\s+\w+)*?)\s*x(\d+)/g;
                let match;

                while ((match = itemRegex.exec(method)) !== null) {
                    items.push({
                        name: match[1].trim(),
                        quantity: parseInt(match[2], 10)
                    });
                }

                return {
                    type: method.split(':')[0].replace('Processing (L) -', '').trim(),
                    items: items
                };
            });

        // Create the new processing object
        const processing = {
            required: true,
            methods: processingMethods
        };

        return {
            ...rest,
            processing
        };
    })
}));

// Write the updated data back to the file
writeFileSync(shipsFilePath, JSON.stringify(updatedShips, null, 2), 'utf-8');

console.log('Successfully updated ships.json with new processing format');
