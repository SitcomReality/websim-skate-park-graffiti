import * as THREE from 'three';
import Config from './config.js';

export class GraffitiManager {
  constructor(game, room) {
    this.game = game;
    this.room = room;
    this.scene = game.scene;
    this.camera = game.camera;
    this.controls = game.controls;
    this.renderer = game.renderer;
    
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    
    this.selectedSurface = null;
    this.highlightedSurface = null;
    this.graffitiData = {};
    this.currentPrompt = ''; // Store the current prompt
    
    // HTML elements
    this.graffitiForms = document.getElementById('graffiti-form');
    this.promptInput = document.getElementById('graffiti-prompt');
    this.titleInput = document.getElementById('graffiti-title');
    this.generateBtn = document.getElementById('generate-btn');
    this.generationStatus = document.getElementById('generation-status');
    this.previewContainer = document.getElementById('preview-container');
    this.graffitiPreview = document.getElementById('graffiti-preview');
    this.tryAgainBtn = document.getElementById('try-again-btn');
    this.placeBtn = document.getElementById('place-btn');
    this.cancelBtn = document.getElementById('cancel-btn');
    this.historyList = document.getElementById('history-list');
    this.tooltip = document.getElementById('tooltip');
    
    // Set up event listeners
    this.generateBtn.addEventListener('click', this.generateGraffiti.bind(this));
    this.tryAgainBtn.addEventListener('click', this.regenerateGraffiti.bind(this));
    this.placeBtn.addEventListener('click', this.placeGraffiti.bind(this));
    this.cancelBtn.addEventListener('click', this.cancelPlacement.bind(this));
    document.addEventListener('keydown', (event) => {
      if (event.code === 'KeyE') {
        this.interactWithGraffitiSurface();
      } else if (event.code === 'Escape') {
        this.cancelPlacement();
      }
    });
    
    // Set up room state subscription
    this.room.party.subscribeRoomState(state => {
      if (state && state.graffiti) {
        this.graffitiData = state.graffiti;
        this.updateGraffitiSurfaces();
        this.updateHistoryList();
      }
    });
  }
  
  async loadInitialGraffiti() {
    // Initialize room state if it doesn't exist
    if (!this.room.party.roomState.graffiti) {
      this.room.party.updateRoomState({
        graffiti: {}
      });
    } else {
      this.graffitiData = this.room.party.roomState.graffiti;
      this.updateGraffitiSurfaces();
      this.updateHistoryList();
    }
  }
  
  checkInteractions() {
    if (!this.controls.isLocked || this.selectedSurface) return;
    
    // Cast a ray from the camera
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    
    // Find all graffiti surfaces intersected by the ray
    const intersects = this.raycaster.intersectObjects(
      this.game.skatePark.graffitiSurfaces, false
    );
    
    // Check if we're pointing at a graffiti surface
    if (intersects.length > 0) {
      const surface = intersects[0].object;
      
      // Only highlight if it's a graffiti surface and within interaction distance
      if (surface.userData.isGraffitiSurface && intersects[0].distance < 5) {
        // Highlight the surface if not already highlighted
        if (this.highlightedSurface !== surface) {
          this.unhighlightSurface();
          this.highlightedSurface = surface;
          
          // Store original material
          surface.userData.originalMaterial = surface.material.clone();
          
          // Create a new material with a highlight
          const newMaterial = surface.material.clone();
          newMaterial.emissive = new THREE.Color(Config.GRAFFITI.SURFACE_HIGHLIGHT_COLOR);
          newMaterial.emissiveIntensity = 0.2;
          surface.material = newMaterial;
          
          // Show tooltip if this surface has graffiti
          const surfaceId = surface.userData.id;
          if (this.graffitiData[surfaceId]) {
            this.showGraffitiTooltip(surface, this.graffitiData[surfaceId]);
          }
        }
        return;
      }
    }
    
    // Not pointing at any graffiti surface, remove highlight
    this.unhighlightSurface();
    this.hideTooltip();
  }
  
