import Config from './config.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.controls = game.controls;
    
    // Check if controls exist before adding event listeners
    if (this.controls) {
      this.controls.addEventListener('lock', () => {
        this.onControlsLock();
      });
      
      this.controls.addEventListener('unlock', () => {
        this.onControlsUnlock();
      });
    }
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