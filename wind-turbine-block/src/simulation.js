export class WindTurbine {
    constructor(ctx, params) {
        this.ctx = ctx;
        this.params = params;
    }

    updateParams(newParams) {
        this.params = { ...this.params, ...newParams };
    }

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
            scale
        } = this.params;

        const finalScale = scale * scaleOverride;

        let yawRad;
        if (headRotationOverride !== null) {
            yawRad = headRotationOverride;
        } else {
            yawRad = (headRotation * Math.PI) / 180;
        }

        const bladeProjection = Math.cos(yawRad);

        this.ctx.save();
        this.ctx.globalAlpha = opacity;

        this.ctx.lineWidth = strokeWidth;
        this.ctx.strokeStyle = strokeColor;
        this.ctx.fillStyle = fillColor;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        this.ctx.translate(x, y);
        this.ctx.scale(finalScale, finalScale);

        // Pole
        this.drawPole(poleHeight);
        this.ctx.translate(0, -poleHeight);

        // Head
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
        if (this.params.fillColor !== 'transparent') this.ctx.fill();
        this.ctx.stroke();
    }

    drawNacelle(yawRad, length, height, curvePercent) {
        const sinYaw = Math.sin(yawRad);
        const cosYaw = Math.cos(yawRad);
        const w = length / 2;
        const h = height / 2;
        const curveFactor = curvePercent / 100;

        this.ctx.save();
        this.ctx.scale(sinYaw, 1);
        this.ctx.beginPath();
        const verticalBulge = h * 0.5 * curveFactor;
        this.ctx.moveTo(-w, -h);
        this.ctx.quadraticCurveTo(0, -h - verticalBulge, w, -h);
        this.ctx.lineTo(w, h);
        this.ctx.quadraticCurveTo(0, h + verticalBulge, -w, h);
        const cpOffset = h * 0.6 * curveFactor;
        this.ctx.bezierCurveTo(-w - cpOffset, h, -w - cpOffset, -h, -w, -h);
        this.ctx.closePath();
        if (this.params.fillColor !== 'transparent') this.ctx.fill();
        this.ctx.stroke();
        this.ctx.restore();

        const capX = sinYaw * w;
        this.ctx.save();
        this.ctx.translate(capX, 0);
        this.ctx.scale(Math.abs(cosYaw), 1);
        this.ctx.beginPath();
        this.ctx.arc(0, 0, h, 0, Math.PI * 2);
        if (this.params.fillColor !== 'transparent') this.ctx.fill();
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
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 6, 0, Math.PI * 2);
        if (this.params.fillColor !== 'transparent') this.ctx.fill();
        this.ctx.stroke();
        this.ctx.restore();
    }

    drawSingleBlade(length) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.bezierCurveTo(2, -length * 0.1, 4, -length * 0.5, 0, -length);
        this.ctx.bezierCurveTo(-2, -length * 0.6, -26, -length * 0.25, 0, 0);
        if (this.params.fillColor !== 'transparent') this.ctx.fill();
        this.ctx.stroke();
    }
}

