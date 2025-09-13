// Willowcraft 3D Game Engine (Roblox-like)
// Supports user-generated games, JavaScript scripting, and 3D scenes

export class GameEngine {
  constructor() {
    this.scene = new Scene();
    this.objects = this.scene.objects;
  }
  addObject(obj) {
    this.scene.addObject(obj);
  }
  update() {
    this.scene.update();
  }
}

// Basic 3D Scene Graph
class Scene {
  constructor() {
    this.objects = [];
  }
  addObject(obj) {
    this.objects.push(obj);
  }
  update() {
    this.objects.forEach(obj => obj.update && obj.update());
  }
}

// Example 3D Object Types
export class Part {
  constructor({ position = [0,0,0], size = [1,1,1], color = '#fff', velocity = [0,0,0], mass = 1, affectedByGravity = true, script = null } = {}) {
    this.position = position;
    this.size = size;
    this.color = color;
    this.velocity = velocity;
    this.mass = mass;
    this.affectedByGravity = affectedByGravity;
    this.script = script; // User-defined script function
  }
  update() {
    // Basic physics: gravity and velocity
    if (this.affectedByGravity) {
      this.velocity[1] -= 9.81 * 0.016; // gravity, assuming 60fps
    }
    for (let i = 0; i < 3; i++) {
      this.position[i] += this.velocity[i] * 0.016;
    }
    // Simple ground collision (y=0)
    if (this.position[1] < 0) {
      this.position[1] = 0;
      this.velocity[1] = 0;
    }
    // Run user script if present
    if (typeof this.script === 'function') {
      try {
        this.script(this);
      } catch (e) {
        console.error('Script error:', e);
      }
    }
    // Future: Add collision detection with other parts
  }
}

export class Model {
  constructor(parts = [], script = null) {
    this.parts = parts;
    this.script = script; // User-defined script function
  }
  update() {
    this.parts.forEach(part => part.update && part.update());
    // Run user script if present
    if (typeof this.script === 'function') {
      try {
        this.script(this);
      } catch (e) {
        console.error('Script error:', e);
      }
    }
  }
}

// Placeholder for future 3D rendering integration (e.g., Three.js)
// Future: Add Camera, Lighting, Physics, Scripting, Multiplayer, etc.
