class WindTurbine {
    constructor(ctx) {
        this.ctx = ctx;
        this.params = {
            headRotation: 0,
            strokeWidth: 1,
            strokeColor: '#ffffff',
            fillColor: '#ffffff',
            poleHeight: 500,
            bladeLength: 300,
            nacelleLength: 48,
            nacelleHeight: 18,
            nacelleCurve: 100,
            scale: 1.0,
            speed: 0.1,
            bladeCount: 3
        };
    }

    updateParams(newParams) {
        this.params = { ...this.params, ...newParams };
    }

    // headRotationOverride: Angle in radians (optional). If null, uses params.headRotation
    draw(x, y, scaleOverride = 1.0, opacity = 1.0, angleOverride = 0, headRotationOverride = null) {
        const {
            headRotation,
            strokeWidth,
            strokeColor,
            fillColor,
            poleHeight,
            bladeLength,
            nacelleLength,
            nacelleHeight,
            nacelleCurve,
            scale // Base scale from settings
        } = this.params;

        // Combine base scale with perspective scale
        const finalScale = scale * scaleOverride;

        // Determine Yaw (Head Rotation)
        let yawRad;
        if (headRotationOverride !== null) {
            yawRad = headRotationOverride;
        } else {
            yawRad = (headRotation * Math.PI) / 180;
        }

        const bladeProjection = Math.cos(yawRad);

        this.ctx.save();
        this.ctx.globalAlpha = opacity; // Apply fade for distance

        this.ctx.lineWidth = strokeWidth;
        this.ctx.strokeStyle = strokeColor;
        this.ctx.fillStyle = fillColor;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        this.ctx.translate(x, y);
        this.ctx.scale(finalScale, finalScale);

        // 1. Draw Pole
        this.drawPole(poleHeight);
        this.ctx.translate(0, -poleHeight);

        // 2. Head
        const hubX = Math.sin(yawRad) * (nacelleLength / 2);
        const isRotorInFront = Math.cos(yawRad) >= 0;

        if (!isRotorInFront) {
            this.drawRotor(hubX, 0, bladeLength, bladeProjection, angleOverride);
            this.drawNacelle(yawRad, nacelleLength, nacelleHeight, nacelleCurve);
        } else {
            this.drawNacelle(yawRad, nacelleLength, nacelleHeight, nacelleCurve);
            this.drawRotor(hubX, 0, bladeLength, bladeProjection, angleOverride);
        }

        this.ctx.restore();
    }

    drawPole(h) {
        const baseWidth = 20;
        const topWidth = 8;

        this.ctx.beginPath();
        this.ctx.moveTo(-baseWidth / 2, 0);
        this.ctx.lineTo(baseWidth / 2, 0);
        this.ctx.lineTo(topWidth / 2, -h);
        this.ctx.lineTo(-topWidth / 2, -h);
        this.ctx.closePath();

        if (this.params.fillColor !== 'transparent') {
            this.ctx.fill();
        }
        this.ctx.stroke();
    }

    drawNacelle(yawRad, length, height, curvePercent) {
        const sinYaw = Math.sin(yawRad);
        const cosYaw = Math.cos(yawRad);

        const w = length / 2;
        const h = height / 2;
        const curveFactor = curvePercent / 100;

        // --- 1. Draw Side Body ---
        this.ctx.save();
        this.ctx.scale(sinYaw, 1);

        this.ctx.beginPath();

        const verticalBulge = h * 0.5 * curveFactor;

        this.ctx.moveTo(-w, -h);
        this.ctx.quadraticCurveTo(0, -h - verticalBulge, w, -h);
        this.ctx.lineTo(w, h);
        this.ctx.quadraticCurveTo(0, h + verticalBulge, -w, h); // Bottom

        const cpOffset = h * 0.6 * curveFactor;
        this.ctx.bezierCurveTo(
            -w - cpOffset, h,   // C1
            -w - cpOffset, -h,  // C2
            -w, -h              // End
        );

        this.ctx.closePath();

        if (this.params.fillColor !== 'transparent') {
            this.ctx.fill();
        }
        this.ctx.stroke();
        this.ctx.restore();


        // --- 2. Draw Front Cap ("The Face") ---
        const capX = sinYaw * w;

        this.ctx.save();
        this.ctx.translate(capX, 0);
        this.ctx.scale(Math.abs(cosYaw), 1);

        this.ctx.beginPath();
        this.ctx.arc(0, 0, h, 0, Math.PI * 2);

        if (this.params.fillColor !== 'transparent') {
            this.ctx.fill();
        }
        this.ctx.stroke();

        this.ctx.restore();
    }