  unhighlightSurface() {
    if (this.highlightedSurface) {
      // Restore original material
      if (this.highlightedSurface.userData.originalMaterial) {
        this.highlightedSurface.material = this.highlightedSurface.userData.originalMaterial;
        delete this.highlightedSurface.userData.originalMaterial;
      }
      this.highlightedSurface = null;
    }
  }
  
  interactWithGraffitiSurface() {
    if (this.controls.isLocked && this.highlightedSurface) {
      // Store the selected surface
      this.selectedSurface = this.highlightedSurface;
      
      // Unlock the controls to allow UI interaction
      this.controls.unlock();
      
      // Clear form fields
      this.promptInput.value = '';
      this.titleInput.value = '';
      this.hidePreview();
      this.generationStatus.textContent = '';
    }
  }
  
  async generateGraffiti() {
    const prompt = this.promptInput.value.trim();
    
    if (prompt.length === 0) {
      this.generationStatus.textContent = 'Please enter a prompt for your graffiti.';
      return;
    }
    
    if (prompt.length > Config.GRAFFITI.MAX_PROMPT_LENGTH) {
      this.generationStatus.textContent = `Prompt must be ${Config.GRAFFITI.MAX_PROMPT_LENGTH} characters or less.`;
      return;
    }
    
    // Store the current prompt for regeneration
    this.currentPrompt = prompt;
    
    // Show generation status
    this.generationStatus.textContent = 'Generating graffiti...';
    
    try {
      // Generate the graffiti image
      const result = await websim.imageGen({
        prompt: `Street art graffiti with: ${prompt}. Colorful, urban style, spraypaint texture`,
        aspect_ratio: "1:1"
      });
      
      // Display the preview
      this.graffitiPreview.src = result.url;
      this.previewContainer.classList.remove('hidden');
      this.generationStatus.textContent = 'Graffiti generated! Choose to place or try again.';
      
      // Store the image URL for placement
      this.currentGraffitiImage = result.url;
    } catch (error) {
      console.error('Error generating graffiti:', error);
      this.generationStatus.textContent = 'Failed to generate graffiti. Please try again.';
    }
  }
  
  async regenerateGraffiti() {
    if (!this.currentPrompt) {
      return;
    }
    
    this.generationStatus.textContent = 'Regenerating graffiti...';
    
    try {
      // Generate a new image with the same prompt but potentially different result
      const result = await websim.imageGen({
        prompt: `Street art graffiti with: ${this.currentPrompt}. Colorful, urban style, spraypaint texture`,
        aspect_ratio: "1:1",
        seed: Math.floor(Math.random() * 1000) // Use random seed for variation
      });
      
      // Display the new preview
      this.graffitiPreview.src = result.url;
      this.generationStatus.textContent = 'New graffiti generated! Choose to place or try again.';
      
      // Update the current image URL
      this.currentGraffitiImage = result.url;
    } catch (error) {
      console.error('Error regenerating graffiti:', error);
      this.generationStatus.textContent = 'Failed to regenerate graffiti. Please try again.';
    }
  }
  
  placeGraffiti() {
    if (!this.selectedSurface || !this.currentGraffitiImage) {
      return;
    }
    
    const surfaceId = this.selectedSurface.userData.id;
    const title = this.titleInput.value.trim() || 'Untitled';
    const username = this.room.party.client.username;
    
    // Create graffiti data object
    const newGraffiti = {
      id: `graffiti-${Date.now()}`,
      imageUrl: this.currentGraffitiImage,
      title: title,
      artist: username,
      prompt: this.promptInput.value.trim(),
      timestamp: new Date().toISOString(),
      surfaceId: surfaceId
    };
    
    // Update the room state with the new graffiti
    const updatedGraffiti = { ...this.graffitiData };
    updatedGraffiti[surfaceId] = newGraffiti;
    
    // Add to history
    if (!updatedGraffiti.history) {
      updatedGraffiti.history = [];
    }
    updatedGraffiti.history.unshift(newGraffiti);
    
    // Limit history size
    if (updatedGraffiti.history.length > Config.GRAFFITI.HISTORY_LIMIT) {
      updatedGraffiti.history = updatedGraffiti.history.slice(0, Config.GRAFFITI.HISTORY_LIMIT);
    }
    
    // Update room state
    this.room.party.updateRoomState({
      graffiti: updatedGraffiti
    });
    
    // Hide the preview
    this.hidePreview();
    this.generationStatus.textContent = 'Graffiti placed successfully!';
    
    // Relock the controls
    setTimeout(() => {
      this.controls.lock();
      this.selectedSurface = null;
    }, 1000);
  }
  
