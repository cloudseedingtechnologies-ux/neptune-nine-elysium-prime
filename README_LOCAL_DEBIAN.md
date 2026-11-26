# 📻 NEPTUNE ELYSIUM PRIME • LOCAL DEBIAN 12 SETUP & HARDWARE GUIDE
### Target: ASUS Z690 • Intel Core i7 12th Gen • 32GB DDR5 • NVIDIA RTX 3090 (24GB) • Debian 12 Bookworm
### Radio Hardware: Baofeng DM-32 / DM-32UV (DMR Tier I & II) • UV-5R • B-Tech PC03 FTDI Cable

---

## 🚀 Why Run Locally on Debian 12?
1. **Physical Cable Link:** Your B-Tech PC03 cable is plugged into the physical USB port of your ASUS Z690 motherboard (`/dev/ttyUSB0`). Running locally allows direct serial EEPROM flashing.
2. **True Air-Gapped Off-Grid:** No internet connection or cloud needed. Everything runs on local Python DSP and Node.js.
3. **NVIDIA RTX 3090 Hardware Acceleration:** Leverages your 10,496 CUDA cores and 24GB VRAM for live SDR FFT waterfall rendering and RF signal classification.

---

## ⚡ 1-Minute Local Setup on Debian 12

Open a terminal on your Debian 12 workstation and run:

```bash
# 1. Enter the project folder
cd neptune-elysium-prime

# 2. Run the automated Debian 12 installer
bash scripts/install_debian.sh
```

### What `install_debian.sh` does automatically:
- Installs necessary Debian packages (`python3-venv`, `librtlsdr-dev`, `rtl-sdr`, `build-essential`)
- Configures udev rules in `/etc/udev/rules.d/99-baofeng-btech.rules` so you can access `/dev/ttyUSB0` without sudo
- Adds your user to the `dialout` and `plugdev` groups
- Creates an isolated Python virtual environment (`venv/`) and installs `numpy`, `scipy`, `pyserial`, `pyrtlsdr`
- Creates a desktop shortcut: **"NEPTUNE Baofeng SDR"** in your application menu and on `~/Desktop`

---

## 🔌 Connecting & Programming Your Baofeng Radio

1. **Plug in the Cable:** Plug the B-Tech PC03 cable into a USB 2.0 or 3.0 port on the ASUS Z690 motherboard.
2. **Connect to Radio:** Insert the Kenwood 2-pin K-type plug firmly into the side of your Baofeng DM-32UV or UV-5R until it clicks flush.
3. **Turn Power On:** Turn the volume knob to approximately 60–70% volume.
4. **Launch the Suite:**
   ```bash
   ./launch.sh
   # Or click the "NEPTUNE Baofeng SDR" desktop shortcut!
   ```
5. Open your browser to `http://localhost:3000`.
6. Select **/dev/ttyUSB0** and your radio model (**DM-32 / DM-32UV** or **UV-5R**).
7. Click **TEST CABLE LINK** or **READ FROM RADIO** to pull the memory map, or edit the 128 channels and click **WRITE TO RADIO**!

---

## 🌐 If Viewing in Google AI Studio Preview

If the preview inside AI Studio appears blank or stuck:
1. **Third-Party Cookies:** Chrome/Brave blocks iframe cookies by default. Click the **Shield / Eye icon** in Chrome's URL address bar and choose **"Allow third-party cookies"**.
2. **Direct Browser Tab:** Open the development URL directly in a full browser tab:
   - `https://ais-dev-jc6ejg36ksceqjfgkxqlcc-54760451844.us-east5.run.app`
   - `https://ais-pre-jc6ejg36ksceqjfgkxqlcc-54760451844.us-east5.run.app`
