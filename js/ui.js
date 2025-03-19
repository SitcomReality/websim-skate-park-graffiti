import Config from './config.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.controls = game.controls;
    
    // Only set up event listeners if controls exist
    if (this.controls) {
      this.setupControlListeners();
    }
  }
  
  setupControlListeners() {
    // Use bound functions to allow for removal if needed
    this.handleLock = this.onControlsLock.bind(this);
    this.handleUnlock = this.onControlsUnlock.bind(this);
    
    this.controls.addEventListener('lock', this.handleLock);
    this.controls.addEventListener('unlock', this.handleUnlock);
  }
  
  onControlsLock() {
    // Hide UI elements when controls are locked (playing)
    document.getElementById('controls-help').classList.add('hidden');
  }
  
  onControlsUnlock() {
    // Show UI elements when controls are unlocked
    document.getElementById('controls-help').classList.remove('hidden');
  }
}