export function createTurbineManager(canvas, initialParams) {
    if (!canvas) return null;

    let params = { ...initialParams };
    const ctx = canvas.getContext('2d');
    const turbine = new WindTurbine(ctx, params);

    // Scaling
    let width, height;

    function resize() {
        if (!canvas.parentElement) return;
        const rect = canvas.parentElement.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const dpr = window.devicePixelRatio || 1;

        // Avoid 0 size
        if (width === 0 || height === 0) return;

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.resetTransform();
        ctx.scale(dpr, dpr);
    }

    // Resize Observer
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) {
        ro.observe(canvas.parentElement);
        resize(); // Initial
    }

    // State
    const seeds = [];
    const states = [];
    let mouse = { x: 0, y: 0 };

    // Mouse listener logic 
    // We'll use a local handler for the element's container or window depending on need.
    // BUT since we extracted this, let's look at how view.js did it. 
    // It used a global `_windTurbineMouse` for shared tracking.

    if (typeof window !== 'undefined') {
        if (!window._windTurbineMouse) {
            window._windTurbineMouse = { x: 0, y: 0 };
            window.addEventListener('mousemove', (e) => {
                window._windTurbineMouse.x = e.clientX;
                window._windTurbineMouse.y = e.clientY;
            });
        }
        mouse = window._windTurbineMouse;
    }

    function getSeed(r, c) {
        if (!seeds[r]) seeds[r] = [];
        if (seeds[r][c] === undefined) seeds[r][c] = Math.random();
        return seeds[r][c];
    }

    function getState(r, c) {
        if (!states[r]) states[r] = [];
        if (!states[r][c]) {
            const defaultYaw = (params.headRotation * Math.PI) / 180;
            states[r][c] = { currentHeadRotation: defaultYaw };
        }
        return states[r][c];
    }

    function clampAngle(angle, maxDeg) {
        while (angle > Math.PI) angle -= Math.PI * 2;
        while (angle < -Math.PI) angle += Math.PI * 2;
        const maxRad = (maxDeg * Math.PI) / 180;
        if (angle > maxRad) return maxRad;
        if (angle < -maxRad) return -maxRad;
        return angle;
    }

    function lerp(start, end, t) {
        return start * (1 - t) + end * t;
    }

    let animationFrameId;
    let lastTime = 0;
    let globalBaseAngle = 0;
    let isVisible = true; // Default to true, updated by observer

    function animate(timestamp) {
        if (!isVisible) return;

        const deltaTime = timestamp - lastTime;
        lastTime = timestamp;

        // Skip massive time jumps (e.g. tab switching or resuming)
        if (deltaTime > 100) {
            // Just use a standard frame time to avoid physics explosion
            animationFrameId = requestAnimationFrame(animate);
            return;
        }

        if (!width || !height) {
            animationFrameId = requestAnimationFrame(animate);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        // Update local params reference
        turbine.updateParams(params);

        globalBaseAngle += params.windSpeed * 0.005 * deltaTime;

        // Grid Logic
        const startY = height - 50;
        const centerX = width / 2;
        const rf = params.randomness / 100;
        const manualYaw = (params.headRotation * Math.PI) / 180;

        for (let r = params.gridRows - 1; r >= 0; r--) {
            const rowScale = Math.pow(params.depthScale, r);
            const rowOpacity = Math.pow(params.depthOpacity, r);
            const rowY = startY - (r * params.rowSpacing);
            const rowXOffset = r * params.vanishingX * (params.rowSpacing / 100);

            const perspectiveFactor = params.perspective;
            const effectiveScaleSpacing = 1.0 - (perspectiveFactor * (1.0 - rowScale));
            const currentRowColSpacing = params.colSpacing * effectiveScaleSpacing;

            const cols = params.gridCols;
            const xStart = centerX + rowXOffset - ((cols - 1) * currentRowColSpacing) / 2;

            for (let c = 0; c < cols; c++) {
                const x = xStart + (c * currentRowColSpacing);
                const y = rowY;
                const seed = getSeed(r, c);

                let currentHeadRot = manualYaw;
                if (params.followMouse) {
                    const state = getState(r, c);
                    const rect = canvas.getBoundingClientRect();
                    const mouseRelX = mouse.x - rect.left;
                    const mouseRelY = mouse.y - rect.top;

                    // The turbine pivot is at (x, y - poleHeight*scale)
                    const hubY = y - (params.poleHeight * rowScale);

                    const dx = mouseRelX - x;
                    const dy = mouseRelY - hubY;
                    let targetAngle = Math.atan2(dy, dx) + (Math.PI / 2);

                    targetAngle = clampAngle(targetAngle, params.maxAngle);

                    let dampVal = params.damping;
                    const staggerAmt = (seed - 0.5) * 2 * params.reactStagger;
                    dampVal += staggerAmt;
                    if (dampVal < 1) dampVal = 1;

                    const lerpFactor = 5 / (dampVal + 1);
                    state.currentHeadRotation = lerp(state.currentHeadRotation, targetAngle, lerpFactor);
                    currentHeadRot = state.currentHeadRotation;
                } else {
                    // Smooth return or snap? Snap for now as found in original Code
                    if (states[r] && states[r][c]) {
                        states[r][c].currentHeadRotation = manualYaw;
                    }
                }

                const staticOffset = (params.rotOffset / 100) * Math.PI * 2 * seed * rf;
                const speedVar = (params.speedOffset / 100) * (seed - 0.5) * 2 * rf;
                const finalSpeedMult = 1.0 + speedVar;
                const currentBladeAngle = (globalBaseAngle * finalSpeedMult) + staticOffset;

                turbine.draw(x, y, rowScale, rowOpacity, currentBladeAngle, currentHeadRot);
            }
        }

        animationFrameId = requestAnimationFrame(animate);
    }

    // Intersection Observer for performance
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (!isVisible) {
                    isVisible = true;
                    lastTime = performance.now(); // Reset time
                    animationFrameId = requestAnimationFrame(animate);
                }
            } else {
                isVisible = false;
                cancelAnimationFrame(animationFrameId);
            }
        });
    }, { threshold: 0 });

    if (canvas) observer.observe(canvas);

    // Initial Start (Observer will handle the rest, but we start it once to be safe if already visible)
    // Actually, trust the observer to fire initially.
    // But standard practice: start usually, let observer stop it.
    // However, if we start it here, and observer fires "intersecting" immediately, we might double up if not careful.
    // But we check `!isVisible` before starting in observer... wait, initial `isVisible` is true.
    // If we start here, and then observer callback fires with isIntersecting=true, it won't restart because isVisible is true.
    // If observer fires isIntersecting=false, it stops it.
    // So starting here is fine.
    lastTime = performance.now();
    animationFrameId = requestAnimationFrame(animate);

    return {
        update(newParams) {
            params = { ...params, ...newParams };
        },
        destroy() {
            cancelAnimationFrame(animationFrameId);
            ro.disconnect();
            observer.disconnect();
        }
    };
}