    drawRotor(x, y, bladeLength, projection, angle) {
        this.ctx.save();
        this.ctx.translate(x, y);

        const scaleX = Math.abs(projection) < 0.04 ? 0.04 : Math.abs(projection);
        this.ctx.scale(scaleX, 1);

        const bladeCount = 3;
        for (let i = 0; i < bladeCount; i++) {
            this.ctx.save();
            const theta = angle + (i * (Math.PI * 2) / bladeCount);
            this.ctx.rotate(theta);
            this.drawSingleBlade(bladeLength);
            this.ctx.restore();
        }

        this.ctx.restore();
        this.ctx.save();
        this.ctx.translate(x, y);

        // Hub
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 6, 0, Math.PI * 2);
        if (this.params.fillColor !== 'transparent') {
            this.ctx.fill();
        }
        this.ctx.stroke();

        this.ctx.restore();
    }

    drawSingleBlade(length) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);

        this.ctx.bezierCurveTo(
            2, -length * 0.1,
            4, -length * 0.5,
            0, -length
        );

        this.ctx.bezierCurveTo(
            -2, -length * 0.6,
            -26, -length * 0.25,
            0, 0
        );

        if (this.params.fillColor !== 'transparent') {
            this.ctx.fill();
        }
        this.ctx.stroke();
    }
}

// --- Main Initialization ---

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width, height;
const turbine = new WindTurbine(ctx);

// UI Elements Data
const ui = {
    // Turbine Settings (Right Panel)
    headRotation: document.getElementById('headRotation'),
    strokeWidth: document.getElementById('strokeWidth'),
    strokeColor: document.getElementById('strokeColor'),
    fillColor: document.getElementById('fillColor'),
    poleHeight: document.getElementById('poleHeight'),
    bladeLength: document.getElementById('bladeLength'),
    nacelleLength: document.getElementById('nacelleLength'),
    nacelleHeight: document.getElementById('nacelleHeight'),
    nacelleCurve: document.getElementById('nacelleCurve'),
    scale: document.getElementById('scale'),
    windSpeed: document.getElementById('windSpeed'),

    // Grid Settings (Left Panel)
    gridRows: document.getElementById('gridRows'),
    gridCols: document.getElementById('gridCols'),
    rowSpacing: document.getElementById('rowSpacing'),
    colSpacing: document.getElementById('colSpacing'),
    rotOffset: document.getElementById('rotOffset'),
    speedOffset: document.getElementById('speedOffset'),
    randomness: document.getElementById('randomness'),
    vanishingX: document.getElementById('vanishingX'),
    perspective: document.getElementById('perspective'),
    depthScale: document.getElementById('depthScale'),
    depthOpacity: document.getElementById('depthOpacity'),

    // Interactive
    followMouse: document.getElementById('followMouse'),
    maxAngle: document.getElementById('maxAngle'),
    damping: document.getElementById('damping'),
    reactStagger: document.getElementById('reactStagger'),

    // Labels
    valRotation: document.getElementById('val-rotation'),
    valStrokeWidth: document.getElementById('val-strokeWidth'),
    valPoleHeight: document.getElementById('val-poleHeight'),
    valBladeLength: document.getElementById('val-bladeLength'),
    valNacelleLength: document.getElementById('val-nacelleLength'),
    valNacelleHeight: document.getElementById('val-nacelleHeight'),
    valNacelleCurve: document.getElementById('val-nacelleCurve'),
    valScale: document.getElementById('val-scale'),
    valSpeed: document.getElementById('val-speed'),
    hexStrokeColor: document.getElementById('hex-strokeColor'),
    hexFillColor: document.getElementById('hex-fillColor'),

    valGridRows: document.getElementById('val-gridRows'),
    valGridCols: document.getElementById('val-gridCols'),
    valRowSpacing: document.getElementById('val-rowSpacing'),
    valColSpacing: document.getElementById('val-colSpacing'),
    valRotOffset: document.getElementById('val-rotOffset'),
    valSpeedOffset: document.getElementById('val-speedOffset'),
    valRandomness: document.getElementById('val-randomness'),
    valVanishingX: document.getElementById('val-vanishingX'),
    valPerspective: document.getElementById('val-perspective'),
    valDepthScale: document.getElementById('val-depthScale'),
    valDepthOpacity: document.getElementById('val-depthOpacity'),
    valMaxAngle: document.getElementById('val-maxAngle'),
    valDamping: document.getElementById('val-damping'),
    valReactStagger: document.getElementById('val-reactStagger'),


    toggleBtnRight: document.getElementById('toggle-controls-right'),
    toggleBtnLeft: document.getElementById('toggle-controls-left')
};

