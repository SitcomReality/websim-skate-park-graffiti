import * as THREE from 'three';
import Config from './config.js';

export class SkateParkBuilder {
  constructor(scene) {
    this.scene = scene;
    this.graffitiSurfaces = [];
    this.colliders = [];
  }
  
  buildSkatePark() {
    this.createFloor();
    this.createWalls();
    this.createRamps();
    this.createRails();
    this.createGraffitiSurfaces();
    
    return {
      graffitiSurfaces: this.graffitiSurfaces,
      colliders: this.colliders
    };
  }
  
  createFloor() {
    const floorGeometry = new THREE.PlaneGeometry(Config.SKATEPARK.SIZE, Config.SKATEPARK.SIZE);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
      color: Config.SKATEPARK.COLORS.FLOOR,
      roughness: 0.8
    });
    
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    
    // Add floor to colliders
    this.colliders.push(floor);
  }
  
  createWalls() {
    const size = Config.SKATEPARK.SIZE / 2;
    const height = Config.SKATEPARK.WALL_HEIGHT;
    
    // North Wall
    this.createWall(0, height / 2, -size, size, height, 0.2, true);
    
    // South Wall
    this.createWall(0, height / 2, size, size, height, 0.2, true);
    
    // East Wall
    this.createWall(size, height / 2, 0, 0.2, height, size, false);
    
    // West Wall
    this.createWall(-size, height / 2, 0, 0.2, height, size, false);
  }
  
  createWall(x, y, z, width, height, depth, isGraffiti) {
    const wallGeometry = new THREE.BoxGeometry(width, height, depth);
    const wallMaterial = new THREE.MeshStandardMaterial({ 
      color: Config.SKATEPARK.COLORS.WALLS,
      roughness: 0.7
    });
    
    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
    wall.position.set(x, y, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    this.scene.add(wall);
    
    // Add wall to colliders
    this.colliders.push(wall);
    
    // Create graffiti surfaces for the inner side of the wall
    if (isGraffiti) {
      const isNorthSouth = Math.abs(z) === Config.SKATEPARK.SIZE / 2;
      const direction = isNorthSouth ? (z < 0 ? 1 : -1) : (x < 0 ? 1 : -1);
      const graffitiDepthOffset = 0.11;
      
      // Create multiple graffiti surfaces along the wall
      const numSurfaces = isNorthSouth ? 5 : 5;
      const surfaceWidth = isNorthSouth ? 4 : 4;
      const surfaceHeight = 2.5;
      const spacing = (Config.SKATEPARK.SIZE - (numSurfaces * surfaceWidth)) / (numSurfaces + 1);
      
      for (let i = 0; i < numSurfaces; i++) {
        const surfaceX = isNorthSouth 
          ? -Config.SKATEPARK.SIZE / 2 + spacing + (i * (surfaceWidth + spacing)) + surfaceWidth / 2
          : x + (direction * graffitiDepthOffset);
          
        const surfaceZ = isNorthSouth 
          ? z + (direction * graffitiDepthOffset)
          : -Config.SKATEPARK.SIZE / 2 + spacing + (i * (surfaceWidth + spacing)) + surfaceWidth / 2;
          
        const surfaceGeometry = new THREE.PlaneGeometry(surfaceWidth, surfaceHeight);
        const surfaceMaterial = new THREE.MeshStandardMaterial({ 
          color: 0xffffff,
          roughness: 0.5,
          map: this.createDefaultTexture()
        });
        
        const surface = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
        surface.position.set(surfaceX, height / 2, surfaceZ);
        
        // Rotate the surface to face inside the skate park
        if (isNorthSouth) {
          surface.rotation.y = z < 0 ? 0 : Math.PI;
        } else {
          surface.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        
        surface.userData = {
          isGraffitiSurface: true,
          id: `wall-${isNorthSouth ? 'ns' : 'ew'}-${i}`,
          originalColor: 0xffffff,
          width: surfaceWidth,
          height: surfaceHeight
        };
        
        this.scene.add(surface);
        this.graffitiSurfaces.push(surface);
      }
    }
  }
  
  createRamps() {
    // Half Pipe
    this.createHalfPipe(0, 0, 0, 10, 6, Config.SKATEPARK.RAMP_HEIGHT);
    
    // Fun Box
    this.createFunBox(-7, 0, 7, 6, 6, Config.SKATEPARK.RAMP_HEIGHT - 0.5);
    
    // Quarter Pipe in the Corner
    this.createQuarterPipe(10, 0, 10, 5, Config.SKATEPARK.RAMP_HEIGHT);
  }
  
  createHalfPipe(x, y, z, width, depth, height) {
    // First ramp
    const ramp1 = this.createRamp(x - width / 4, y, z, width / 2, depth, height);
    ramp1.rotation.x = Math.PI / 10;
    
    // Second ramp (opposite direction)
    const ramp2 = this.createRamp(x + width / 4, y, z, width / 2, depth, height);
    ramp2.rotation.x = -Math.PI / 10;
    ramp2.rotation.z = Math.PI;
    
    // Add a graffiti surface to the side of the half pipe
    const surfaceGeometry = new THREE.PlaneGeometry(depth * 0.8, height * 0.8);
    const surfaceMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xffffff,
      roughness: 0.5,
      map: this.createDefaultTexture()
    });
    
    const surface = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
    surface.position.set(x - width / 2 - 0.1, height / 2, z);
    surface.rotation.y = Math.PI / 2;
    
    surface.userData = {
      isGraffitiSurface: true,
      id: `halfpipe-side`,
      originalColor: 0xffffff,
      width: depth * 0.8,
      height: height * 0.8
    };
    
    this.scene.add(surface);
    this.graffitiSurfaces.push(surface);
  }
  
  createFunBox(x, y, z, width, depth, height) {
    // Base box
    const boxGeometry = new THREE.BoxGeometry(width, height, depth);
    const boxMaterial = new THREE.MeshStandardMaterial({ 
      color: Config.SKATEPARK.COLORS.RAMPS,
      roughness: 0.7
    });
    
    const box = new THREE.Mesh(boxGeometry, boxMaterial);
    box.position.set(x, height / 2, z);
    box.castShadow = true;
    box.receiveShadow = true;
    this.scene.add(box);
    
    // Add to colliders
    this.colliders.push(box);
    
    // Add a graffiti surface to the side
    const surfaceGeometry = new THREE.PlaneGeometry(width * 0.8, height * 0.8);
    const surfaceMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xffffff,
      roughness: 0.5,
      map: this.createDefaultTexture()
    });
    
    const surface = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
    surface.position.set(x, height / 2, z + depth / 2 + 0.01);
    
    surface.userData = {
      isGraffitiSurface: true,
      id: `funbox-side`,
      originalColor: 0xffffff,
      width: width * 0.8,
      height: height * 0.8
    };
    
    this.scene.add(surface);
    this.graffitiSurfaces.push(surface);
  }
  
  createQuarterPipe(x, y, z, size, height) {
    // Simple quarter pipe represented as a ramp
    const ramp = this.createRamp(x, y, z, size, size, height);
    ramp.rotation.x = Math.PI / 10;
    ramp.rotation.z = Math.PI / 4;
  }
  
  createRamp(x, y, z, width, depth, height) {
    const rampGeometry = new THREE.BoxGeometry(width, height / 2, depth);
    const rampMaterial = new THREE.MeshStandardMaterial({ 
      color: Config.SKATEPARK.COLORS.RAMPS,
      roughness: 0.7
    });
    
    const ramp = new THREE.Mesh(rampGeometry, rampMaterial);
    ramp.position.set(x, height / 4, z);
    ramp.castShadow = true;
    ramp.receiveShadow = true;
    this.scene.add(ramp);
    
    // Add to colliders
    this.colliders.push(ramp);
    
    return ramp;
  }
  
  createRails() {
    // Create a rail near the fun box
    this.createRail(-7, Config.SKATEPARK.RAMP_HEIGHT, 3, 8, 0.1, 0.1);
    
    // Create a rail near the quarter pipe
    this.createRail(6, 0.5, 8, 6, 0.1, 0.1);
  }
  
  createRail(x, y, z, length, width, height) {
    const railGeometry = new THREE.BoxGeometry(length, height, width);
    const railMaterial = new THREE.MeshStandardMaterial({ 
      color: Config.SKATEPARK.COLORS.RAILS,
      metalness: 0.7,
      roughness: 0.3
    });
    
    const rail = new THREE.Mesh(railGeometry, railMaterial);
    rail.position.set(x, y, z);
    rail.castShadow = true;
    this.scene.add(rail);
    
    // Add rail supports
    const supportGeometry = new THREE.CylinderGeometry(0.05, 0.05, y * 2);
    const supportMaterial = new THREE.MeshStandardMaterial({ 
      color: Config.SKATEPARK.COLORS.RAILS,
      metalness: 0.5,
      roughness: 0.5
    });
    
    // Add two supports, one at each end
    const support1 = new THREE.Mesh(supportGeometry, supportMaterial);
    support1.position.set(x - length / 2 + 0.5, y / 2, z);
    this.scene.add(support1);
    
    const support2 = new THREE.Mesh(supportGeometry, supportMaterial);
    support2.position.set(x + length / 2 - 0.5, y / 2, z);
    this.scene.add(support2);
    
    // Add to colliders
    this.colliders.push(rail);
    this.colliders.push(support1);
    this.colliders.push(support2);
  }
  
  createGraffitiSurfaces() {
    // Create a dedicated billboard/wall for graffiti
    // This is in addition to the graffiti surfaces on the walls
    this.createBillboard(5, 0, -5, 8, 4, Math.PI / 4);
  }
  
  createBillboard(x, y, z, width, height, rotation) {
    // Create a stand for the billboard
    const standGeometry = new THREE.BoxGeometry(0.5, height / 2, 0.5);
    const standMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x333333,
      roughness: 0.8
    });
    
    const stand1 = new THREE.Mesh(standGeometry, standMaterial);
    stand1.position.set(x - width / 4, height / 4, z + width / 4);
    stand1.castShadow = true;
    this.scene.add(stand1);
    
    const stand2 = new THREE.Mesh(standGeometry, standMaterial);
    stand2.position.set(x + width / 4, height / 4, z - width / 4);
    stand2.castShadow = true;
    this.scene.add(stand2);
    
    // Billboard surface (both sides)
    const surfaceGeometry = new THREE.PlaneGeometry(width, height);
    
    // Front side
    const frontMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xffffff,
      roughness: 0.5,
      map: this.createDefaultTexture(),
      side: THREE.FrontSide
    });
    
    const frontSurface = new THREE.Mesh(surfaceGeometry, frontMaterial);
    frontSurface.position.set(x, height / 2 + height / 4, z);
    frontSurface.rotation.y = rotation;
    
    frontSurface.userData = {
      isGraffitiSurface: true,
      id: `billboard-front`,
      originalColor: 0xffffff,
      width: width,
      height: height
    };
    
    this.scene.add(frontSurface);
    this.graffitiSurfaces.push(frontSurface);
    
    // Back side
    const backMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xffffff,
      roughness: 0.5,
      map: this.createDefaultTexture(),
      side: THREE.BackSide
    });
    
    const backSurface = new THREE.Mesh(surfaceGeometry, backMaterial);
    backSurface.position.set(x, height / 2 + height / 4, z);
    backSurface.rotation.y = rotation;
    
    backSurface.userData = {
      isGraffitiSurface: true,
      id: `billboard-back`,
      originalColor: 0xffffff,
      width: width,
      height: height
    };
    
    this.scene.add(backSurface);
    this.graffitiSurfaces.push(backSurface);
    
    // Add to colliders
    this.colliders.push(stand1);
    this.colliders.push(stand2);
  }
  
  createDefaultTexture() {
    // Create a canvas with a subtle grid pattern as default texture
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    // Fill with a light color
    ctx.fillStyle = '#f2f2f2';
    ctx.fillRect(0, 0, 256, 256);
    
    // Draw subtle grid
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }
}

