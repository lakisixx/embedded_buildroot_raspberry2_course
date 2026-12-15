# EE/CS 4820 — Embedded Linux Systems & Device Drivers

An interactive, university-level embedded Linux course and laboratory reference built around bringing up a **Raspberry Pi 2 Model B v1.1 (`BCM2836`)** with **Buildroot 2026.08**, engineering a **Linux 6.x kernel character device driver** for a **28BYJ-48 / ULN2003AN** stepper motor, and deploying over **wired Ethernet + SSH/SCP**.

## Course Highlights

- **20 Structured Modules (`m00`–`m19`)** across four phases:
  - **Phase I — Buildroot, Boot & Hardware Bring-Up (`m01`–`m05`):** Host virtualization, GNU coreutils compliance, `raspberrypi2_defconfig`, `menuconfig`, `sdcard.img` MBR/FAT32/ext4 layout, `dd` flashing, local HDMI/USB console, and verified 28BYJ-48 / ULN2003AN / J8 header wiring (`BCM 17, 18, 27, 22` → kernel GPIOs `529, 530, 539, 534`).
  - **Phase I (Driver Engineering) (`m06`–`m08`):** Character devices, `ioctl()` ABI encoding, `copy_from_user()`, Linux 2.4 → 6.x API migration, out-of-tree Kbuild `Makefile`, `pinctrl-bcm2835` dynamic base `512` discovery, `stepper_driver.c` evolution (`v1.0` → `v5.0` with `hrtimer`, `spinlock_t`, `miscdevice`, and shared `stepper_ioctl.h`), and `BR2_ROOTFS_OVERLAY`.
  - **Phase II — Headless Network Workflow (`m09`):** Direct Ethernet setup (`192.168.0.0/24`), VMware `VMnet0` physical NIC bridging, persistent `nmcli` static IPv4, ED25519 SSH key provisioning, and sub-2-second `make` → `scp` → `ssh` iteration.
  - **Phase III & IV — Production BSP & Kernel Internals (`m10`–`m18`):** `BR2_EXTERNAL` & `$(eval $(kernel-module))`, Device Tree `.dts` overlays + `devm_gpiod_get_array()`, `printk`/Oops/`strace`/`gdbserver`, hardware IRQs, `libgpiod`, PWM/I2C/SPI, `devtmpfs`/`mdev`/`SNNfoo`, `mmap()` & BCM2836 DMA bus addresses, block devices & `sk_buff` (`SMSC LAN9514`), system hardening (`makeusers`, `makedev`, SquashFS, CycloneDX SBOM), and a 5-case diagnostic practical.
  - **Reference & Assessment (`m19`):** Searchable 35-case troubleshooting encyclopedia, CLI glossary, and 20-question interactive exam.
- **15 Inline Vector Diagrams (SVG)** supporting Light and Dark themes.
- **22 Interactive Simulators & Labs** (live 28BYJ-48 rotor commutation, `ioctl` bitfield encoder, `sdcard.img` MiB/MB calculator, `BR2_EXTERNAL` tree explorer, `hrtimer` latency simulator, network fault simulator, code audit, and quiz).

## Repository Structure

```text
.
├── index.html                  # Course portal shell (works directly via file://)
├── assets/
│   ├── app.js                  # Navigation, search index, progress & theme state
│   ├── diagrams.js             # 14 inline SVG schematics & architecture diagrams
│   ├── simulators.js           # 22 interactive labs, 35 fault cases, 20-Q exam
│   └── styles.css              # Light/Dark theme & print layout styling
├── modules/
│   ├── part1-foundations.js    # Modules 00–03
│   ├── part2-boot-hw.js        # Modules 04–05
│   ├── part3-driver.js         # Modules 06–08
│   ├── part4-network-ref.js    # Modules 09 & 19
│   ├── part5-advanced.js       # Modules 10–13
│   └── part6-systems.js        # Modules 14–18
└── materials/                  # Reference PDFs (ignored by default in .gitignore)
```

## Usage

No build step or Node.js runtime is required:

1. Open [`index.html`](index.html) directly in any modern browser (Chrome, Edge, Firefox).
2. Use the sidebar to jump between modules, search across all lectures/errors, toggle **Dark Mode**, or click **Full Course Scroll** (`index.html#all`) to view all 20 modules on one page.
3. Optional: If you place `Stepper_System_Presentation.pdf` in the repository root alongside `index.html`, the **Presentation PDF** button in the top bar opens it directly.

## Reference Materials

- **Buildroot User Manual (`2026.08`)** — Build pipeline, `.stamp_*` rules, `BR2_EXTERNAL`, `genimage`, hardening.
- **Linux Device Drivers (2nd Ed., Rubini & Corbet)** — Kernel/user boundaries, `ioctl`, memory allocation, interrupts, block/network drivers (bridged explicitly to Linux 6.x APIs).
- **Laboratory Bring-Up Records** — Empirical Buildroot, hardware wiring, kernel driver, and Ethernet/SSH bring-up cases on Raspberry Pi 2 Model B v1.1.