// State for Grid
const gridParams = {
    rows: 1,
    cols: 1,
    rowSpacing: 100,
    colSpacing: 200,
    rotOffset: 0,
    speedOffset: 0,
    randomness: 0,
    vanishingX: 0,
    perspective: 0.5,
    depthScale: 0.95,
    depthOpacity: 0.95,

    followMouse: false,
    maxAngle: 90,
    damping: 50,
    reactStagger: 0
};

// Store unique random seeds for each potential grid position
// Arrays of arrays: seeds[row][col]
const seeds = [];
// Store dynamic STATE for each turbine (current Head Rotation)
// states[row][col] = { currentHeadRotation: 0 }
const states = [];

function getSeed(r, c) {
    if (!seeds[r]) seeds[r] = [];
    if (seeds[r][c] === undefined) {
        seeds[r][c] = Math.random();
    }
    return seeds[r][c];
}

function getState(r, c) {
    if (!states[r]) states[r] = [];
    if (!states[r][c]) {
        // Initialize with default rotation
        const defaultYaw = (parseInt(ui.headRotation.value) * Math.PI) / 180;
        states[r][c] = { currentHeadRotation: defaultYaw };
    }
    return states[r][c];
}

// Mouse Tracking
const mouse = { x: 0, y: 0 };
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});


function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

