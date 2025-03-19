/**
 * This is a stub file to provide the WebsimSocket API when developing locally.
 * The actual WebsimSocket class is provided by the Websim platform.
 */
export class WebsimSocket {
  constructor() {
    this.party = {
      client: {
        id: '1',
        username: 'LocalTester'
      },
      peers: {
        '1': { username: 'LocalTester' }
      },
      subscribe: (callback) => {
        callback(this.party.peers);
        return () => {};
      },
      presence: {},
      subscribePresence: (callback) => {
        callback(this.party.presence);
        return () => {};
      },
      updatePresence: (data) => {
        this.party.presence[this.party.client.id] = {
          ...this.party.presence[this.party.client.id],
          ...data
        };
      },
      roomState: {
        graffiti: {}
      },
      subscribeRoomState: (callback) => {
        callback(this.party.roomState);
        return () => {};
      },
      updateRoomState: (data) => {
        this.party.roomState = {
          ...this.party.roomState,
          ...data
        };
        if (this.roomStateCallback) {
          this.roomStateCallback(this.party.roomState);
        }
      }
    };
    
    this.onmessage = null;
    this.roomStateCallback = null;
  }
  
  send(data) {
    console.log('WebsimSocket.send', data);
    // Simulate receiving the message
    if (this.onmessage) {
      this.onmessage({
        data: {
          ...data,
          clientId: this.party.client.id,
          username: this.party.client.username
        }
      });
    }
  }
}

