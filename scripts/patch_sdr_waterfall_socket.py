import re

with open("src/components/SdrWaterfall.tsx", "r") as f:
    code = f.read()

# Let's ensure the quantumMode flag is passed via the websocket
code = code.replace(
    "socket.emit('backend_command', { action: 'run_baofeng_sdr', freq: freq });",
    "socket.emit('backend_command', { action: 'run_baofeng_sdr', freq: freq, quantum_mode: qMode });"
)
# There's another socket.emit inside useEffect
code = code.replace(
    "socket?.emit('backend_command', { action: 'run_baofeng_sdr', freq: activeFreq });",
    "socket?.emit('backend_command', { action: 'run_baofeng_sdr', freq: activeFreq, quantum_mode: quantumMode });"
)

# And when quantumMode changes, we should restart the SDR stream to apply it
restart_hook = """  // Restart SDR stream when quantum mode changes
  useEffect(() => {
    if (socketConnected && socket && isRunning) {
      socket.emit('backend_command', { action: 'run_baofeng_sdr', freq: activeFreq, quantum_mode: quantumMode });
    }
  }, [quantumMode]);"""

if "// Restart SDR stream when quantum mode changes" not in code:
    code = code.replace(
        "  // Process incoming FFT data",
        restart_hook + "\n\n  // Process incoming FFT data"
    )

with open("src/components/SdrWaterfall.tsx", "w") as f:
    f.write(code)

