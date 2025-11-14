# Wormhole Journey - Time Travel Experience

An immersive 3D scrolling experience that simulates traveling through a cosmic wormhole with time-travel and cosmic motion themes.

## 🌌 Features

### Core Experience
- **3D Wormhole Tunnel**: Dynamic tunnel that stretches and rotates as you scroll
- **Animated Light Streaks**: Flowing light trails that accelerate with scroll speed
- **Particle Field**: 2000+ cosmic particles creating depth and immersion
- **Hologram Milestones**: Floating panels that appear at key journey points
- **Depth Blur Effects**: Progressive blur and fade-in animations

### Visual Design
- **Deep Navy (#0A0F2C)**: Background space color
- **Cosmic Teal (#00FFE1)**: Primary accent and energy color
- **Magenta Light Trails (#FF00A6)**: Secondary accent for light effects
- **Star White (#F8F8F8)**: Text and particle highlights

### Interactive Elements
- **Scroll-Controlled Journey**: Scroll to travel through the wormhole
- **Dynamic HUD**: Real-time temporal coordinates and warp velocity
- **Custom Cosmic Cursor**: Glowing cursor with blend effects
- **Responsive Milestones**: Hologram panels that fade in/out based on progress

### Audio Experience
- **Cosmic Ambient Drone**: Deep space atmosphere
- **Dynamic Warp Sound**: Frequency increases with scroll speed
- **Spatial Audio Effects**: Immersive soundscape using Tone.js

## 🚀 How to Experience

1. **Open**: Navigate to `wormhole-journey.html`
2. **Scroll**: Use mouse wheel or scroll to travel through the wormhole
3. **Observe**: Watch the tunnel stretch, rotate, and light streaks accelerate
4. **Milestones**: Notice hologram panels appearing at key journey points
5. **Audio**: Enable audio for full immersive experience

## 🛠 Technical Implementation

### 3D Graphics (Three.js)
- **Tunnel Geometry**: 50 torus segments with dynamic positioning
- **Shader Materials**: Custom vertex/fragment shaders for energy effects
- **Particle System**: BufferGeometry with 2000 animated particles
- **Light Streaks**: 100 cylindrical light trails with physics
- **Camera Animation**: Dynamic positioning and depth effects

### Scroll Physics
- **Progress Tracking**: Normalized scroll position (0-1)
- **Tunnel Stretching**: Dynamic Z-position scaling
- **Rotation Control**: Continuous tunnel rotation based on scroll
- **Speed Simulation**: Accelerating particle and streak movement

### Visual Effects
- **Depth Fog**: Progressive fade-out for distant objects
- **Opacity Animation**: Dynamic transparency based on distance
- **Color Interpolation**: Smooth transitions between cosmic colors
- **Blur Simulation**: Depth-based opacity and scale effects

## 📁 File Structure

```
wormhole-journey.html     # Main experience page
js/wormhole-journey.js    # Core 3D logic and interactions
```

## 🎯 Milestones

1. **DEPARTURE** - Beginning temporal journey
2. **QUANTUM FLUX** - Entering spacetime distortion  
3. **TIME DILATION** - Experiencing temporal shift
4. **COSMIC NEXUS** - Approaching dimensional gateway
5. **DESTINATION** - Arrival at temporal coordinates

## 🌟 Performance

- **60 FPS Target**: Optimized for smooth scrolling
- **Efficient Rendering**: LOD and culling for distant objects
- **Memory Management**: Proper cleanup and resource handling
- **Responsive Design**: Adapts to different screen sizes

## 🎵 Audio Features

- **Spatial Audio**: 3D positioned sound effects
- **Dynamic Frequency**: Audio responds to scroll speed
- **Ambient Layers**: Multiple audio tracks for depth
- **Graceful Degradation**: Works without audio if needed

---

*Experience the flow of time and space through an infinite cosmic wormhole*