function updateParams() {
    // Turbine Params
    turbine.updateParams({
        headRotation: parseInt(ui.headRotation.value),
        strokeWidth: parseInt(ui.strokeWidth.value),
        strokeColor: ui.strokeColor.value,
        fillColor: ui.fillColor.value,
        poleHeight: parseInt(ui.poleHeight.value),
        bladeLength: parseInt(ui.bladeLength.value),
        nacelleLength: parseInt(ui.nacelleLength.value),
        nacelleHeight: parseInt(ui.nacelleHeight.value),
        nacelleCurve: parseInt(ui.nacelleCurve.value),
        scale: parseFloat(ui.scale.value),
        speed: parseFloat(ui.windSpeed.value)
    });

    // Grid Params
    gridParams.rows = parseInt(ui.gridRows.value);
    gridParams.cols = parseInt(ui.gridCols.value);
    gridParams.rowSpacing = parseInt(ui.rowSpacing.value);
    gridParams.colSpacing = parseInt(ui.colSpacing.value);
    gridParams.rotOffset = parseInt(ui.rotOffset.value);
    gridParams.speedOffset = parseInt(ui.speedOffset.value);
    gridParams.randomness = parseInt(ui.randomness.value);
    gridParams.vanishingX = parseInt(ui.vanishingX.value);
    gridParams.perspective = parseFloat(ui.perspective.value);
    gridParams.depthScale = parseFloat(ui.depthScale.value);
    gridParams.depthOpacity = parseFloat(ui.depthOpacity.value);

    // Interactive Params
    gridParams.followMouse = ui.followMouse.checked;
    gridParams.maxAngle = parseInt(ui.maxAngle.value);
    gridParams.damping = parseInt(ui.damping.value);
    gridParams.reactStagger = parseInt(ui.reactStagger.value);

    // Update Labels (Turbine)
    ui.valRotation.textContent = ui.headRotation.value + '°';
    ui.valStrokeWidth.textContent = ui.strokeWidth.value + 'px';
    ui.valPoleHeight.textContent = ui.poleHeight.value;
    ui.valBladeLength.textContent = ui.bladeLength.value;
    ui.valNacelleLength.textContent = ui.nacelleLength.value;
    ui.valNacelleHeight.textContent = ui.nacelleHeight.value;
    ui.valNacelleCurve.textContent = ui.nacelleCurve.value + '%';
    ui.valScale.textContent = ui.scale.value;
    ui.valSpeed.textContent = ui.windSpeed.value;
    ui.hexStrokeColor.textContent = ui.strokeColor.value;
    ui.hexFillColor.textContent = ui.fillColor.value;

    // Update Labels (Grid)
    ui.valGridRows.textContent = ui.gridRows.value;
    ui.valGridCols.textContent = ui.gridCols.value;
    ui.valRowSpacing.textContent = ui.rowSpacing.value;
    ui.valColSpacing.textContent = ui.colSpacing.value;
    ui.valRotOffset.textContent = ui.rotOffset.value + '%';
    ui.valSpeedOffset.textContent = ui.speedOffset.value + '%';
    ui.valRandomness.textContent = ui.randomness.value;
    ui.valVanishingX.textContent = ui.vanishingX.value;
    ui.valPerspective.textContent = ui.perspective.value;
    ui.valDepthScale.textContent = ui.depthScale.value;
    ui.valDepthOpacity.textContent = ui.depthOpacity.value;

    // Interactive Labels
    ui.valMaxAngle.textContent = ui.maxAngle.value + '°';
    ui.valDamping.textContent = ui.damping.value;
    ui.valReactStagger.textContent = ui.reactStagger.value;
}

// Event Listeners
Object.values(ui).forEach(el => {
    if (el) {
        if (el.tagName === 'INPUT') {
            el.addEventListener('input', updateParams);
            el.addEventListener('change', updateParams); // For checkbox
        }
    }
});

// Toggle Logic
function setupToggle(btn, panelSelector) {
    let open = true;
    const panel = document.querySelector(panelSelector);
    if (!btn || !panel) return;

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();

        const groups = panel.querySelectorAll('.control-group');
        const header = panel.querySelectorAll('.header'); // get headers too if needed, but logic below hides 'control-group'
        // Need to handle the extra header in left panel

        if (open) {
            groups.forEach(g => g.style.display = 'none');
            // Hide the extra "Interactive" header if present
            const extraHeaders = panel.querySelectorAll('.header:not(:first-child)');
            extraHeaders.forEach(h => h.style.display = 'none');

            panel.style.width = 'auto'; // Shrink
            btn.textContent = '+';
        } else {
            groups.forEach(g => g.style.display = 'block');
            const extraHeaders = panel.querySelectorAll('.header:not(:first-child)');
            extraHeaders.forEach(h => h.style.display = 'flex');

            panel.style.width = '320px'; // Expand
            btn.textContent = '_';
        }
        open = !open;
    });
}

setupToggle(ui.toggleBtnRight, '.controls-right');
setupToggle(ui.toggleBtnLeft, '.controls-left');


// --- Helpers ---
function lerp(start, end, t) {
    return start * (1 - t) + end * t;
}

function clampAngle(angle, maxDeg) {
    // Normalise to -PI..PI
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;

    const maxRad = (maxDeg * Math.PI) / 180;
    if (angle > maxRad) return maxRad;
    if (angle < -maxRad) return -maxRad;
    return angle;
}


// --- Animation Loop ---

let lastTime = 0;
let globalBaseAngle = 0;

