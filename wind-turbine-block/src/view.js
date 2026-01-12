/* eslint-disable no-undef */
import { createTurbineManager } from './simulation';

function initWindTurbine(canvas) {
    // Check if already initialized to avoid double-init
    if (!canvas || canvas.dataset.initialized === 'true') return;

    // Read attributes from data-settings
    const rawData = canvas.getAttribute('data-settings');
    if (!rawData) return;

    let params;
    try {
        params = JSON.parse(rawData);
    } catch (e) {
        console.error('Invalid JSON in data-settings', e);
        return;
    }

    // Initialize the manager
    createTurbineManager(canvas, params);

    // Mark as initialized
    canvas.dataset.initialized = 'true';
}

// Initialize on load for frontend
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.wind-turbine-bg-canvas').forEach(initWindTurbine);
});

// Also try to init immediately in case script loads late or strictly after DOMContentLoaded
document.querySelectorAll('.wind-turbine-bg-canvas').forEach(initWindTurbine);
