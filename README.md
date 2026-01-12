# Windkraftpark

A customizable, interactive wind turbine farm simulation built with HTML5 Canvas and vanilla JavaScript.

## Features

- **Interactive Settings Panels**: Two control panels (left and right) to tweet every aspect of the simulation.
- **Grid System**: Create a wind farm with configurable rows and columns.
- **3D Perspective**: Adjust perspective, depth scaling, and vanishing points to create a realistic depth effect.
- **Atmospheric Effects**: Depth-based opacity (fog) to enhance the sense of distance.
- **Customizable Turbines**: Control turbine height, blade length, colors, nacelle shape, and rotation speed.
- **Randomization**: Apply random offsets to rotation and speed to create a natural, non-uniform look.

## Usage

1. Open `index.html` in your web browser.
2. Use the **Left Panel** to configure the grid layout (Rows, Cols, Spacing, Perspective).
3. Use the **Right Panel** to configure individual turbine properties (Speed, Dimensions, Colors).

## Controls

### Left Panel (Grid)
- **Rows / Cols**: Number of turbines.
- **Row / Col Spacing**: Distance between turbines.
- **Vanishing X**: Horizontal perspective skew.
- **Perspective**: vanishing point intensity.
- **Depth Scale / Opacity**: Visual cues for distance.
- **Offsets**: Add randomness to start angle and rotation speed.

### Right Panel (Turbine)
- **Head Rotation**: Manual yaw control.
- **Dimensions**: Pole height, blade length, nacelle size.
- **Colors**: Stroke and fill colors.
- **Wind Speed**: Global rotation speed base.

## License

MIT
