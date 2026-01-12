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
        // Removed internal strict state for angle, now passed in or managed externally for grid
    }

    updateParams(newParams) {
        this.params = { ...this.params, ...newParams };
    }

    // angleOverride: Specific angle for this instance (in radians)
    // scaleOverride: Multiplier for this specific instance (perspective)
    // opacity: Opacity for depth fog
    draw(x, y, scaleOverride = 1.0, opacity = 1.0, angleOverride = 0) {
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

        const yawRad = (headRotation * Math.PI) / 180;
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
    rotOffset: document.getElementById('rotOffset'), // New
    speedOffset: document.getElementById('speedOffset'), // New
    randomness: document.getElementById('randomness'), // New
    vanishingX: document.getElementById('vanishingX'),
    perspective: document.getElementById('perspective'),
    depthScale: document.getElementById('depthScale'),
    depthOpacity: document.getElementById('depthOpacity'),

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
    valRotOffset: document.getElementById('val-rotOffset'), // New
    valSpeedOffset: document.getElementById('val-speedOffset'), // New
    valRandomness: document.getElementById('val-randomness'), // New
    valVanishingX: document.getElementById('val-vanishingX'),
    valPerspective: document.getElementById('val-perspective'),
    valDepthScale: document.getElementById('val-depthScale'),
    valDepthOpacity: document.getElementById('val-depthOpacity'),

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
    depthOpacity: 0.95
};

// Store unique random seeds for each potential grid position
// Arrays of arrays: seeds[row][col]
const seeds = [];
function getSeed(r, c) {
    if (!seeds[r]) seeds[r] = [];
    if (seeds[r][c] === undefined) {
        seeds[r][c] = Math.random();
    }
    return seeds[r][c];
}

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
}

// Event Listeners
Object.values(ui).forEach(el => {
    if (el && (el.tagName === 'INPUT')) {
        el.addEventListener('input', updateParams);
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

        if (open) {
            groups.forEach(g => g.style.display = 'none');
            panel.style.width = 'auto'; // Shrink
            btn.textContent = '+';
        } else {
            groups.forEach(g => g.style.display = 'block');
            panel.style.width = '320px'; // Expand
            btn.textContent = '_';
        }
        open = !open;
    });
}

setupToggle(ui.toggleBtnRight, '.controls-right');
setupToggle(ui.toggleBtnLeft, '.controls-left');


// --- Animation Loop ---

let lastTime = 0;
// We need a global time accumulator because speeds vary per turbine now
// Actually, easier: global accumulated time, and each turbine multiplies it?
// No, that changes frequency.
// Let's accumulate a base angle.
let globalBaseAngle = 0;

function animate(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    ctx.clearRect(0, 0, width, height);

    // Update global base angle
    // Base speed factor: 0.005
    globalBaseAngle += turbine.params.speed * 0.005 * deltaTime;

    // Grid Params Helpers
    const startY = height - 50;
    const centerX = width / 2;

    // Random Factors (0..1)
    // randomness controls the *magnitude* of the offsets applied
    const rf = gridParams.randomness / 100;

    for (let r = gridParams.rows - 1; r >= 0; r--) {
        const rowScale = Math.pow(gridParams.depthScale, r);
        const rowOpacity = Math.pow(gridParams.depthOpacity, r);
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

            // Unique seed for this turbine position
            const seed = getSeed(r, c);

            // Calculate Unique Angle
            // 1. Rotation Offset (Static shift)
            // rotOffset is %. 100% = 360deg.
            // variance = (seed - 0.5) * 2 or just seed?
            // "Offset of turn position" implies a phase shift.
            // Let's use seed * rotOffset * randomness.
            // Max offset = 2PI
            const staticOffset = (gridParams.rotOffset / 100) * Math.PI * 2 * seed * rf; // Adjusted by Randomness Factor

            // 2. Speed Offset (Dynamic multiplier)
            // speedOffset is %.
            // multiplier = 1.0 + (speedOffset/100 * seed * rf)
            // wait, user might want slower too?
            // Let's make it +/- offset based on seed.
            // seed (0..1) -> (seed - 0.5) * 2 -> (-1..1)
            const speedVar = (gridParams.speedOffset / 100) * (seed - 0.5) * 2 * rf;
            const finalSpeedMult = 1.0 + speedVar;

            // Current Angle = (GlobalBase * SpeedMult) + StaticOffset
            const currentAngle = (globalBaseAngle * finalSpeedMult) + staticOffset;

            turbine.draw(x, y, rowScale, rowOpacity, currentAngle);
        }
    }

    requestAnimationFrame(animate);
}

// Init
window.addEventListener('resize', resize);
resize();
updateParams(); // Force initial read
requestAnimationFrame(animate);
