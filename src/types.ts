export interface BaofengChannel {
  ch: number;
  name: string;
  rx_freq: number;
  tx_offset: number;
  shift: 'OFF' | '+' | '-';
  power: 'High' | 'Mid' | 'Low';
  tone_mode: 'OFF' | 'CTCSS' | 'DCS';
  tone: string;
  wide: 'Wide' | 'Narrow';
  squelch: number;
  comment: string;
  // DMR Extensions (for DM-32 / DM-32UV / DM-1701 / OpenGD77)
  channel_type?: 'FM' | 'DMR';
  color_code?: number; // 1-15
  time_slot?: 1 | 2;
  contact_tg?: string; // e.g. "91 (Worldwide)" or "3100 (USA)"
  dmr_id?: string;
}

export interface HardwareInfo {
  motherboard: string;
  cpu: string;
  ram: string;
  gpu: string;
  vram: string;
  cuda_cores: number;
  cuda_compute: string;
  tensor_cores: number;
  os: string;
  btech_cable: {
    status: string;
    port: string;
    chipset: string;
    baudrate: number;
    handshake: string;
  };
  rtl_sdr: {
    status: string;
    device: string;
    tuning_range: string;
    bandwidth: string;
  };
}

export interface KnowledgeItem {
  id?: string;
  title?: string;
  name?: string;
  description?: string;
  _category?: string;
  category?: string;
  field?: string;
  domain?: string;
  codeSnippet?: string;
  raw_json?: string;
  [key: string]: any;
}
