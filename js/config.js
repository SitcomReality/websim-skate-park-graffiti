const Config = {
  PLAYER: {
    HEIGHT: 1.7,
    MOVE_SPEED: 5,
    SPRINT_MULTIPLIER: 1.5,
    GRAVITY: 9.8,
    JUMP_FORCE: 5
  },
  
  SKATEPARK: {
    SIZE: 30,
    WALL_HEIGHT: 4,
    RAMP_HEIGHT: 2.5,
    COLORS: {
      FLOOR: 0x666666,
      WALLS: 0xcccccc,
      RAMPS: 0x999999,
      RAILS: 0x444444
    }
  },
  
  GRAFFITI: {
    MAX_PROMPT_LENGTH: 100,
    MAX_TITLE_LENGTH: 30,
    SURFACE_HIGHLIGHT_COLOR: 0x00ff00,
    DEFAULT_COLOR: 0xffffff,
    TEXTURE_SIZE: 512,
    HISTORY_LIMIT: 20
  }
};

export default Config;

