import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { WebsimSocket } from '../../websim-socket';

import Config from './config.js';
import { SkateParkBuilder } from './skatepark.js';
import { GraffitiManager } from './graffiti.js';
import { PlayerController } from './player.js';
import { UIManager } from './ui.js';

class Game {
  constructor() {
    // Initialize multiplayer connection
    this.room = new WebsimSocket();
    
    // Set up scene, camera, renderer
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(this.renderer.domElement);
    
    // Set up lighting
    this.setupLighting();
    
    // Initialize components
    this.uiManager = new UIManager(this);
    this.skatePark = new SkateParkBuilder(this.scene);
    this.graffitiManager = new GraffitiManager(this, this.room);
    
    // Set up player controls
    this.controls = new PointerLockControls(this.camera, this.renderer.domElement);
    this.playerController = new PlayerController(this.camera, this.controls, this.scene);
    
    // Event listeners
    window.addEventListener('resize', this.onWindowResize.bind(this));
    
    // Start the game
    this.init();
  }
  
  async init() {
    // Build skate park
    this.skatePark.buildSkatePark();
    
    // Set up camera position
    this.camera.position.set(0, Config.PLAYER.HEIGHT, 0);
    
    // Load existing graffiti from room state
    await this.graffitiManager.loadInitialGraffiti();
    
    // Start animation loop
    this.animate();
  }
  
  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    // Directional light (sun)
    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(50, 75, 50);
    sunLight.castShadow = true;
    
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 500;
    
    // Set the size of the shadow mapping camera
    const d = 100;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    
    this.scene.add(sunLight);
  }
  
  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
  
  animate() {
    requestAnimationFrame(this.animate.bind(this));
    
    // Update player controller
    this.playerController.update();
    
    // Check for graffiti surface interactions
    this.graffitiManager.checkInteractions();
    
    // Render scene
    this.renderer.render(this.scene, this.camera);
  }
}

// Start the game when the window loads
window.addEventListener('load', () => {
  new Game();
});

