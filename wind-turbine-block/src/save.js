import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

export default function Save({ attributes }) {
    // Generate the JSON data for the VIEW script to read
    const blockData = JSON.stringify(attributes);

    const {
        backgroundColor,
        blockHeight,
        useAspectRatio,
        aspectRatio
    } = attributes;

    const style = {
        position: 'relative',
        backgroundColor: backgroundColor,
        overflow: 'hidden'
    };

    if (useAspectRatio) {
        style.aspectRatio = aspectRatio;
    } else {
        style.height = `${blockHeight}px`;
    }

    return (
        <div {...useBlockProps.save({ style })}>
            {/* The Canvas. View script will target this by class and read the data attribute */}
            <canvas
                className="wind-turbine-bg-canvas"
                data-settings={blockData}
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

            {/* Inner Content on top */}
            <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
                <InnerBlocks.Content />
            </div>
        </div>
    );
}
