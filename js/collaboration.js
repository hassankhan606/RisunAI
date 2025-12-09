// js/collaboration.js
// Real-time Collaboration with WebRTC and WebSockets

class CollaborationEngine {
    constructor() {
        this.socket = null;
        this.peerConnection = null;
        this.dataChannel = null;
        this.iceServers = [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:global.stun.twilio.com:3478' }
        ];
        
        this.roomId = null;
        this.userId = this.generateUserId();
        this.users = new Map();
        this.messages = [];
        this.cursors = new Map();
        this.annotations = new Map();
        
        this.isHost = false;
        this.isConnected = false;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadUserPreferences();
    }
    
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    async connectToServer() {
        try {
            // Connect to signaling server
            this.socket = new WebSocket('wss://collab.risun.ai/ws');
            
            this.socket.onopen = () => {
                console.log('Connected to collaboration server');
                this.isConnected = true;
                this.emit('collaboration:connected');
            };
            
            this.socket.onmessage = (event) => {
                this.handleServerMessage(JSON.parse(event.data));
            };
            
            this.socket.onclose = () => {
                console.log('Disconnected from collaboration server');
                this.isConnected = false;
                this.emit('collaboration:disconnected');
            };
            
            this.socket.onerror = (error) => {
                console.error('WebSocket error:', error);
                this.emit('collaboration:error', { error });
            };
            
        } catch (error) {
            console.error('Failed to connect:', error);
            this.emit('collaboration:error', { error });
        }
    }
    
    async createRoom(roomName) {
        this.roomId = this.generateRoomId();
        this.isHost = true;
        
        await this.connectToServer();
        
        // Create room on server
        this.sendToServer({
            type: 'create_room',
            roomId: this.roomId,
            roomName: roomName,
            userId: this.userId,
            userData: this.getUserData()
        });
        
        this.emit('room:created', { roomId: this.roomId, roomName });
        return this.roomId;
    }
    
    async joinRoom(roomId, userName) {
        this.roomId = roomId;
        
        await this.connectToServer();
        
        this.sendToServer({
            type: 'join_room',
            roomId: roomId,
            userId: this.userId,
            userData: {
                name: userName,
                color: this.getUserColor(),
                avatar: this.getUserAvatar()
            }
        });
        
        this.emit('room:joining', { roomId });
    }
    
    async leaveRoom() {
        if (this.socket) {
            this.sendToServer({
                type: 'leave_room',
                roomId: this.roomId,
                userId: this.userId
            });
            
            this.socket.close();
        }
        
        // Close peer connections
        this.users.forEach(user => {
            if (user.peerConnection) {
                user.peerConnection.close();
            }
        });
        
        this.users.clear();
        this.cursors.clear();
        this.annotations.clear();
        
        this.roomId = null;
        this.isHost = false;
        
        this.emit('room:left');
    }
    
