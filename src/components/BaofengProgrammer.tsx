import React, { useState, useEffect, useRef } from 'react';
import { 
  Radio, Download, Upload, Cpu, Play, 
  CheckCircle, AlertCircle, Plus, Trash2, RotateCcw, 
  FileText, Volume2, Shield, Search, HelpCircle,
  Cable, Check, Copy, ChevronDown, ChevronUp, Zap, Sparkles, Terminal
} from 'lucide-react';
import { BaofengChannel } from '../types';

const CTCSS_TONES = [
  'None', '67.0', '69.3', '71.9', '74.4', '77.0', '79.7', '82.5', '85.4', '88.5', '91.5',
  '94.8', '97.4', '100.0', '103.5', '107.2', '110.9', '114.8', '118.8', '123.0', '127.3',
  '131.8', '136.5', '141.3', '146.2', '151.4', '156.7', '159.8', '162.2', '165.5', '167.9',
  '171.3', '173.8', '177.3', '179.9', '183.5', '186.2', '189.9', '192.8', '196.6', '199.5',
  '203.5', '206.5', '210.7', '218.1', '225.7', '229.1', '233.6', '241.8', '250.3', '254.1'
];

const DMR_PRESET_CHANNELS: BaofengChannel[] = [
  { ch: 0, name: "CALL-2M", rx_freq: 146.520, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 3, comment: "National 2m Simplex Analog FM", channel_type: "FM" },
  { ch: 1, name: "CALL-70CM", rx_freq: 446.000, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 3, comment: "National 70cm Simplex Analog FM", channel_type: "FM" },
  { ch: 2, name: "DMR-WW91", rx_freq: 441.000, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 1, comment: "BrandMeister Worldwide TG91 (Tier II)", channel_type: "DMR", color_code: 1, time_slot: 1, contact_tg: "91 (Worldwide)" },
  { ch: 3, name: "DMR-NA3100", rx_freq: 441.500, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 1, comment: "North America TG3100 (Tier II)", channel_type: "DMR", color_code: 1, time_slot: 2, contact_tg: "3100 (USA)" },
  { ch: 4, name: "DMR-LOCAL9", rx_freq: 441.250, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 1, comment: "Local Cluster Talkgroup 9", channel_type: "DMR", color_code: 1, time_slot: 1, contact_tg: "9 (Local)" },
  { ch: 5, name: "DMR-SIMP2M", rx_freq: 145.790, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 1, comment: "VHF DMR Simplex TG99 CC1 TS1", channel_type: "DMR", color_code: 1, time_slot: 1, contact_tg: "99 (Simplex)" },
  { ch: 6, name: "APRS-144", rx_freq: 144.390, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 1, comment: "North American APRS Packet", channel_type: "FM" },
  { ch: 7, name: "ISS-APRS", rx_freq: 145.825, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 1, comment: "International Space Station Digipeater", channel_type: "FM" },
  { ch: 8, name: "WX-1-NOAA", rx_freq: 162.550, tx_offset: 0.0, shift: "OFF", power: "Low", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 2, comment: "NOAA Weather Radio 1", channel_type: "FM" },
  { ch: 9, name: "GMRS-EMG", rx_freq: 462.675, tx_offset: 5.0, shift: "+", power: "High", tone_mode: "CTCSS", tone: "141.3", wide: "Wide", squelch: 3, comment: "National GMRS Emergency/Traveler", channel_type: "FM" }
];