  cancelPlacement() {
    if (this.selectedSurface) {
      this.hidePreview();
      this.generationStatus.textContent = '';
      
      // Clear the selected surface reference before relocking controls
      const hadSelectedSurface = this.selectedSurface !== null;
      this.selectedSurface = null;
      
      // Relock controls only if we previously had a selected surface
      if (hadSelectedSurface) {
        this.controls.lock();
      }
    }
  }
  
  hidePreview() {
    this.previewContainer.classList.add('hidden');
    this.graffitiPreview.src = '';
    this.currentGraffitiImage = null;
  }
  
  updateGraffitiSurfaces() {
    // Apply graffiti textures to surfaces based on saved data
    for (const surface of this.game.skatePark.graffitiSurfaces) {
      const surfaceId = surface.userData.id;
      
      if (this.graffitiData[surfaceId]) {
        const graffiti = this.graffitiData[surfaceId];
        this.applyGraffitiToSurface(surface, graffiti);
      }
    }
  }
  
  applyGraffitiToSurface(surface, graffiti) {
    // Create a texture loader
    const textureLoader = new THREE.TextureLoader();
    
    // Load the graffiti image as a texture
    textureLoader.load(graffiti.imageUrl, (texture) => {
      // Create a new material with the graffiti texture
      const newMaterial = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.7
      });
      
      // Apply the new material to the surface
      surface.material = newMaterial;
      
      // Store graffiti data in the surface's userData
      surface.userData.graffiti = graffiti;
    });
  }
  
  updateHistoryList() {
    // Clear the history list
    this.historyList.innerHTML = '';
    
    // Add history items
    if (this.graffitiData.history && this.graffitiData.history.length > 0) {
      for (const graffiti of this.graffitiData.history) {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const title = document.createElement('div');
        title.className = 'title';
        title.textContent = graffiti.title;
        
        const artist = document.createElement('div');
        artist.className = 'artist';
        artist.textContent = `@${graffiti.artist}`;
        
        const date = document.createElement('div');
        date.className = 'date';
        date.textContent = this.formatDate(graffiti.timestamp);
        
        historyItem.appendChild(title);
        historyItem.appendChild(artist);
        historyItem.appendChild(date);
        
        this.historyList.appendChild(historyItem);
      }
    } else {
      this.historyList.innerHTML = '<div class="empty-message">No graffiti has been created yet.</div>';
    }
  }
  
  showGraffitiTooltip(surface, graffiti) {
    // Convert 3D position to screen coordinates
    const position = new THREE.Vector3();
    position.setFromMatrixPosition(surface.matrixWorld);
    
    position.project(this.camera);
    
    const x = (position.x * 0.5 + 0.5) * this.renderer.domElement.clientWidth;
    const y = (position.y * -0.5 + 0.5) * this.renderer.domElement.clientHeight;
    
    // Set tooltip content
    document.getElementById('tooltip-artist').textContent = `@${graffiti.artist}`;
    document.getElementById('tooltip-title').textContent = graffiti.title;
    document.getElementById('tooltip-date').textContent = this.formatDate(graffiti.timestamp);
    
    // Position and show tooltip
    this.tooltip.style.left = `${x}px`;
    this.tooltip.style.top = `${y}px`;
    this.tooltip.classList.remove('hidden');
  }
  
  hideTooltip() {
    this.tooltip.classList.add('hidden');
  }
  
  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}