    async startScreenShare() {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true
            });
            
            // Share stream with all connected users
            this.users.forEach(user => {
                if (user.peerConnection) {
                    stream.getTracks().forEach(track => {
                        user.peerConnection.addTrack(track, stream);
                    });
                }
            });
            
            this.emit('screenshare:started', { stream });
            return stream;
            
        } catch (error) {
            console.error('Screen share failed:', error);
            this.emit('screenshare:error', { error });
            throw error;
        }
    }
    
    async startVideoCall() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            
            this.users.forEach(user => {
                if (user.peerConnection) {
                    stream.getTracks().forEach(track => {
                        user.peerConnection.addTrack(track, stream);
                    });
                }
            });
            
            this.emit('videocall:started', { stream });
            return stream;
            
        } catch (error) {
            console.error('Video call failed:', error);
            this.emit('videocall:error', { error });
            throw error;
        }
    }
    
    async sendMessage(content, type = 'text') {
        const message = {
            id: this.generateMessageId(),
            type: type,
            content: content,
            sender: this.userId,
            timestamp: Date.now(),
            roomId: this.roomId
        };
        
        // Add to local messages
        this.messages.push(message);
        
        // Broadcast to server
        this.sendToServer({
            type: 'chat_message',
            message: message
        });
        
        this.emit('message:sent', { message });
        
        // Update UI
        this.updateChatUI(message);
    }
    
    async sendFile(file) {
        const reader = new FileReader();
        
        reader.onload = async (event) => {
            const fileData = {
                name: file.name,
                type: file.type,
                size: file.size,
                data: event.target.result
            };
            
            await this.sendMessage(fileData, 'file');
        };
        
        reader.readAsDataURL(file);
    }
    
    updateCursorPosition(x, y) {
        const cursorData = {
            userId: this.userId,
            x: x,
            y: y,
            timestamp: Date.now()
        };
        
        this.sendToServer({
            type: 'cursor_update',
            cursor: cursorData
        });
        
        // Update local cursor
        this.cursors.set(this.userId, cursorData);
        this.updateCursorsUI();
    }
    
    addAnnotation(type, data) {
        const annotation = {
            id: this.generateAnnotationId(),
            type: type,
            data: data,
            userId: this.userId,
            timestamp: Date.now(),
            color: this.getUserColor()
        };
        
        this.annotations.set(annotation.id, annotation);
        
        this.sendToServer({
            type: 'annotation',
            annotation: annotation
        });
        
        this.emit('annotation:added', { annotation });
        this.updateAnnotationsUI();
    }
    
    handleServerMessage(data) {
        switch (data.type) {
            case 'room_created':
                this.handleRoomCreated(data);
                break;
            case 'room_joined':
                this.handleRoomJoined(data);
                break;
            case 'user_joined':
                this.handleUserJoined(data);
                break;
            case 'user_left':
                this.handleUserLeft(data);
                break;
            case 'offer':
                this.handleOffer(data);
                break;
            case 'answer':
                this.handleAnswer(data);
                break;
            case 'ice_candidate':
                this.handleIceCandidate(data);
                break;
            case 'chat_message':
                this.handleChatMessage(data);
                break;
            case 'cursor_update':
                this.handleCursorUpdate(data);
                break;
            case 'annotation':
                this.handleAnnotation(data);
                break;
            case 'whiteboard_update':
                this.handleWhiteboardUpdate(data);
                break;
            case 'code_update':
                this.handleCodeUpdate(data);
                break;
        }
    }
    
    async handleRoomCreated(data) {
        console.log('Room created:', data.roomId);
        this.roomId = data.roomId;
        this.emit('room:ready', data);
    }
    
    async handleRoomJoined(data) {
        console.log('Joined room:', data.roomId);
        this.roomId = data.roomId;
        
        // Add existing users
        data.users.forEach(user => {
            if (user.id !== this.userId) {
                this.users.set(user.id, {
                    ...user,
                    peerConnection: null
                });
                
                // Establish peer connection
                this.createPeerConnection(user.id);
            }
        });
        
        this.emit('room:joined', data);
        this.updateUsersUI();
    }
    
    async handleUserJoined(data) {
        console.log('User joined:', data.user);
        
        this.users.set(data.user.id, {
            ...data.user,
            peerConnection: null
        });
        
        if (this.isHost) {
            // Host creates offer for new user
            await this.createPeerConnection(data.user.id);
        } else {
            // Non-host waits for offer
        }
        
        this.emit('user:joined', { user: data.user });
        this.updateUsersUI();
    }
    
    async handleUserLeft(data) {
        console.log('User left:', data.userId);
        
        const user = this.users.get(data.userId);
        if (user && user.peerConnection) {
            user.peerConnection.close();
        }
        
        this.users.delete(data.userId);
        this.cursors.delete(data.userId);
        
        this.emit('user:left', { userId: data.userId });
        this.updateUsersUI();
        this.updateCursorsUI();
    }
    
    async handleOffer(data) {
        console.log('Received offer from:', data.from);
        
        const user = this.users.get(data.from);
        if (!user) return;
        
        // Create peer connection if not exists
        if (!user.peerConnection) {
            await this.createPeerConnection(data.from);
        }
        
        // Set remote description
        await user.peerConnection.setRemoteDescription(
            new RTCSessionDescription(data.offer)
        );
        
        // Create and send answer
        const answer = await user.peerConnection.createAnswer();
        await user.peerConnection.setLocalDescription(answer);
        
        this.sendToServer({
            type: 'answer',
            to: data.from,
            from: this.userId,
            answer: answer
        });
    }
    
    async handleAnswer(data) {
        console.log('Received answer from:', data.from);
        
        const user = this.users.get(data.from);
        if (!user || !user.peerConnection) return;
        
        await user.peerConnection.setRemoteDescription(
            new RTCSessionDescription(data.answer)
        );
    }
    
    async handleIceCandidate(data) {
        console.log('Received ICE candidate from:', data.from);
        
        const user = this.users.get(data.from);
        if (!user || !user.peerConnection) return;
        
        try {
            await user.peerConnection.addIceCandidate(
                new RTCIceCandidate(data.candidate)
            );
        } catch (error) {
            console.error('Error adding ICE candidate:', error);
        }
    }
    
    async createPeerConnection(userId) {
        const user = this.users.get(userId);
        if (!user) return;
        
        const peerConnection = new RTCPeerConnection({
            iceServers: this.iceServers
        });
        
        user.peerConnection = peerConnection;
        
        // Set up data channel for messaging
        if (this.isHost) {
            const dataChannel = peerConnection.createDataChannel('chat');
            this.setupDataChannel(dataChannel, userId);
        }
        
        peerConnection.ondatachannel = (event) => {
            this.setupDataChannel(event.channel, userId);
        };
        
        // Handle ICE candidates
        peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                this.sendToServer({
                    type: 'ice_candidate',
                    to: userId,
                    from: this.userId,
                    candidate: event.candidate
                });
            }
        };
        
        // Handle connection state
        peerConnection.onconnectionstatechange = () => {
            console.log('Connection state:', peerConnection.connectionState);
            
            if (peerConnection.connectionState === 'connected') {
                this.emit('peer:connected', { userId });
            } else if (peerConnection.connectionState === 'disconnected' ||
                       peerConnection.connectionState === 'failed') {
                this.emit('peer:disconnected', { userId });
            }
        };
        
        // Create offer if host
        if (this.isHost) {
            try {
                const offer = await peerConnection.createOffer();
                await peerConnection.setLocalDescription(offer);
                
                this.sendToServer({
                    type: 'offer',
                    to: userId,
                    from: this.userId,
                    offer: offer
                });
            } catch (error) {
                console.error('Error creating offer:', error);
            }
        }
        
        return peerConnection;
    }
    
    setupDataChannel(channel, userId) {
        const user = this.users.get(userId);
        if (!user) return;
        
        user.dataChannel = channel;
        
        channel.onopen = () => {
            console.log('Data channel opened with:', userId);
            this.emit('datachannel:opened', { userId });
        };
        
        channel.onclose = () => {
            console.log('Data channel closed with:', userId);
            this.emit('datachannel:closed', { userId });
        };
        
        channel.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.handleDataChannelMessage(data, userId);
            } catch (error) {
                console.error('Error parsing data channel message:', error);
            }
        };
    }
    
    handleDataChannelMessage(data, userId) {
        switch (data.type) {
            case 'chat':
                this.handleChatMessage({
                    message: data.message,
                    from: userId
                });
                break;
            case 'cursor':
                this.handleCursorUpdate({
                    cursor: data.cursor,
                    from: userId
                });
                break;
            case 'annotation':
                this.handleAnnotation({
                    annotation: data.annotation,
                    from: userId
                });
                break;
            case 'whiteboard':
                this.handleWhiteboardUpdate({
                    update: data.update,
                    from: userId
                });
                break;
        }
    }
    
    handleChatMessage(data) {
        const message = data.message;
        
        // Add to messages
        this.messages.push(message);
        
        // Update UI
        this.updateChatUI(message);
        
        this.emit('message:received', { message, from: data.from });
    }
    
    handleCursorUpdate(data) {
        const cursor = data.cursor;
        this.cursors.set(cursor.userId, cursor);
        this.updateCursorsUI();
    }
    
    handleAnnotation(data) {
        const annotation = data.annotation;
        this.annotations.set(annotation.id, annotation);
        this.updateAnnotationsUI();
        
        this.emit('annotation:received', { annotation, from: data.from });
    }
    
    handleWhiteboardUpdate(data) {
        // Update whiteboard
        this.emit('whiteboard:updated', { update: data.update, from: data.from });
    }
    
    handleCodeUpdate(data) {
        // Update code editor
        this.emit('code:updated', { update: data.update, from: data.from });
    }
    
    sendToServer(data) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(data));
        }
    }
    
    // UI Update Methods
    updateChatUI(message) {
        // Implementation for updating chat UI
        const event = new CustomEvent('chat:update', {
            detail: { message }
        });
        window.dispatchEvent(event);
    }
    
    updateUsersUI() {
        const usersArray = Array.from(this.users.values());
        const event = new CustomEvent('users:update', {
            detail: { users: usersArray }
        });
        window.dispatchEvent(event);
    }
    
    updateCursorsUI() {
        const cursorsArray = Array.from(this.cursors.values());
        const event = new CustomEvent('cursors:update', {
            detail: { cursors: cursorsArray }
        });
        window.dispatchEvent(event);
    }
    
    updateAnnotationsUI() {
        const annotationsArray = Array.from(this.annotations.values());
        const event = new CustomEvent('annotations:update', {
            detail: { annotations: annotationsArray }
        });
        window.dispatchEvent(event);
    }
    
    // Utility Methods
    generateRoomId() {
        return 'room_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    generateMessageId() {
        return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    generateAnnotationId() {
        return 'ann_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    getUserData() {
        return {
            name: localStorage.getItem('risun-user-name') || 'Anonymous',
            color: this.getUserColor(),
            avatar: this.getUserAvatar(),
            role: this.isHost ? 'host' : 'guest'
        };
    }
    
    getUserColor() {
        const colors = [
            '#6366f1', '#10b981', '#f59e0b', '#8b5cf6',
            '#ec4899', '#06b6d4', '#84cc16', '#f97316'
        ];
        return colors[this.userId.length % colors.length];
    }
    
    getUserAvatar() {
        // Use DiceBear API for avatar generation
        const seed = localStorage.getItem('risun-user-name') || this.userId;
        return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
    }
    
    loadUserPreferences() {
        // Load saved collaboration preferences
        const prefs = JSON.parse(localStorage.getItem('risun-collab-prefs') || '{}');
        
        if (prefs.userName) {
            localStorage.setItem('risun-user-name', prefs.userName);
        }
        
        if (prefs.autoJoin) {
            // Auto-join last room
            const lastRoom = localStorage.getItem('risun-last-room');
            if (lastRoom) {
                setTimeout(() => {
                    this.joinRoom(lastRoom, prefs.userName || 'Anonymous');
                }, 1000);
            }
        }
    }
    
    saveUserPreferences(prefs) {
        localStorage.setItem('risun-collab-prefs', JSON.stringify(prefs));
    }
    
    setupEventListeners() {
        // Listen for collaboration events
        window.addEventListener('collaboration:create', (event) => {
            this.createRoom(event.detail.roomName);
        });
        
        window.addEventListener('collaboration:join', (event) => {
            this.joinRoom(event.detail.roomId, event.detail.userName);
        });
        
        window.addEventListener('collaboration:leave', () => {
            this.leaveRoom();
        });
        
        window.addEventListener('collaboration:send', (event) => {
            this.sendMessage(event.detail.content, event.detail.type);
        });
        
        // Mouse movement for cursor sharing
        document.addEventListener('mousemove', (event) => {
            if (this.isConnected && this.roomId) {
                const rect = document.documentElement.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                
                this.updateCursorPosition(x, y);
            }
        });
    }
    
    emit(eventName, data) {
        const event = new CustomEvent(eventName, { detail: data });
        window.dispatchEvent(event);
    }
    
    // Public API
    getRoomInfo() {
        return {
            roomId: this.roomId,
            isHost: this.isHost,
            userCount: this.users.size + 1, // +1 for self
            users: Array.from(this.users.values()),
            messages: this.messages.slice(-50) // Last 50 messages
        };
    }
    
    getStats() {
        return {
            isConnected: this.isConnected,
            roomId: this.roomId,
            userId: this.userId,
            peerConnections: this.users.size,
            dataChannels: Array.from(this.users.values()).filter(u => u.dataChannel).length,
            messagesSent: this.messages.filter(m => m.sender === this.userId).length,
            messagesReceived: this.messages.filter(m => m.sender !== this.userId).length
        };
    }
}

// Initialize collaboration engine
document.addEventListener('DOMContentLoaded', () => {
    window.collaboration = new CollaborationEngine();
});