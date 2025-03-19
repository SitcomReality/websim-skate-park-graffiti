import * as THREE from 'three';
import Config from './config.js';

export class PlayerController {
  constructor(camera, controls, scene) {
    this.camera = camera;
    this.controls = controls;
    this.scene = scene;
    
    // Player state
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.moveForward = false;
    this.moveBackward = false;
    this.moveLeft = false;
    this.moveRight = false;
    this.canJump = true;
    this.prevTime = performance.now(); // Initialize prevTime to prevent NaN on first update
    
    // Lock/unlock pointer controls
    document.getElementById('game-container').addEventListener('click', () => {
      this.controls.lock();
    });
    
    this.controls.addEventListener('lock', () => {
      this.setupControlsEvents();
    });
    
    this.controls.addEventListener('unlock', () => {
      this.removeControlsEvents();
    });
  }
  
  setupControlsEvents() {
    document.addEventListener('keydown', this.onKeyDown.bind(this));
    document.addEventListener('keyup', this.onKeyUp.bind(this));
  }
  
  removeControlsEvents() {
    document.removeEventListener('keydown', this.onKeyDown.bind(this));
    document.removeEventListener('keyup', this.onKeyUp.bind(this));
  }
  
  onKeyDown(event) {
    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveForward = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.moveLeft = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.moveBackward = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.moveRight = true;
        break;
      case 'Space':
        if (this.canJump) {
          this.velocity.y = Config.PLAYER.JUMP_FORCE;
          this.canJump = false;
        }
        break;
    }
  }
  
  onKeyUp(event) {
    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveForward = false;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.moveLeft = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.moveBackward = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.moveRight = false;
        break;
    }
  }
  
  update() {
    if (!this.controls.isLocked) return;
    
    const time = performance.now();
    const delta = (time - this.prevTime) / 1000 || 0.016; // get seconds, default to 60fps
    
    // Apply gravity
    this.velocity.y -= Config.PLAYER.GRAVITY * delta;
    
    // Calculate movement direction
    this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
    this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
    this.direction.normalize();
    
    // Move player based on camera direction
    if (this.moveForward || this.moveBackward) {
      this.velocity.z = this.direction.z * Config.PLAYER.MOVE_SPEED;
    } else {
      this.velocity.z = 0;
    }
    
    if (this.moveLeft || this.moveRight) {
      this.velocity.x = this.direction.x * Config.PLAYER.MOVE_SPEED;
    } else {
      this.velocity.x = 0;
    }
    
    // Move forward/back
    this.controls.moveForward(this.velocity.z * delta);
    
    // Move left/right
    this.controls.moveRight(this.velocity.x * delta);
    
    // For simplicity, we're just keeping the player at a fixed height
    // In a more advanced implementation, we'd do proper collision detection with the ground
    this.camera.position.y = Config.PLAYER.HEIGHT;
    
    // Store time for next frame
    this.prevTime = time;
  }
}