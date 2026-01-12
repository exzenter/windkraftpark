/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { InspectorControls, InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl, ColorPalette, BaseControl, SelectControl } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';
import { createTurbineManager } from './simulation';

export default function Edit({ attributes, setAttributes }) {
    const {
        backgroundColor,
        gridRows, gridCols,
        rowSpacing, colSpacing,
        vanishingX, perspective,
        depthScale, depthOpacity,
        headRotation, strokeWidth,
        strokeColor, fillColor,
        poleHeight, bladeLength,
        nacelleLength, nacelleHeight, nacelleCurve,
        scale, windSpeed,
        rotOffset, speedOffset, randomness,
        followMouse, maxAngle, damping, reactStagger,
        blockHeight, useAspectRatio, aspectRatio
    } = attributes;

    const canvasRef = useRef(null);
    const managerRef = useRef(null);

    // Initialize Simulation
    useEffect(() => {
        if (canvasRef.current) {
            managerRef.current = createTurbineManager(canvasRef.current, attributes);
        }
        return () => {
            if (managerRef.current) {
                managerRef.current.destroy();
                managerRef.current = null;
            }
        };
    }, []);

    // Update Simulation when attributes change
    useEffect(() => {
        if (managerRef.current) {
            managerRef.current.update(attributes);
        }
    }, [attributes]);

    // Dimensions Style
    const containerStyle = {
        position: 'relative',
        backgroundColor: backgroundColor,
        overflow: 'hidden',
        width: '100%'
    };

    if (useAspectRatio) {
        containerStyle.aspectRatio = aspectRatio;
    } else {
        containerStyle.height = `${blockHeight}px`;
    }

    const blockProps = useBlockProps({
        style: containerStyle
    });

    const updateAttr = (key, val) => setAttributes({ [key]: val });

    const aspectOptions = [
        { label: '16:9', value: 1.777 },
        { label: '4:3', value: 1.333 },
        { label: '1:1', value: 1.0 },
        { label: '21:9', value: 2.333 },
        { label: '9:16', value: 0.5625 },
        { label: 'Custom', value: 0 } // Handler logic needed
    ];

    return (
        <div {...blockProps}>
            <canvas
                ref={canvasRef}
                className="wind-turbine-canvas-preview"
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0,
                    pointerEvents: 'none'
                }}
            />

            <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
                <InnerBlocks />
            </div>

            <InspectorControls>
                <PanelBody title={__('Dimensions', 'wind-turbine-block')}>
                    <ToggleControl
                        label={__('Use Aspect Ratio', 'wind-turbine-block')}
                        checked={useAspectRatio}
                        onChange={(v) => updateAttr('useAspectRatio', v)}
                    />

                    {!useAspectRatio && (
                        <RangeControl
                            label={__('Height (px)', 'wind-turbine-block')}
                            value={blockHeight}
                            onChange={(v) => updateAttr('blockHeight', v)}
                            min={100} max={1200} step={10}
                        />
                    )}

                    {useAspectRatio && (
                        <>
                            <SelectControl
                                label={__('Preset Ratio', 'wind-turbine-block')}
                                value={aspectOptions.find(o => Math.abs(o.value - aspectRatio) < 0.01)?.value || 0}
                                options={aspectOptions}
                                onChange={(v) => {
                                    const val = parseFloat(v);
                                    if (val !== 0) updateAttr('aspectRatio', val);
                                }}
                            />
                            <RangeControl
                                label={__('Custom Ratio Value', 'wind-turbine-block')}
                                value={aspectRatio}
                                onChange={(v) => updateAttr('aspectRatio', v)}
                                min={0.5} max={3.0} step={0.01}
                            />
                        </>
                    )}
                </PanelBody>

                <PanelBody title={__('Grid Layout', 'wind-turbine-block')}>
                    <RangeControl
                        label={__('Rows (Depth)', 'wind-turbine-block')}
                        value={gridRows}
                        onChange={(v) => updateAttr('gridRows', v)}
                        min={1} max={20}
                    />
                    <RangeControl
                        label={__('Cols (Width)', 'wind-turbine-block')}
                        value={gridCols}
                        onChange={(v) => updateAttr('gridCols', v)}
                        min={1} max={10}
                    />
                    <RangeControl
                        label={__('Row Spacing', 'wind-turbine-block')}
                        value={rowSpacing}
                        onChange={(v) => updateAttr('rowSpacing', v)}
                        min={0} max={500}
                    />
                    <RangeControl
                        label={__('Col Spacing', 'wind-turbine-block')}
                        value={colSpacing}
                        onChange={(v) => updateAttr('colSpacing', v)}
                        min={50} max={500}
                    />
                    <RangeControl
                        label={__('Vanishing X (Skew)', 'wind-turbine-block')}
                        value={vanishingX}
                        onChange={(v) => updateAttr('vanishingX', v)}
                        min={-300} max={300}
                    />
                    <RangeControl
                        label={__('Perspective', 'wind-turbine-block')}
                        value={perspective}
                        onChange={(v) => updateAttr('perspective', v)}
                        min={0} max={1} step={0.01}
                    />
                    <RangeControl
                        label={__('Depth Scale', 'wind-turbine-block')}
                        value={depthScale}
                        onChange={(v) => updateAttr('depthScale', v)}
                        min={0.5} max={1} step={0.01}
                    />
                    <RangeControl
                        label={__('Depth Opacity', 'wind-turbine-block')}
                        value={depthOpacity}
                        onChange={(v) => updateAttr('depthOpacity', v)}
                        min={0.5} max={1} step={0.01}
                    />
                </PanelBody>

                <PanelBody title={__('Turbine Settings', 'wind-turbine-block')} initialOpen={false}>
                    <RangeControl
                        label={__('Head Rotation', 'wind-turbine-block')}
                        value={headRotation}
                        onChange={(v) => updateAttr('headRotation', v)}
                        min={0} max={360}
                    />
                    <RangeControl
                        label={__('Stroke Width', 'wind-turbine-block')}
                        value={strokeWidth}
                        onChange={(v) => updateAttr('strokeWidth', v)}
                        min={0} max={10}
                    />
                    <BaseControl label={__('Stroke Color', 'wind-turbine-block')}>
                        <ColorPalette
                            value={strokeColor}
                            onChange={(v) => updateAttr('strokeColor', v)}
                        />
                    </BaseControl>
                    <BaseControl label={__('Fill Color', 'wind-turbine-block')}>
                        <ColorPalette
                            value={fillColor}
                            onChange={(v) => updateAttr('fillColor', v)}
                        />
                    </BaseControl>
                    <RangeControl
                        label={__('Pole Height', 'wind-turbine-block')}
                        value={poleHeight}
                        onChange={(v) => updateAttr('poleHeight', v)}
                        min={50} max={800}
                    />
                    <RangeControl
                        label={__('Blade Length', 'wind-turbine-block')}
                        value={bladeLength}
                        onChange={(v) => updateAttr('bladeLength', v)}
                        min={50} max={500}
                    />
                    <RangeControl
                        label={__('Nacelle Height', 'wind-turbine-block')}
                        value={nacelleHeight}
                        onChange={(v) => updateAttr('nacelleHeight', v)}
                        min={10} max={100}
                    />
                    <RangeControl
                        label={__('Nacelle Length', 'wind-turbine-block')}
                        value={nacelleLength}
                        onChange={(v) => updateAttr('nacelleLength', v)}
                        min={30} max={200}
                    />
                    <RangeControl
                        label={__('Nacelle Curve', 'wind-turbine-block')}
                        value={nacelleCurve}
                        onChange={(v) => updateAttr('nacelleCurve', v)}
                        min={0} max={100}
                    />
                    <RangeControl
                        label={__('Scale', 'wind-turbine-block')}
                        value={scale}
                        onChange={(v) => updateAttr('scale', v)}
                        min={0.1} max={2.0} step={0.1}
                    />
                    <RangeControl
                        label={__('Wind Speed', 'wind-turbine-block')}
                        value={windSpeed}
                        onChange={(v) => updateAttr('windSpeed', v)}
                        min={0.01} max={1.0} step={0.01}
                    />
                </PanelBody>

                <PanelBody title={__('Animation Offsets', 'wind-turbine-block')} initialOpen={false}>
                    <RangeControl
                        label={__('Rotation Offset %', 'wind-turbine-block')}
                        value={rotOffset}
                        onChange={(v) => updateAttr('rotOffset', v)}
                        min={0} max={100}
                    />
                    <RangeControl
                        label={__('Speed Offset %', 'wind-turbine-block')}
                        value={speedOffset}
                        onChange={(v) => updateAttr('speedOffset', v)}
                        min={0} max={100}
                    />
                    <RangeControl
                        label={__('Random Randomness', 'wind-turbine-block')}
                        value={randomness}
                        onChange={(v) => updateAttr('randomness', v)}
                        min={0} max={100}
                    />
                </PanelBody>

                <PanelBody title={__('Interactivity', 'wind-turbine-block')} initialOpen={false}>
                    <ToggleControl
                        label={__('Follow Mouse', 'wind-turbine-block')}
                        checked={followMouse}
                        onChange={(v) => updateAttr('followMouse', v)}
                    />
                    <RangeControl
                        label={__('Max Angle', 'wind-turbine-block')}
                        value={maxAngle}
                        onChange={(v) => updateAttr('maxAngle', v)}
                        min={0} max={180}
                    />
                    <RangeControl
                        label={__('Damping', 'wind-turbine-block')}
                        value={damping}
                        onChange={(v) => updateAttr('damping', v)}
                        min={1} max={1000}
                    />
                    <RangeControl
                        label={__('React Stagger', 'wind-turbine-block')}
                        value={reactStagger}
                        onChange={(v) => updateAttr('reactStagger', v)}
                        min={0} max={100}
                    />
                </PanelBody>

                <PanelBody title={__('Block Settings', 'wind-turbine-block')}>
                    <BaseControl label={__('Background Color', 'wind-turbine-block')}>
                        <ColorPalette
                            value={backgroundColor}
                            onChange={(v) => updateAttr('backgroundColor', v)}
                        />
                    </BaseControl>
                </PanelBody>
            </InspectorControls>
        </div>
    );
}