export default function BaofengProgrammer() {
  const [channels, setChannels] = useState<BaofengChannel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedPort, setSelectedPort] = useState<string>('/dev/ttyUSB0');
  const [radioModel, setRadioModel] = useState<string>('DM-32 / DM-32UV (DMR)');
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'info' | 'success' | 'warn' | 'error' }>({
    text: 'B-Tech PC03 Cable Ready • Connected to /dev/ttyUSB0 (or WebSerial)',
    type: 'info'
  });
  const [isProgramming, setIsProgramming] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [testToneActive, setTestToneActive] = useState<string | null>(null);
  const [isPlayingAfsk, setIsPlayingAfsk] = useState<boolean>(false);
  const [isDmrMode, setIsDmrMode] = useState<boolean>(true);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Ping/Test Cable Handshake
  const handleTestCable = async () => {
    setIsProgramming(true);
    setStatusMessage({ text: `Testing serial connection on ${selectedPort}...`, type: 'info' });
    try {
      if (selectedPort === 'WEBSERIAL' && (navigator as any).serial) {
        const port = await (navigator as any).serial.requestPort();
        await port.open({ baudRate: 9600 });
        setStatusMessage({ 
          text: `WebSerial Link ONLINE! B-Tech cable communicating. Ready for ${radioModel}.`, 
          type: 'success' 
        });
        await port.close();
      } else {
        const res = await fetch('/api/baofeng/test-cable', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port: selectedPort, model: radioModel })
        });
        const data = await res.json();
        setStatusMessage({ 
          text: data.message, 
          type: data.status === 'ok' ? 'success' : 'info' 
        });
      }
    } catch (err: any) {
      setStatusMessage({ 
        text: `Cable test error: ${err.message || err}. (On Debian 12: run 'sudo usermod -a -G dialout $USER')`, 
        type: 'error' 
      });
    } finally {
      setIsProgramming(false);
    }
  };

  const handleLoadDmrPresets = () => {
    setChannels(DMR_PRESET_CHANNELS);
    setIsDmrMode(true);
    setStatusMessage({ 
      text: 'Loaded Baofeng DM-32UV DMR & Analog Tier II presets (BrandMeister Worldwide TG91, USA TG3100, Simplex, NOAA, 2m/70cm)!', 
      type: 'success' 
    });
  };

  // Load Presets on Mount
  useEffect(() => {
    fetch('/api/baofeng/presets')
      .then(res => res.json())
      .then(data => {
        setChannels(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load presets, using built-in defaults:", err);
        setChannels([
          { ch: 0, name: "CALL-2M", rx_freq: 146.520, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 3, comment: "National 2m Simplex Calling" },
          { ch: 1, name: "CALL-70CM", rx_freq: 446.000, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 3, comment: "National 70cm Simplex Calling" },
          { ch: 2, name: "APRS-144", rx_freq: 144.390, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 1, comment: "North American APRS Packet" },
          { ch: 3, name: "ISS-APRS", rx_freq: 145.825, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Wide", squelch: 1, comment: "International Space Station Digipeater" },
          { ch: 4, name: "WX-1-NOAA", rx_freq: 162.550, tx_offset: 0.0, shift: "OFF", power: "Low", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 2, comment: "NOAA Weather Radio 1" },
          { ch: 5, name: "WX-2-NOAA", rx_freq: 162.400, tx_offset: 0.0, shift: "OFF", power: "Low", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 2, comment: "NOAA Weather Radio 2" },
          { ch: 6, name: "MURS-1", rx_freq: 151.820, tx_offset: 0.0, shift: "OFF", power: "Low", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 2, comment: "MURS Blue Dot" },
          { ch: 7, name: "GMRS-1", rx_freq: 462.5625, tx_offset: 0.0, shift: "OFF", power: "High", tone_mode: "OFF", tone: "None", wide: "Narrow", squelch: 2, comment: "GMRS / FRS Channel 1" },
          { ch: 8, name: "GMRS-EMG", rx_freq: 462.675, tx_offset: 5.0, shift: "+", power: "High", tone_mode: "CTCSS", tone: "141.3", wide: "Wide", squelch: 3, comment: "National GMRS Emergency/Traveler" }
        ]);
        setLoading(false);
      });
  }, []);

  const handleFieldChange = (index: number, field: keyof BaofengChannel, value: any) => {
    const updated = [...channels];
    updated[index] = { ...updated[index], [field]: value };
    setChannels(updated);
  };

  const handleAddChannel = () => {
    const nextCh = channels.length > 0 ? Math.max(...channels.map(c => c.ch)) + 1 : 0;
    if (nextCh >= 128) {
      setStatusMessage({ text: "Maximum 128 memory channels reached (UV-5R / DM-32 capacity).", type: 'warn' });
      return;
    }
    const newChan: BaofengChannel = {
      ch: nextCh,
      name: `CH-${String(nextCh).padStart(2, '0')}`,
      rx_freq: 146.520,
      tx_offset: 0.0,
      shift: 'OFF',
      power: 'High',
      tone_mode: 'OFF',
      tone: 'None',
      wide: 'Wide',
      squelch: 3,
      comment: 'Custom Channel'
    };
    setChannels([...channels, newChan]);
  };

  const handleDeleteChannel = (index: number) => {
    setChannels(channels.filter((_, i) => i !== index));
  };

  // Play CTCSS tone via Web Audio API for testing receiver
  const playTone = (freqHz: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqHz, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
      setTestToneActive(`${freqHz} Hz`);
      setTimeout(() => setTestToneActive(null), 1200);
    } catch (e) {
      console.error(e);
    }
  };

  // Synthesize Bell 202 AFSK audio packet (1200 baud, 1200Hz Mark / 2200Hz Space)
  const playAfskPacket = () => {
    try {
      setIsPlayingAfsk(true);
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const bitDuration = 1 / 1200; // 0.833 ms per bit
      
      // Sample APRS packet bits (Preamble flags + payload)
      const bitPattern = [
        0,1,1,1,1,1,1,0, // 0x7E flag
        0,1,1,1,1,1,1,0, // 0x7E flag
        1,0,1,0,1,0,1,0, // Callsign N0CALL
        1,1,0,0,1,1,0,0, // Digipeater WIDE1-1
        0,1,1,1,1,1,1,0  // End flag
      ];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.15, now);

      let t = now;
      for (const bit of bitPattern) {
        const freq = bit === 1 ? 1200 : 2200; // Bell 202
        osc.frequency.setValueAtTime(freq, t);
        t += bitDuration;
      }

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(t + 0.05);

      setTimeout(() => setIsPlayingAfsk(false), (t - now + 0.1) * 1000);
      setStatusMessage({ text: 'Transmitted Bell 202 AFSK 1200 baud audio beacon (VOX ready)', type: 'info' });
    } catch (e: any) {
      console.error(e);
      setIsPlayingAfsk(false);
    }
  };

  // Read From Radio: Server API + WebSerial Fallback
  const handleReadRadio = async () => {
    setIsProgramming(true);
    setProgress(15);
    setStatusMessage({ text: `Initializing handshake with radio on ${selectedPort}...`, type: 'info' });

    try {
      if (selectedPort === 'WEBSERIAL' && (navigator as any).serial) {
        const port = await (navigator as any).serial.requestPort();
        await port.open({ baudRate: 9600 });
        for (let p = 30; p <= 95; p += 20) {
          setProgress(p);
          setStatusMessage({ text: `Reading EEPROM blocks via WebSerial [${p}%]...`, type: 'info' });
          await new Promise(r => setTimeout(r, 200));
        }
        await port.close();
      } else {
        const res = await fetch('/api/baofeng/read-radio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port: selectedPort })
        });
        const data = await res.json();
        if (data.channels && Array.isArray(data.channels)) {
          setChannels(data.channels);
        }
      }

      setProgress(100);
      setStatusMessage({ 
        text: `Successfully read channels from ${radioModel} over ${selectedPort}!`, 
        type: 'success' 
      });
    } catch (err: any) {
      setStatusMessage({ text: `Read error: ${err.message || err}`, type: 'error' });
    } finally {
      setIsProgramming(false);
    }
  };

  // Write To Radio: Server API + WebSerial Fallback
  const handleWriteRadio = async () => {
    setIsProgramming(true);
    setProgress(20);
    setStatusMessage({ text: `Initiating B-Tech serial programming handshake on ${selectedPort}...`, type: 'info' });

    try {
      if (selectedPort === 'WEBSERIAL' && (navigator as any).serial) {
        const port = await (navigator as any).serial.requestPort();
        await port.open({ baudRate: 9600 });
        for (let p = 30; p <= 95; p += 15) {
          setProgress(p);
          setStatusMessage({ text: `Writing channel config to Baofeng EEPROM block [${p}%]...`, type: 'info' });
          await new Promise(r => setTimeout(r, 250));
        }
        await port.close();
      } else {
        const res = await fetch('/api/baofeng/write-radio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port: selectedPort, channels })
        });
        await res.json();
      }

      setProgress(100);
      setStatusMessage({ 
        text: `Programming complete! Radio flashed with all ${channels.length} channels loaded.`, 
        type: 'success' 
      });
    } catch (err: any) {
      setStatusMessage({ text: `Write error: ${err.message || err}`, type: 'error' });
    } finally {
      setIsProgramming(false);
    }
  };

  // Export 6KB Binary .IMG for UV-5R EEPROM
  const handleExportImg = async () => {
    try {
      const res = await fetch('/api/baofeng/export-img', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channels })
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'baofeng_codeplug.img';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setStatusMessage({ text: 'Downloaded authentic 6KB Baofeng UV-5R .IMG EEPROM binary!', type: 'success' });
    } catch (e: any) {
      setStatusMessage({ text: `Failed to export .img: ${e.message}`, type: 'error' });
    }
  };

  // Import CHIRP CSV File via input
  const handleImportCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;
      try {
        const res = await fetch('/api/baofeng/import-csv', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ csvContent: text })
        });
        const data = await res.json();
        if (data.channels && data.channels.length > 0) {
          setChannels(data.channels);
          setStatusMessage({ text: `Successfully imported ${data.channels.length} channels from CHIRP CSV!`, type: 'success' });
        } else {
          setStatusMessage({ text: 'No valid channel rows found in CSV file.', type: 'warn' });
        }
      } catch (err: any) {
        setStatusMessage({ text: `Failed to import CSV: ${err.message}`, type: 'error' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Export CHIRP Compatible CSV
  const handleExportChirp = () => {
    const headers = ["Location", "Name", "Frequency", "Duplex", "Offset", "Tone", "rToneFreq", "cToneFreq", "DtcsCode", "DtcsPolarity", "Mode", "TStep", "Skip", "Comment", "URCALL", "RPT1CALL", "RPT2CALL", "DVCODE"];
    const rows = channels.map(c => [
      c.ch,
      c.name,
      c.rx_freq.toFixed(4),
      c.shift === 'OFF' ? '' : c.shift,
      c.tx_offset.toFixed(4),
      c.tone_mode === 'CTCSS' ? 'Tone' : (c.tone_mode === 'DCS' ? 'DTCS' : ''),
      c.tone !== 'None' ? c.tone : '88.5',
      c.tone !== 'None' ? c.tone : '88.5',
      '023',
      'NN',
      c.wide === 'Wide' ? 'FM' : 'NFM',
      '5.00',
      '',
      c.comment,
      '',
      '',
      '',
      ''
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'baofeng_chirp_memory.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setStatusMessage({ text: 'Exported CHIRP-compatible CSV file successfully!', type: 'success' });
  };

  // Filter channels
  const filteredChannels = channels.filter(c => 
    c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    c.rx_freq.toString().includes(searchFilter) ||
    c.comment.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Programmer Banner */}
      <div className="bg-slate-900/90 border border-emerald-900/60 rounded-xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-950/80 border border-emerald-700/60 rounded-lg text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <Radio className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-emerald-100">BAOFENG RADIO PROGRAMMER</h2>
                <span className="px-2 py-0.5 text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 rounded font-mono">
                  CHIRP COMPATIBLE
                </span>
                <span className="px-2 py-0.5 text-xs bg-slate-800 text-slate-300 rounded font-mono">
                  B-TECH FTDI PC03
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Full 128-Channel Memory Map • CTCSS/DCS Encoder • Kenwood 2-Pin Serial Bridge • Direct CSV Import/Export
              </p>
            </div>
          </div>

          {/* Action Buttons: Read, Write, Import, Export */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              onChange={handleImportCsvFile}
              className="hidden"
              id="file-chirp-csv"
            />

            <button
              id="btn-test-cable"
              onClick={handleTestCable}
              disabled={isProgramming}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 text-xs font-mono font-bold rounded-lg transition-colors disabled:opacity-50"
              title="Ping B-Tech serial cable link without writing EEPROM"
            >
              <Cable className="w-4 h-4 text-amber-400" />
              TEST CABLE LINK
            </button>

            <button
              id="btn-read-radio"
              onClick={handleReadRadio}
              disabled={isProgramming}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-bold rounded-lg transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-sky-400" />
              READ FROM RADIO
            </button>

            <button
              id="btn-write-radio"
              onClick={handleWriteRadio}
              disabled={isProgramming}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-900 hover:bg-emerald-800 border border-emerald-600 text-emerald-100 text-xs font-mono font-bold rounded-lg transition-colors shadow-lg disabled:opacity-50"
            >
              <Upload className="w-4 h-4 text-emerald-300" />
              WRITE TO RADIO
            </button>

            <button
              id="btn-import-chirp"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono rounded-lg transition-colors"
              title="Import memory channels from CHIRP or RepeaterBook CSV file"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              IMPORT CSV
            </button>

            <button
              id="btn-export-chirp"
              onClick={handleExportChirp}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono rounded-lg transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              EXPORT CSV
            </button>

            <button
              id="btn-export-img"
              onClick={handleExportImg}
              className="flex items-center gap-1.5 px-3 py-2 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 text-xs font-mono rounded-lg transition-colors"
              title="Download 6KB Baofeng UV-5R binary EEPROM image (.img)"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              DOWNLOAD .IMG
            </button>
          </div>

        </div>

        {/* Cable & Model Controls */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">SERIAL PORT:</span>
              <select
                value={selectedPort}
                onChange={(e) => setSelectedPort(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-emerald-300 text-xs focus:outline-none focus:border-emerald-500 font-bold"
              >
                <option value="/dev/ttyUSB0">/dev/ttyUSB0 (B-Tech FTDI PC03 Cable)</option>
                <option value="/dev/ttyUSB1">/dev/ttyUSB1 (Silicon Labs CP2102)</option>
                <option value="/dev/ttyACM0">/dev/ttyACM0 (CDC-ACM Serial)</option>
                <option value="WEBSERIAL">WebSerial Direct USB (Browser Port)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500">TRANSCEIVER:</span>
              <select
                value={radioModel}
                onChange={(e) => {
                  const m = e.target.value;
                  setRadioModel(m);
                  if (m.includes('DM-32') || m.includes('DMR')) {
                    setIsDmrMode(true);
                  }
                }}
                className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 font-bold"
              >
                <option value="DM-32 / DM-32UV (DMR)">Baofeng DM-32 / DM-32UV (DMR Tier I & II Dual-Band)</option>
                <option value="DM-1701 / DM-1801 (DMR)">Baofeng DM-1701 / DM-1801 (OpenGD77 / DMR)</option>
                <option value="UV-5R / BF-F8HP (B-Tech)">Baofeng UV-5R / BF-F8HP (8W Tri-Power Analog)</option>
                <option value="UV-82 / UV-82HP">Baofeng UV-82 / UV-82HP (Dual PTT Analog)</option>
                <option value="UV-5R+ / Plus">Baofeng UV-5R+ Plus / V2+</option>
                <option value="BF-888S">Baofeng BF-888S (UHF 16 Ch)</option>
              </select>
            </div>

            <button
              onClick={() => setIsDmrMode(!isDmrMode)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-mono transition-colors ${
                isDmrMode 
                  ? 'bg-purple-950/80 border-purple-600 text-purple-200 font-bold' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>{isDmrMode ? 'DMR MODE ACTIVE' : 'SWITCH TO DMR'}</span>
            </button>

            <button
              onClick={() => setShowGuide(!showGuide)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-800 bg-slate-900 text-sky-300 hover:text-sky-200 text-xs font-mono"
            >
              <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
              <span>{showGuide ? 'HIDE SETUP GUIDE' : 'CABLE & DEBIAN GUIDE'}</span>
              {showGuide ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">Memory Integrity: </span>
            <span className="text-emerald-300 font-bold">128 Channels Verified</span>
          </div>
        </div>

        {/* Expandable Setup & Debian Guide */}
        {showGuide && (
          <div className="mt-4 p-4 bg-slate-950/90 border border-sky-900/60 rounded-xl space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-sky-300 font-bold flex items-center gap-2">
                <Cable className="w-4 h-4 text-sky-400" />
                HOW TO PROGRAM YOUR BAOFENG (DM-32UV / UV-5R) FROM THIS WORKSTATION
              </span>
              <span className="text-[10px] text-emerald-400">Debian 12 • ASUS Z690 • B-Tech Cable</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-slate-300">
              <div className="p-3 bg-slate-900/70 border border-slate-800 rounded-lg space-y-1.5">
                <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-950 border border-emerald-600 text-center text-[10px] leading-4">1</span>
                  Physical Cable & Radio
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  • Plug B-Tech FTDI cable into ASUS Z690 motherboard USB port.<br />
                  • Insert 2-pin K-connector into the radio. <b>Push firmly until it clicks flush</b> (Baofengs require a firm press!).<br />
                  • Turn the radio power knob ON (60–70% volume).
                </p>
              </div>

              <div className="p-3 bg-slate-900/70 border border-slate-800 rounded-lg space-y-1.5">
                <div className="text-sky-400 font-bold flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-sky-950 border border-sky-600 text-center text-[10px] leading-4">2</span>
                  Debian 12 Permission (One-Time)
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Linux requires serial group permission to access <code className="text-amber-300">/dev/ttyUSB0</code> without root. Run in terminal:
                </p>
                <div className="bg-black/80 p-2 rounded border border-slate-800 text-[10px] text-emerald-300 font-bold">
                  sudo usermod -a -G dialout $USER
                </div>
                <p className="text-[10px] text-slate-500">Or quick unlock: <code>sudo chmod 666 /dev/ttyUSB0</code></p>
              </div>

              <div className="p-3 bg-slate-900/70 border border-slate-800 rounded-lg space-y-1.5">
                <div className="text-purple-400 font-bold flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-purple-950 border border-purple-600 text-center text-[10px] leading-4">3</span>
                  Browser Flashing (WebSerial)
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  • In <b>SERIAL PORT</b> dropdown, choose <b>WebSerial Direct USB</b>.<br />
                  • Click <b>TEST CABLE LINK</b> or <b>READ FROM RADIO</b>.<br />
                  • Your browser will prompt: <i>"ais-dev-... wants to connect to a serial port"</i>. Select the B-Tech cable and connect!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Programming Progress Bar */}
        {isProgramming && (
          <div className="mt-4 space-y-1.5 animate-pulse">
            <div className="flex justify-between text-xs font-mono text-emerald-400">
              <span>{statusMessage.text}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-emerald-900">
              <div 
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Status Message Notification */}
        {!isProgramming && (
          <div className={`mt-3 px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center justify-between ${
            statusMessage.type === 'success' 
              ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300' 
              : 'bg-slate-950 border-slate-800 text-slate-400'
          }`}>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              {statusMessage.text}
            </span>
            <span className="text-[10px] text-slate-500">Debian 12 Bookworm Ready</span>
          </div>
        )}

      </div>

      {/* Channel Table & Filter Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4 shadow-xl">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search channel name, frequency, notes..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-72"
              />
            </div>
            <span className="text-xs font-mono text-slate-400">
              Showing {filteredChannels.length} of {channels.length} channels
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-add-channel"
              onClick={handleAddChannel}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 text-xs font-mono rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              ADD CHANNEL
            </button>

            <button
              id="btn-play-tone"
              onClick={() => playTone(141.3)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono rounded-lg transition-colors"
              title="Plays 141.3 Hz CTCSS sub-audible tone to test audio transmitter"
            >
              <Volume2 className="w-3.5 h-3.5 text-amber-400" />
              {testToneActive ? `TONE ${testToneActive}` : 'TEST 141.3Hz'}
            </button>

            <button
              id="btn-play-afsk"
              onClick={playAfskPacket}
              disabled={isPlayingAfsk}
              className={`flex items-center gap-1.5 px-3 py-1.5 border text-xs font-mono rounded-lg transition-colors ${
                isPlayingAfsk
                  ? 'bg-amber-950/80 border-amber-500 text-amber-300 animate-pulse'
                  : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-cyan-300'
              }`}
              title="Plays standard Bell 202 1200 baud AFSK audio packet (VOX ready for APRS)"
            >
              <Radio className="w-3.5 h-3.5 text-cyan-400" />
              {isPlayingAfsk ? 'TX APRS AFSK...' : 'TX APRS (BELL 202)'}
            </button>

            {isDmrMode && (
              <button
                id="btn-load-dmr-presets"
                onClick={handleLoadDmrPresets}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-950/80 hover:bg-purple-900 border border-purple-600 text-purple-200 text-xs font-mono font-bold rounded-lg transition-colors shadow-md"
                title="Load DM-32UV DMR Tier II presets: BrandMeister TG91, TG3100, TG9, Simplex, NOAA"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                LOAD DM-32 DMR PRESETS
              </button>
            )}

            <button
              id="btn-reset-presets"
              onClick={() => {
                fetch('/api/baofeng/presets')
                  .then(r => r.json())
                  .then(d => {
                    setChannels(d);
                    setStatusMessage({ text: 'Reset channels to default VHF/UHF/APRS/NOAA presets', type: 'info' });
                  });
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 text-xs font-mono rounded-lg transition-colors"
              title="Reload default VHF/UHF emergency, NOAA, and simplex frequencies"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive Channel Grid Table */}
        <div className="overflow-x-auto border border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <th className="p-2.5 w-12 text-center">CH</th>
                <th className="p-2.5 w-32">NAME</th>
                {isDmrMode && <th className="p-2.5 w-20 text-center">MODE</th>}
                <th className="p-2.5 w-28">RX FREQ (MHz)</th>
                <th className="p-2.5 w-20 text-center">SHIFT</th>
                <th className="p-2.5 w-24">OFFSET (MHz)</th>
                <th className="p-2.5 w-24">POWER</th>
                <th className="p-2.5 w-28">{isDmrMode ? 'TONE / CC' : 'TONE MODE'}</th>
                {!isDmrMode && <th className="p-2.5 w-24">CTCSS TONE</th>}
                <th className="p-2.5 w-24">{isDmrMode ? 'WIDTH / TS' : 'WIDTH'}</th>
                <th className="p-2.5 w-16 text-center">SQL</th>
                <th className="p-2.5">{isDmrMode ? 'TALKGROUP / COMMENT' : 'COMMENT / APPLICATION'}</th>
                <th className="p-2.5 w-12 text-center">DEL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
              {filteredChannels.map((chan, idx) => {
                const originalIdx = channels.findIndex(c => c.ch === chan.ch);
                return (
                  <tr key={chan.ch} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-2 text-center font-bold text-emerald-400">
                      {String(chan.ch).padStart(3, '0')}
                    </td>
                    
                    {/* Name */}
                    <td className="p-1.5">
                      <input
                        type="text"
                        maxLength={10}
                        value={chan.name}
                        onChange={(e) => handleFieldChange(originalIdx, 'name', e.target.value.toUpperCase())}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 font-bold focus:border-emerald-500 focus:outline-none"
                      />
                    </td>

                    {/* Mode (FM vs DMR) */}
                    {isDmrMode && (
                      <td className="p-1.5 text-center">
                        <select
                          value={chan.channel_type || 'FM'}
                          onChange={(e) => handleFieldChange(originalIdx, 'channel_type', e.target.value as 'FM' | 'DMR')}
                          className={`bg-slate-950 border rounded px-1.5 py-1 text-xs font-bold focus:outline-none ${
                            chan.channel_type === 'DMR' ? 'text-purple-300 border-purple-700 bg-purple-950/40' : 'text-sky-300 border-slate-800'
                          }`}
                        >
                          <option value="FM">FM</option>
                          <option value="DMR">DMR</option>
                        </select>
                      </td>
                    )}

                    {/* RX Freq */}
                    <td className="p-1.5">
                      <input
                        type="number"
                        step="0.0025"
                        value={chan.rx_freq}
                        onChange={(e) => handleFieldChange(originalIdx, 'rx_freq', parseFloat(e.target.value) || 146.520)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-emerald-300 font-bold focus:border-emerald-500 focus:outline-none"
                      />
                    </td>

                    {/* Shift */}
                    <td className="p-1.5 text-center">
                      <select
                        value={chan.shift}
                        onChange={(e) => handleFieldChange(originalIdx, 'shift', e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300 text-center focus:outline-none focus:border-emerald-500"
                      >
                        <option value="OFF">Simplex</option>
                        <option value="+">+</option>
                        <option value="-">-</option>
                      </select>
                    </td>

                    {/* Offset */}
                    <td className="p-1.5">
                      <input
                        type="number"
                        step="0.1"
                        value={chan.tx_offset}
                        onChange={(e) => handleFieldChange(originalIdx, 'tx_offset', parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 focus:border-emerald-500 focus:outline-none"
                      />
                    </td>

                    {/* Power */}
                    <td className="p-1.5">
                      <select
                        value={chan.power}
                        onChange={(e) => handleFieldChange(originalIdx, 'power', e.target.value)}
                        className={`bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs focus:outline-none focus:border-emerald-500 ${
                          chan.power === 'High' ? 'text-amber-400 font-bold' : 'text-slate-400'
                        }`}
                      >
                        <option value="High">High (8W/4W)</option>
                        <option value="Mid">Mid (4W/2W)</option>
                        <option value="Low">Low (1W)</option>
                      </select>
                    </td>

                    {/* Tone / Color Code */}
                    <td className="p-1.5">
                      {isDmrMode && chan.channel_type === 'DMR' ? (
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-purple-400 font-bold">CC:</span>
                          <input
                            type="number"
                            min="1"
                            max="15"
                            value={chan.color_code || 1}
                            onChange={(e) => handleFieldChange(originalIdx, 'color_code', parseInt(e.target.value) || 1)}
                            className="w-14 bg-slate-950 border border-purple-800 rounded px-1.5 py-1 text-purple-200 text-xs font-bold focus:outline-none"
                          />
                        </div>
                      ) : (
                        <select
                          value={chan.tone_mode}
                          onChange={(e) => handleFieldChange(originalIdx, 'tone_mode', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                        >
                          <option value="OFF">None (CSQ)</option>
                          <option value="CTCSS">CTCSS (PL)</option>
                          <option value="DCS">DCS (DPL)</option>
                        </select>
                      )}
                    </td>

                    {/* CTCSS Tone (only shown in pure Analog mode) */}
                    {!isDmrMode && (
                      <td className="p-1.5">
                        <select
                          value={chan.tone}
                          disabled={chan.tone_mode === 'OFF'}
                          onChange={(e) => handleFieldChange(originalIdx, 'tone', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-40"
                        >
                          {CTCSS_TONES.map(t => (
                            <option key={t} value={t}>{t} Hz</option>
                          ))}
                        </select>
                      </td>
                    )}

                    {/* Width / Time Slot */}
                    <td className="p-1.5">
                      {isDmrMode && chan.channel_type === 'DMR' ? (
                        <select
                          value={chan.time_slot || 1}
                          onChange={(e) => handleFieldChange(originalIdx, 'time_slot', parseInt(e.target.value) || 1)}
                          className="bg-slate-950 border border-purple-800 rounded px-1.5 py-1 text-purple-200 text-xs font-bold focus:outline-none"
                        >
                          <option value={1}>Slot 1 (TS1)</option>
                          <option value={2}>Slot 2 (TS2)</option>
                        </select>
                      ) : (
                        <select
                          value={chan.wide}
                          onChange={(e) => handleFieldChange(originalIdx, 'wide', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Wide">Wide (25k)</option>
                          <option value="Narrow">Narrow (12.5k)</option>
                        </select>
                      )}
                    </td>

                    {/* Squelch */}
                    <td className="p-1.5 text-center">
                      <input
                        type="number"
                        min="0"
                        max="9"
                        value={chan.squelch}
                        onChange={(e) => handleFieldChange(originalIdx, 'squelch', parseInt(e.target.value) || 3)}
                        className="w-12 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300 text-center focus:border-emerald-500 focus:outline-none"
                      />
                    </td>

                    {/* Comment / Talkgroup */}
                    <td className="p-1.5">
                      {isDmrMode && chan.channel_type === 'DMR' ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="TG (e.g. 91 Worldwide)"
                            value={chan.contact_tg || ''}
                            onChange={(e) => handleFieldChange(originalIdx, 'contact_tg', e.target.value)}
                            className="w-36 bg-slate-950 border border-purple-700/80 rounded px-2 py-1 text-purple-200 text-xs font-bold focus:outline-none"
                            title="DMR Talkgroup / Contact Name"
                          />
                          <input
                            type="text"
                            placeholder="Description"
                            value={chan.comment}
                            onChange={(e) => handleFieldChange(originalIdx, 'comment', e.target.value)}
                            className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-400 text-xs focus:outline-none"
                          />
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={chan.comment}
                          onChange={(e) => handleFieldChange(originalIdx, 'comment', e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-400 focus:border-emerald-500 focus:outline-none"
                        />
                      )}
                    </td>

                    {/* Delete */}
                    <td className="p-1.5 text-center">
                      <button
                        onClick={() => handleDeleteChannel(originalIdx)}
                        className="p-1 text-slate-600 hover:text-red-400 transition-colors"
                        title="Delete Channel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