function animate(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    ctx.clearRect(0, 0, width, height);

    globalBaseAngle += turbine.params.speed * 0.005 * deltaTime;

    const startY = height - 50;
    const centerX = width / 2;
    const rf = gridParams.randomness / 100;

    // Pre-calculate manual rotation once per frame if not following mouse
    const manualYaw = (turbine.params.headRotation * Math.PI) / 180;

    for (let r = gridParams.rows - 1; r >= 0; r--) {
        const rowScale = Math.pow(gridParams.depthScale, r);
        const rowOpacity = Math.pow(gridParams.depthOpacity, r);

        // Calculate Y position
        // Pole base is at rowY.
        // We need the Hub position for angle calculation (approximate).
        const rowY = startY - (r * gridParams.rowSpacing);

        const rowXOffset = r * gridParams.vanishingX * (gridParams.rowSpacing / 100);

        const perspectiveFactor = gridParams.perspective;
        const effectiveScaleSpacing = 1.0 - (perspectiveFactor * (1.0 - rowScale));
        const currentRowColSpacing = gridParams.colSpacing * effectiveScaleSpacing;

        const cols = gridParams.cols;
        const xStart = centerX + rowXOffset - ((cols - 1) * currentRowColSpacing) / 2;

        for (let c = 0; c < cols; c++) {
            const x = xStart + (c * currentRowColSpacing);
            const y = rowY;

            const seed = getSeed(r, c);

            // --- Head Rotation Logic ---
            let currentHeadRot = manualYaw;

            if (gridParams.followMouse) {
                const state = getState(r, c);

                // Calculate Target Angle (Towards Mouse)
                // Turbine hub is approx at (x, y - poleHeight*scale)
                const hubY = y - (turbine.params.poleHeight * rowScale);

                const dx = mouse.x - x;
                const dy = mouse.y - hubY;

                // atan2(dy, dx) gives angle from X-axis (Right).
                // Our reference 0 is "FrontCon" (usually South? or Right?)
                // WindTurbine 0 deg = Face Front (South).
                // 90 deg = Face Right (East).
                // atan2 returns ang for Right = 0, Down = 90, Up = -90.

                // So if mouse is Right of turbine (dx > 0, dy = 0), atan2 = 0.
                // Turbine should look Right (90 deg).
                // -> target = atan2 + 90deg?

                let targetAngle = Math.atan2(dy, dx) + (Math.PI / 2);

                // Clamp limits (Relative to Front 0)
                // We clamp the deviation from 0.
                targetAngle = clampAngle(targetAngle, gridParams.maxAngle);

                // Damping
                // Base Damping inverse: 1 = fast, 100 = slow
                // ui.damping value (1..100)
                // lerp factor = 0.1 / (damping/10) ?? 
                // Let's say at 50, factor is 0.05. At 1, factor is 0.5. At 100, factor is 0.005.
                // Simple formula: factor = 2 / (damping + 1)

                let dampVal = gridParams.damping;
                // Apply Stagger
                // Stagger means some are slower/faster to react.
                // reactStagger (0..100).
                // Modify dampVal by random seed.
                // e.g. dampVal += (seed - 0.5) * stagger * 2

                const staggerAmt = (seed - 0.5) * 2 * gridParams.reactStagger;
                dampVal += staggerAmt;
                if (dampVal < 1) dampVal = 1;

                const lerpFactor = 5 / (dampVal + 1); // Approx tuning

                // Smoothly interpolate current angle towards target
                // Handle wrap-around for lerp? 
                // Since we clamp to +/- 180 (Front), wrap-around isn't a huge issue unless MaxAngle > 180.

                state.currentHeadRotation = lerp(state.currentHeadRotation, targetAngle, lerpFactor);
                currentHeadRot = state.currentHeadRotation;
            }

            // --- Blade Logic ---
            const staticOffset = (gridParams.rotOffset / 100) * Math.PI * 2 * seed * rf;
            const speedVar = (gridParams.speedOffset / 100) * (seed - 0.5) * 2 * rf;
            const finalSpeedMult = 1.0 + speedVar;
            const currentBladeAngle = (globalBaseAngle * finalSpeedMult) + staticOffset;

            turbine.draw(x, y, rowScale, rowOpacity, currentBladeAngle, currentHeadRot);
        }
    }

    requestAnimationFrame(animate);
}

// Init
window.addEventListener('resize', resize);
resize();
updateParams(); // Force initial read
requestAnimationFrame(animate);
