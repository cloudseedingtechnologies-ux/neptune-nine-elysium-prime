import { Server as SocketIOServer } from 'socket.io';
import { spawn, ChildProcess } from 'child_process';
import fs from 'fs';

export function setupWebSockets(httpServer: any) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const pythonCmd = process.env.NODE_ENV === 'production' 
    ? 'python3' 
    : (fs.existsSync('venv/bin/python') ? 'venv/bin/python' : 'python3');
    
  let pythonProcess: ChildProcess | null = spawn(pythonCmd, ['python_engine/nexus_dispatcher.py']);

  pythonProcess.on('error', (err) => {
    console.error(`Failed to start Nexus Dispatcher: ${err.message}`);
    pythonProcess = null;
  });

  pythonProcess.stdout?.on('data', (data) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const payload = JSON.parse(line);
        // Broadcast all JSON packets under agent_telemetry
        io.emit('agent_telemetry', payload);
        // Also broadcast specific event type (e.g., fft_frame, sdr_status, ports_scanned)
        if (payload.event) {
          io.emit(payload.event, payload);
        }
      } catch (e) {
        // Fallback for non-JSON print statements
        io.emit('python_engine_telemetry', { stream: 'stdout', payload: line });
      }
    }
  });

  pythonProcess.stderr?.on('data', (data) => {
    io.emit('python_engine_telemetry', { stream: 'stderr', payload: data.toString() });
  });

  pythonProcess.on('close', (code) => {
    console.log(`Nexus Dispatcher exited with code ${code}`);
    pythonProcess = null;
  });

  io.on('connection', (socket) => {
    console.log('Client connected to Nexus Socket.IO:', socket.id);
    
    // Announce connection to client
    socket.emit('agent_telemetry', {
      event: "SYS_CONNECT",
      message: "Socket.IO Bridge Active",
      timestamp: Date.now()
    });

    // Listen for commands from the React frontend to run specific agents or radio tools
    socket.on('dispatch_agent', (data: { action: string, [key: string]: any }) => {
      console.log(`Received dispatch command:`, data);
      if (pythonProcess && pythonProcess.stdin) {
        pythonProcess.stdin.write(JSON.stringify(data) + '\n');
      } else {
        socket.emit('error', { message: 'Nexus Dispatcher is offline.' });
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected from Nexus:', socket.id);
    });
  });

  return io;
}
