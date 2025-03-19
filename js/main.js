import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { WebsimSocket } from '/websim-socket.js';

import Config from './config.js';
import { SkateParkBuilder } from './skatepark.js';
import { GraffitiManager } from './graffiti.js';
import { PlayerController } from './player.js';
import { UIManager } from './ui.js';

class Game {
  constructor() {
    // Set up scene, camera, renderer first so the world is visible even if connection fails
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(this.renderer.domElement);
    
    // Set up lighting
    this.setupLighting();
    
    // Set up player controls first, before UI manager
    this.controls = new PointerLockControls(this.camera, this.renderer.domElement);
    
    // Initialize UI manager now that controls exist
    this.uiManager = new UIManager(this);
    
    // Build skate park immediately so it's visible even if connection fails
    this.skatePark = new SkateParkBuilder(this.scene);
    this.skatePark.buildSkatePark();
    
    // Set camera position
    this.camera.position.set(0, Config.PLAYER.HEIGHT, 0);
    
    // Initialize connection with error handling
    this.initializeConnection();
    
    // Set up player controller
    this.playerController = new PlayerController(this.camera, this.controls, this.scene);
    
    // Event listeners
    window.addEventListener('resize', this.onWindowResize.bind(this));
    
    // Start animation immediately
    this.animate();
  }
  
  async initializeConnection() {
    try {
      // Initialize multiplayer connection
      this.room = new WebsimSocket();
      
      // Initialize graffiti manager after connection is established
      this.graffitiManager = new GraffitiManager(this, this.room);
      
      // Load existing graffiti from room state
      await this.graffitiManager.loadInitialGraffiti();
    } catch (error) {
      console.error('Failed to connect to multiplayer server:', error);
      this.connectionFailed();
    }
  }
  
  connectionFailed() {
    // Show connection error UI
    document.getElementById('connection-error').classList.remove('hidden');
    
    // Disable graffiti form
    document.getElementById('graffiti-form').classList.add('hidden');
    document.getElementById('history-panel').classList.add('hidden');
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
    
    // Check for graffiti surface interactions only if connection was successful
    if (this.graffitiManager) {
      this.graffitiManager.checkInteractions();
    }
    
    // Render scene
    this.renderer.render(this.scene, this.camera);
  }
}

// Start the game when the window loads
window.addEventListener('load', () => {
  try {
    window.game = new Game();
    console.log("Game initialized successfully");
  } catch (error) {
    console.error("Error initializing game:", error);
    document.getElementById('connection-error').classList.remove('hidden');
    document.getElementById('connection-error').innerHTML = `
      <h2>Error Loading Game</h2>
      <p>There was a problem loading the game: ${error.message}</p>
      <p>Please check the console for more details.</p>
    `;
  }
});