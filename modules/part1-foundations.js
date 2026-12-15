window.COURSE_MODULES = window.COURSE_MODULES || [];

window.COURSE_MODULES.push(
  {
    id: "m00",
    group: "Course Overview",
    num: "00",
    title: "Syllabus, Hardware & Architecture",
    subtitle: "Curriculum scope, target hardware platform specification, Buildroot 2026.08 architecture, and end-to-end systems integration.",
    pills: ["BCM2836 ARMv7", "Buildroot 2026.08", "Linux 6.x", "LDD 2nd Ed.", "20 Lectures + Labs"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">EE/CS 4820 • Embedded Linux Systems &amp; Device Drivers</div>
        <h1>Syllabus, Target Architecture &amp; Course Methodology</h1>
        <p class="module-lead">
          A comprehensive university-level engineering course covering the design, construction, debugging, and headless deployment of a custom Embedded Linux platform. Topics span board bring-up on a <b>Raspberry Pi 2 Model B v1.1</b> (<code>BCM2836</code>) with <b>Buildroot 2026.08</b>, local console verification, Linux kernel character device driver engineering for a <b>28BYJ-48 / ULN2003AN</b> stepper subsystem, formal kernel code review against modern Linux 6.x standards, and Ethernet/SSH/SCP cross-development.
        </p>
        <div class="pill-row">
          <span class="pill">Target: RPi 2 B v1.1 (BCM2836 Cortex-A7)</span>
          <span class="pill">Build Host: Windows 10 → VMware → Ubuntu 26.04.1 LTS</span>
          <span class="pill">Toolchain: Bootlin arm-linux-gcc 15.3.0</span>
          <span class="pill">References: Buildroot Manual 2026.08 &amp; LDD 2nd Ed.</span>
        </div>
      </div>

      <div class="section-card">
        <h2>0.1 Learning Outcomes &amp; Four-Tier System Architecture</h2>
        <p>By completing the twenty lectures and integrated laboratory simulations, students master two-machine cross-development between an <b>x86_64 Build Host</b> (running cross-compilers, Kbuild, and image-assembly tools) and a resource-constrained <b>ARMv7 Target</b> booting a custom Linux 6.x kernel and BusyBox root filesystem from microSD storage.</p>
        ${D.systemArchitecture()}

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">Target SoC</div>
            <div class="stat-val">BCM2836</div>
            <div class="stat-note">4&times; ARM Cortex-A7 (32-bit ARMv7-A, EABIhf)</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Kernel Tree</div>
            <div class="stat-val">linux-custom</div>
            <div class="stat-note">235 MB RPi Linux source, <code>bcm2709_defconfig</code></div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Disk Image</div>
            <div class="stat-val">152 MiB</div>
            <div class="stat-note">159.4 MB decimal (FAT32 boot + 120M ext4)</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Iteration Cycle</div>
            <div class="stat-val">~7h &rarr; 2s</div>
            <div class="stat-note">Incremental make + Ethernet SSH/SCP workflow</div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <h2>0.2 Course Textual &amp; Experimental Basis</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Primary Source</th><th>Specification / Edition</th><th>Pedagogical Role in Curriculum</th></tr></thead>
            <tbody>
              <tr>
                <td><b>Reference Laboratory Bring-Up Log</b><br><code>Buildroot + RPi 2 + Stepper Subsystem</code></td>
                <td>Empirical build records, hardware schematics, kernel module iterations (<code>v1.0</code>&rarr;<code>v5.0</code>), 35 documented fault incidents, and VMware network configurations.</td>
                <td>Supplies concrete experimental artifacts, real compiler/kernel failure diagnostics, hardware verification findings (e.g., GPIO base <code>512</code> and header pinout verification), and reproducible deployment commands.</td>
              </tr>
              <tr>
                <td><b>Buildroot User Manual</b><br><code>build_root_manual.pdf</code></td>
                <td><b>Buildroot 2026.08</b> Official Documentation (140 body pages, 18 chapters + appendices).</td>
                <td>Authoritative specification for <code>output/</code> directory semantics, <code>.stamp_*</code> build targets, incremental rebuild rules (Ch. 8.2), rootfs overlays (Ch. 9.5), cross-compilation design rationale (Ch. 11.2), and <code>genimage</code> configuration (Ch. 16.3).</td>
              </tr>
              <tr>
                <td><b>Linux Device Drivers</b><br><code>Linux Device Drivers.pdf</code></td>
                <td><b>2nd Edition</b> (2001, Rubini &amp; Corbet) targeting <b>Linux 2.4</b>.</td>
                <td>Core operating-system driver theory (mechanism vs. policy, kernel/user separation, <code>ioctl</code> bitfields, <code>copy_from_user</code>, MMIO <code>ioremap</code>, synchronization)—paired explicitly with a <b>Linux 2.4 &rarr; Linux 6.x API migration bridge</b>.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-card">
        <h2>0.3 Curriculum Structure (Modules 01–19)</h2>
        <div class="compare-grid">
          <div class="compare-col">
            <h4 style="margin-top:0;color:var(--accent);">Phase I: System Bring-Up &amp; Kernel Driver Foundations</h4>
            <ul>
              <li><b>Modules 01–04:</b> Host virtualization, GNU coreutils compliance, <code>raspberrypi2_defconfig</code>, <code>menuconfig</code>, full vs. incremental builds, SD card image anatomy, flashing via <code>dd</code>, HDMI/USB console boot, and <code>ntfs-3g</code> mounting.</li>
              <li><b>Modules 05–08:</b> Electromechanics (28BYJ-48 + ULN2003AN), out-of-tree Kbuild, <code>pinctrl-bcm2835</code> dynamic base <code>512</code> discovery, bidirectional <code>stepper_driver.c</code> review and <code>v5.0</code> hardening, and <code>BR2_ROOTFS_OVERLAY</code>.</li>
            </ul>
          </div>
          <div class="compare-col">
            <h4 style="margin-top:0;color:var(--teal);">Phases II–IV: Networking, Production BSP &amp; Internals</h4>
            <ul>
              <li><b>Module 09:</b> Transition to headless Ethernet + SSH + SCP (<code>wlan0</code> hardware absence, <code>VMnet0</code> NIC pinning, persistent <code>nmcli</code> static IPv4, ED25519 keys).</li>
              <li><b>Modules 10–13:</b> Out-of-tree <code>BR2_EXTERNAL</code> &amp; <code>$(eval $(kernel-module))</code>, Device Tree <code>gpiod</code> + <code>hrtimer</code> architecture, Oops/<code>strace</code>/<code>gdbserver</code> forensics, hardware interrupts, <code>libgpiod</code>, PWM, I2C, and SPI.</li>
              <li><b>Modules 14–18:</b> Init frameworks (<code>devtmpfs</code>/<code>mdev</code>/<code>SNNfoo</code>), <code>kmalloc</code>/<code>mmap()</code>/BCM2836 DMA bus addressing, block devices &amp; <code>sk_buff</code> (<code>SMSC LAN9514</code>), system hardening (<code>makeusers</code>/<code>makedev</code>/SquashFS/SBOM), and a 5-case diagnostic practical.</li>
              <li><b>Module 19:</b> Master 35-Incident Diagnostic Encyclopedia, Command Reference &amp; 20-Question Course Examination.</li>
            </ul>
          </div>
        </div>
      </div>`;
    }
  },

  {
    id: "m01",
    group: "Phase I • Buildroot & Boot",
    num: "01",
    title: "Why Buildroot & Host Virtualization",
    subtitle: "Target ISA constraints, Yocto vs. Buildroot tradeoffs, Linux build host requirements, VM provisioning, and Ubuntu 26.04 coreutils resolution.",
    pills: ["Yocto vs Buildroot", "ARMv7 vs AArch64", "VMware 100GB", "uutils-coreutils"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 01 • Embedded Systems Foundations</div>
        <h1>Build System Selection &amp; Build Host Provisioning</h1>
        <p class="module-lead">Before compiling kernel code, two foundational platform constraints must be resolved: why a 64-bit Raspberry Pi 5 Yocto reference lab cannot execute on a 32-bit Raspberry Pi 2, and why a native POSIX Linux host is mandatory for cross-compiling embedded images.</p>
      </div>

      <div class="section-card">
        <h2>1.1 Target Hardware &amp; Instruction Set Architecture (ISA) Alignment</h2>
        <p>Starter reference materials (<code>Lab00_GettingStarted</code>) specified a <b>Raspberry Pi 5</b> target built with <b>Yocto / Poky (Scarthgap)</b>. Deploying that image onto a <b>Raspberry Pi 2 Model B v1.1</b> fails at the processor and firmware levels due to fundamental silicon differences:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Property</th><th>Reference Target (Raspberry Pi 5)</th><th>Lab Hardware (Raspberry Pi 2 B v1.1)</th><th>Architectural Consequence</th></tr></thead>
            <tbody>
              <tr><td><b>SoC</b></td><td>Broadcom <code>BCM2712</code></td><td>Broadcom <code>BCM2836</code></td><td>Peripheral MMIO base addresses, interrupt routing, and Device Tree binaries (<code>.dtb</code>) differ completely.</td></tr>
              <tr><td><b>CPU Cores &amp; ISA</b></td><td>Quad ARM Cortex-A76 (<code>64-bit aarch64</code>)</td><td>Quad ARM Cortex-A7 (<code>32-bit ARMv7-A</code>)</td><td>A 32-bit ARMv7 core raises an Undefined Instruction exception upon encountering 64-bit AArch64 machine code.</td></tr>
              <tr><td><b>Firmware &amp; Kernel</b></td><td>Yocto Linux 6.6 (<code>MACHINE="raspberrypi5"</code>)</td><td>Buildroot <code>raspberrypi2_defconfig</code> (<code>bcm2709</code>)</td><td>Incompatible GPU bootloader firmware (<code>start4.elf</code> vs. <code>start.elf</code>) halts cold initialization.</td></tr>
              <tr><td><b>ABI / Tuple</b></td><td><code>aarch64-poky-linux</code></td><td><code>arm-linux-gnueabihf</code> (hard-float EABI)</td><td>Incompatible ELF machine headers (<code>EM_AARCH64</code> vs. <code>EM_ARM</code>) and function-call register conventions.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-card">
        <h2>1.2 Architectural Comparison: Buildroot vs. Yocto vs. General-Purpose Distributions</h2>
        <div class="callout callout-book">
          <div class="callout-title">Specification Reference • Buildroot Manual (2026.08), Ch. 1 (p. 2)</div>
          <p><i>"Buildroot is a simple, efficient and easy-to-use tool to generate embedded Linux systems through cross-compilation... It can build a cross-compilation toolchain, a root filesystem, a Linux kernel image, and a bootloader for your target."</i></p>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Dimension</th><th>Yocto / Poky (BitBake)</th><th>Buildroot (GNU Make + Kconfig)</th><th>Standard Distro (RPi OS / Debian)</th></tr></thead>
            <tbody>
              <tr><td><b>Architecture</b></td><td>Layered recipes orchestrated by BitBake; produces binary package feeds (<code>.ipk</code>/<code>.rpm</code>/<code>.deb</code>).</td><td>Unified GNU Make + Kconfig tree modeled on Linux kernel configuration; outputs immutable whole-system images.</td><td>Pre-built general-purpose distribution managed on-target via <code>apt</code>.</td></tr>
              <tr><td><b>Configuration</b></td><td><code>local.conf</code>, <code>bblayers.conf</code>, <code>.bbappend</code></td><td>Interactive <code>make menuconfig</code> generating <code>.config</code></td><td>Dynamic runtime configuration on writable storage.</td></tr>
              <tr><td><b>Course Suitability</b></td><td>Steep abstraction overhead for single-board kernel driver laboratories.</td><td>Minimal BusyBox rootfs, deterministic <code>output/build/linux-custom</code> kernel headers, and matched cross-toolchain.</td><td>Multi-gigabyte footprint obscures boot scripts, <code>/dev</code> creation, and minimal init ordering.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-card">
        <h2>1.3 Linux Build Host Requirements &amp; Virtualization Setup</h2>
        <p>Buildroot cannot execute natively on Windows host filesystems for four operating-system reasons (Buildroot Manual Ch. 2, pp. 3–4):</p>
        <ol>
          <li><b>POSIX Permissions &amp; Ownership:</b> Embedded user-space components such as setuid <code>busybox</code> binaries (<code>4755</code>) and root-owned system files are synthesized under non-privileged builds via <code>fakeroot</code>. NTFS does not preserve native POSIX mode bits cleanly.</li>
          <li><b>Case-Sensitive Path Resolution:</b> Linux kernel source trees contain paths differing solely in ASCII case (e.g., netfilter headers such as <code>xt_CONNMARK.h</code> and <code>xt_connmark.h</code>), which overwrite each other on case-insensitive filesystems.</li>
          <li><b>POSIX Symbolic Links:</b> Shared library versioning (<code>libc.so.6 -&gt; libc.so</code>) and BusyBox multi-call applets rely fundamentally on Unix symlinks.</li>
          <li><b>Native Toolchain Expectations:</b> Buildroot orchestrates host compilation with standard GNU <code>bash</code>, <code>make</code>, <code>sed</code>, <code>awk</code>, <code>patch</code>, <code>cpio</code>, and <code>g++</code>.</li>
        </ol>

        <h3>Reference VM Sizing &amp; Host Prerequisite Packages</h3>
        <p>On the reference Windows 10 host (<code>AMD A6-9220</code> dual-core CPU, <code>16 GB RAM</code>, <code>953 GB ADATA SU650</code> SSD), an <b>Ubuntu 26.04.1 LTS</b> virtual machine was provisioned in <b>VMware Workstation Pro</b> (host user <code>lazar</code>). Notice in disk sizing that default <code>20.0 GB</code> virtual disks are insufficient once <code>dl/</code>, <code>output/build/</code>, kernel sources, and OS packages coexist; allocating <b>100 GB SCSI</b> and <b>8 GB RAM</b> prevents mid-build disk exhaustion.</p>

        <div class="code-block">
          <div class="code-head"><span>Required Ubuntu Build Host Packages</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>sudo apt update
sudo apt install -y build-essential git libncurses-dev python3 unzip rsync bc wget cpio libssl-dev
sudo apt install -y open-vm-tools-desktop</code></pre>
        </div>

        <div class="cmd-grid">
          <div class="cmd-token"><code>build-essential</code><p>Installs host <code>gcc</code>, <code>g++</code>, <code>make</code>, and C library headers required to build host utilities (<code>host-cmake</code>, <code>kconfig</code>).</p></div>
          <div class="cmd-token"><code>libncurses-dev</code><p>Terminal UI library required to compile and render the interactive <code>make menuconfig</code> menus.</p></div>
          <div class="cmd-token"><code>bc</code> &amp; <code>libssl-dev</code><p>Required by Linux kernel Kbuild (<code>timeconst.h</code> arithmetic via <code>bc</code>; cryptographic certs via OpenSSL headers).</p></div>
          <div class="cmd-token"><code>rsync</code> &amp; <code>cpio</code> &amp; <code>unzip</code><p><code>rsync</code> mirrors rootfs overlays; <code>cpio</code> packs archives; <code>unzip</code> extracts upstream source distributions.</p></div>
          <div class="cmd-token"><code>open-vm-tools-desktop</code><p>Enables VMware guest integrations including Shared Folders (<code>/mnt/hgfs/</code>) for host image exchange.</p></div>
        </div>

        <div class="callout callout-error">
          <div class="callout-title">Case Study CS-01 • Ubuntu 26.04 Rust <code>uutils-coreutils</code> Conflict</div>
          <p><b>Observed Symptom:</b> Running initial Buildroot host verification aborted inside <code>dependencies.mk:27</code> because Ubuntu 26.04 ships Rust-based <code>uutils-coreutils</code> as the default coreutils provider, whose <code>install</code> binary fails Buildroot's GNU compatibility test.</p>
          <p><b>Ineffective Workaround:</b> Attempting <code>update-alternatives --install /usr/bin/install install /usr/bin/ginstall</code> failed with <code>/usr/bin/ginstall does not exist</code> because standard GNU coreutils binaries were absent.</p>
          <p><b>Verified Resolution:</b> Replace the Rust coreutils metapackage with GNU coreutils cleanly:</p>
          <div class="code-block" style="margin:8px 0 0;">
            <div class="code-head"><span>Restore GNU Coreutils on Ubuntu 26.04</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
            <pre><code>sudo apt install -y coreutils-from-gnu coreutils-from-uutils- --allow-remove-essential</code></pre>
          </div>
        </div>

        <div class="callout callout-ok">
          <div class="callout-title">Diagnostic Note • Virtualized SMBus ACPI Notice</div>
          <p>During guest kernel boot, <code>piix4_smbus 0000:00:0.7: SMBus Host Controller not enabled</code> appears because virtualized VMware hardware omits a physical SMBus controller. This condition is benign and does not affect cross-compilation.</p>
        </div>

        <h3>Interactive Laboratory 1.1: Host OS &amp; Target ISA Matrix Verification</h3>
        <div class="sim-panel" id="sim-isa">
          <div class="sim-header"><div class="sim-title">Evaluate Host Environment vs. Target Hardware Compatibility</div></div>
          <div class="compare-grid" style="margin-top:0;">
            <div class="compare-col">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">Target Board Image Configuration</label>
              <select id="isa-target" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="rpi5">Yocto Raspberry Pi 5 (64-bit aarch64)</option>
                <option value="rpi2" selected>Buildroot raspberrypi2_defconfig (32-bit ARMv7)</option>
              </select>
            </div>
            <div class="compare-col">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">Build Host Environment</label>
              <select id="isa-host" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="win">Windows 10 Native PowerShell</option>
                <option value="u26_uutils">VMware Ubuntu 26.04 (Default Rust uutils)</option>
                <option value="u26_gnu" selected>VMware Ubuntu 26.04 (GNU coreutils)</option>
              </select>
            </div>
          </div>
          <div id="isa-out"></div>
        </div>
      </div>`;
    }
  },

  {
    id: "m02",
    group: "Phase I • Buildroot & Boot",
    num: "02",
    title: "Buildroot Internals: defconfig, menuconfig & Pipeline",
    subtitle: "Kconfig expansion, package selection manifest, .stamp_* pipeline tracking, initial build duration analysis, and incremental rebuild semantics.",
    pills: ["raspberrypi2_defconfig", "make menuconfig", ".stamp_*", "make -j2", "Incremental Rules"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 02 • Build System Architecture</div>
        <h1>Buildroot Configuration &amp; Internal Compilation Pipeline</h1>
        <p class="module-lead">An architectural dissection of <code>make raspberrypi2_defconfig</code>, target package configuration in <code>make menuconfig</code>, why the initial source build requires several hours on a dual-core host, and why incremental rebuilds finish in seconds.</p>
      </div>

      <div class="section-card">
        <h2>2.1 Initializing Buildroot &amp; Expanding <code>raspberrypi2_defconfig</code></h2>
        <div class="code-block">
          <div class="code-head"><span>Bootstrap Buildroot Source Tree</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>cd ~
git clone https://git.buildroot.net/buildroot
cd ~/buildroot
make raspberrypi2_defconfig
make menuconfig</code></pre>
        </div>
        <p>Using Buildroot <b>2026.08-1523-gc31459af0b</b>, executing <code>make raspberrypi2_defconfig</code> expands <code>configs/raspberrypi2_defconfig</code> and all implied Kconfig defaults into the active build manifest <code>~/buildroot/.config</code>:</p>
        <ul>
          <li><b>Target Architecture:</b> <code>arm</code> &rarr; Cortex-A7 variant, hard-float EABIhf, NEON/VFPv4 vector unit.</li>
          <li><b>External Toolchain:</b> Bootlin prebuilt glibc toolchain (<code>toolchains.bootlin.com 2026.08-1</code>, GCC <b>15.3.0</b>) installed into <code>output/host/bin/</code> under the <code>arm-linux-</code> prefix.</li>
          <li><b>Linux Kernel:</b> <code>BR2_LINUX_KERNEL=y</code> fetching the pinned Raspberry Pi kernel archive (<code>linux-21b410140c47ffab5668399f6f143c7d7b935c8b.tar.gz</code>, 235.42 MB) configured with <code>bcm2709_defconfig</code>.</li>
          <li><b>Board Hooks:</b> <code>board/raspberrypi2/post-build.sh</code> and <code>board/raspberrypi2/post-image.sh</code> invoking <code>genimage</code> to assemble <code>sdcard.img</code>.</li>
          <li><b>Root Filesystem:</b> <code>ext4</code> formatted image labeled <code>rootfs</code> with fixed size <code>120M</code>.</li>
        </ul>

        <h3>Kconfig Layers &amp; Toolchain Wrapper Inspection</h3>
        <div class="cmd-grid">
          <div class="cmd-token"><code>make menuconfig</code><p>Top-level Buildroot Kconfig editor governing CPU architecture, toolchain settings, rootfs packages, system authentication, and image formats.</p></div>
          <div class="cmd-token"><code>make linux-menuconfig</code><p>Kernel-level Kconfig interface for <code>linux-custom</code> enabling built-in drivers (<code>[*]</code>), loadable modules (<code>[M]</code>), or debugfs.</p></div>
          <div class="cmd-token"><code>make busybox-menuconfig</code><p>Selects individual POSIX utilities (<code>ls</code>, <code>ps</code>, <code>udhcpc</code>, <code>mdev</code>, <code>vi</code>) linked into <code>/bin/busybox</code>.</p></div>
          <div class="cmd-token"><code>BR2_DEBUG_WRAPPER=2</code><p>Manual Ch. 6.1.3.1 diagnostics printing exact <code>--sysroot</code> and <code>-mcpu=cortex-a7</code> compiler arguments passed by the toolchain wrapper.</p></div>
        </div>
      </div>

      <div class="section-card">
        <h2>2.2 Target System Configuration Manifest</h2>
        <div class="callout callout-error">
          <div class="callout-title">Operational Note • ncurses <code>menuconfig</code> Navigation &amp; Dependency Resolution</div>
          <ul>
            <li><b>Keybindings:</b> Letter keys jump alphabetically to matching menu entries (pressing <code>s</code> moves the cursor rather than enabling an option). Use <b>Spacebar</b> or <b><code>Y</code></b> to select <code>[*]</code>, <b><code>N</code></b> to deselect, and <b><code>/</code></b> to search symbols globally.</li>
            <li><b>Hidden Options &amp; Nested Categories:</b> Tools such as <code>spi-tools</code> remain hidden until kernel header dependencies are satisfied; searching <code>/spi-tools</code> displays exact <code>Depends on:</code> expressions. <code>libgpiod</code> resides under <code>Target packages &rarr; Libraries &rarr; Hardware handling</code>; pressing the numeric shortcut on search results navigates directly.</li>
          </ul>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Kconfig Path in <code>make menuconfig</code></th><th>Selected Option / Package</th><th>Engineering Purpose</th></tr></thead>
            <tbody>
              <tr><td><code>Target options</code></td><td><code>arm</code> / <code>cortex-a7</code></td><td>Matches BCM2836 Cortex-A7 silicon from <code>raspberrypi2_defconfig</code>.</td></tr>
              <tr><td><code>Build options</code></td><td><code>Number of jobs</code> = <code>0</code> (auto)<br><code>[*] Enable compiler cache</code> (<code>ccache</code>)</td><td>Enables multi-core parallel compilation and caches C/C++ object files across rebuild cycles.</td></tr>
              <tr><td><code>Target packages &rarr; Hardware handling</code></td><td><code>[*] i2c-tools</code>, <code>[*] spi-tools</code></td><td>Target bus inspection utilities for peripheral I2C/SPI extensions.</td></tr>
              <tr><td><code>Target packages &rarr; Libraries &rarr; Hardware handling</code></td><td><code>[*] libgpiod</code> (<code>BR2_PACKAGE_LIBGPIOD</code>)</td><td>Modern character-device GPIO library and utilities (<code>gpiodetect</code>, <code>gpioinfo</code>, <code>gpioset</code>).</td></tr>
              <tr><td><code>Target packages &rarr; Filesystem and flash utilities</code></td><td><code>[*] ntfs-3g</code></td><td>User-space FUSE driver enabling read-write mounting of Windows NTFS flash drives.</td></tr>
              <tr><td><code>Filesystem images</code></td><td><code>ext4</code>, label <code>rootfs</code>, <code>(120M) exact size</code></td><td>Defconfig partition parameter determining fixed container footprint (~152 MiB total SD image).</td></tr>
              <tr><td><code>System configuration</code></td><td><code>Root filesystem overlay directories</code> = <code>board/raspberrypi/rootfs_overlay</code></td><td>Injects cross-compiled user binaries (<code>/root/test_*</code>) and static network configs into target rootfs.</td></tr>
              <tr><td><code>Target packages &rarr; Networking applications</code></td><td><code>[*] openssh</code> (<code>sshd</code> + <code>scp</code>)<br><code>[*] wpa_supplicant</code></td><td>Provides SSH remote login and SCP deployment (with <code>wpa_supplicant</code> retained from initial wireless evaluation).</td></tr>
              <tr><td><code>System configuration</code></td><td>Static <code>/etc/network/interfaces</code> overlay on <code>eth0</code></td><td>Assigns deterministic point-to-point target IPv4 address <code>192.168.0.150/24</code>.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-card">
        <h2>2.3 Build Pipeline &amp; Directory Semantics</h2>
        ${D.buildrootPipeline()}

        <h3>Buildroot Output Hierarchy (Manual Ch. 4, p. 7)</h3>
        <div class="cmd-grid">
          <div class="cmd-token"><code>dl/</code><p>Cached upstream source archives (<code>linux-custom</code>, <code>busybox</code>, <code>cmake</code>). Retained across clean builds.</p></div>
          <div class="cmd-token"><code>output/host/</code><p>Native x86_64 host tools (<code>host-cmake</code>, <code>genimage</code>) and cross-compiler binaries (<code>bin/arm-linux-gcc</code>).</p></div>
          <div class="cmd-token"><code>output/staging/</code><p>Sysroot symlink (<code>host/arm-buildroot-linux-gnueabihf/sysroot</code>) holding development headers (<code>.h</code>) and unstripped libraries.</p></div>
          <div class="cmd-token"><code>output/build/</code><p>Unpacked per-package source trees (including <code>linux-custom/</code>) alongside <code>.stamp_*</code> phase completion markers.</p></div>
          <div class="cmd-token"><code>output/target/</code><p>Staged target filesystem with stripped binaries and no compiler headers. Real ownership and device nodes are applied via <code>fakeroot</code> at packaging time.</p></div>
          <div class="cmd-token"><code>output/images/</code><p>Bootable artifacts: <code>zImage</code>, <code>*.dtb</code>, <code>boot.vfat</code>, <code>rootfs.ext4</code>, and final <code>sdcard.img</code>.</p></div>
        </div>

        <h3>Initial Build Performance Analysis (4–7 Hours vs. Incremental 60 s)</h3>
        ${D.buildTimeChart()}
        <p>Three cumulative factors determine initial compilation runtime on a dual-core <code>AMD A6-9220</code> host: (1) Buildroot bootstraps native host build tools (<code>host-cmake 4.4.4</code>, <code>host-openssl 3.6.5</code>) from source prior to cross-compiling ARM targets; (2) <code>bcm2709_defconfig</code> enables thousands of <code>[M]</code> kernel driver modules; and (3) single-threaded execution doubles wall-clock duration relative to parallel <code>make -j2</code>.</p>

        <div class="callout callout-error">
          <div class="callout-title">Case Study CS-03 • Network Outage Recovery via Stamp Resumption</div>
          <p>When connectivity dropped while fetching <code>host-ninja-1.13.2.tar.gz</code> (reporting <code>Temporary failure in name resolution</code>), restoring network access (verifying with <code>ping -c 3 8.8.8.8</code>) and re-invoking <code>make</code> resumed without repeating <code>host-cmake</code> because finished stages retained <code>.stamp_host_installed</code> and <code>.stamp_target_installed</code> markers.</p>
        </div>

        <h3>Incremental Rebuild Rules &amp; Target Verification</h3>
        <div class="callout callout-book">
          <div class="callout-title">Buildroot Manual Ch. 8.2 (pp. 18–19) — Full vs. Incremental Rebuilds</div>
          <ul>
            <li><b>Full rebuild (<code>make clean all</code>) is required ONLY when:</b> modifying target architecture/ABI, changing toolchain or kernel headers, removing previously built packages, or replacing the rootfs skeleton.</li>
            <li><b>Incremental <code>make</code> suffices when:</b> adding new packages, updating <code>BR2_ROOTFS_OVERLAY</code> files, or editing post-build/post-image scripts.</li>
          </ul>
        </div>
        <div class="callout callout-ai">
          <div class="callout-title">Build System Verification • Non-Existent Targets &amp; Preserving Toolchains</div>
          <p>Custom convenience targets such as <code>make filesystem-rebuild</code> or <code>make rootfs-rebuild</code> do not exist in Buildroot 2026.08, and running <code>make clean</code> unnecessarily destroys the 7-hour toolchain and kernel build. Running plain <code>make</code> (or <code>make target-finalize</code> followed by <code>make</code>) re-applies rootfs overlays and invokes <code>genimage</code> in under one minute.</p>
        </div>

        <h3>Interactive Laboratory 2.1: Buildroot <code>.stamp_*</code> Incremental Decision Simulator</h3>
        <div class="sim-panel" id="sim-stamp">
          <div class="sim-header">
            <div class="sim-title">Simulate Incremental Rebuild Impact (Manual Ch. 8.2–8.3)</div>
            <div class="sim-controls">
              <select id="stamp-change" style="padding:6px 10px;border-radius:7px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);font-size:13px;">
                <option value="overlay">Modified BR2_ROOTFS_OVERLAY (added test_stepper / interfaces)</option>
                <option value="addpkg">Added new package (ntfs-3g / openssh)</option>
                <option value="driver">Edited out-of-tree ~/Desktop/stepper_driver/stepper_driver.c</option>
                <option value="ctrlc">Interrupted build (Ctrl+C or download loss)</option>
                <option value="rmpkg">Removed a package OR changed CPU arch / libc ABI</option>
              </select>
            </div>
          </div>
          <div id="stamp-out"></div>
        </div>
      </div>`;
    }
  },

  {
    id: "m03",
    group: "Phase I • Buildroot & Boot",
    num: "03",
    title: "Anatomy of sdcard.img, Boot Chain & Memory Layout",
    subtitle: "MBR disk assembly via genimage, MiB vs. MB accounting, VideoCore IV GPU-first booting, and 3G/1G ARM virtual memory.",
    pills: ["genimage", "boot.vfat vs ext4", "152 MiB vs 159.4 MB", "VideoCore IV Boot", "3G/1G Memory Split"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 03 • Storage Layout, Boot Sequence &amp; Virtual Memory</div>
        <h1>Anatomy of <code>sdcard.img</code>, Boot Chain &amp; Memory Architecture</h1>
        <p class="module-lead"><code>output/images/sdcard.img</code> is a raw sector-accurate disk image containing a Master Boot Record (MBR), a FAT32 VideoCore boot partition, and an ext4 Linux root filesystem.</p>
      </div>

      <div class="section-card">
        <h2>3.1 Inside <code>sdcard.img</code> &amp; 32-Bit ARM Virtual Memory Layout</h2>
        ${D.sdcardAndMemoryLayout()}

        <h3>Interactive Laboratory 3.1: SD Image Partition &amp; Binary/Decimal Size Calculator</h3>
        <div class="sim-panel" id="sim-sdcard">
          <div class="sim-header">
            <div class="sim-title">Interactive <code>sdcard.img</code> Partition &amp; MiB/MB Explorer</div>
            <div class="sim-controls">
              <label style="font-size:13px;font-weight:700;">ext4 Exact Size (MiB):
                <input id="sim-ext4-mb" type="range" min="20" max="256" step="10" value="120" style="vertical-align:middle;">
              </label>
            </div>
          </div>
          <div id="sim-sdcard-out"></div>
        </div>

        <div class="callout callout-deep">
          <div class="callout-title">Case Study CS-04 • Fixed Image Footprint &amp; Binary/Decimal Reporting</div>
          <p>Even with minimal user-space packages selected, <code>sdcard.img</code> consistently totals <b>152 MiB</b> (reported as <b>159.4 MB</b> in SI decimal units by Ubuntu Nautilus). In <code>Filesystem images &rarr; ext2/3/4 root filesystem</code>, the defconfig locks <code>BR2_TARGET_ROOTFS_EXT2_SIZE="120M"</code>, causing <code>mkfs.ext4</code> to allocate a 120 MiB container regardless of empty blocks. Shrinking the final image requires reducing <code>exact size</code> or switching to compressed <code>squashfs</code>, stripping unneeded <code>[M]</code> kernel modules in <code>make linux-menuconfig</code>, and auditing package sizes via <code>make graph-size</code> (Manual Ch. 8.12).</p>
        </div>
      </div>

      <div class="section-card">
        <h2>3.2 Image Generation with <code>genimage</code> (Buildroot Manual Ch. 16.3, p. 60)</h2>
        <p>Buildroot invokes <code>board/raspberrypi2/post-image.sh</code>, which drives <code>genimage</code> through three deterministic assembly operations:</p>
        <ol>
          <li><code>mkdosfs output/images/boot.vfat</code> &mdash; Formats a 32 MiB FAT32 filesystem image.</li>
          <li><code>MTOOLS_SKIP_CHECK=1 mcopy -sp -i boot.vfat ...</code> &mdash; Populates boot files in user space without root loop-mounting:
            <ul>
              <li><code>bcm2709-rpi-2-b.dtb</code> (Device Tree for RPi 2 B v1.1 BCM2836) and <code>bcm2710-rpi-2-b.dtb</code> (for v1.2 BCM2837)</li>
              <li><code>rpi-firmware/bootcode.bin</code>, <code>start.elf</code>, <code>fixup.dat</code> (Broadcom VideoCore IV GPU firmware)</li>
              <li><code>rpi-firmware/config.txt</code> (firmware hardware parameters) and <code>cmdline.txt</code> (kernel boot string specifying <code>root=/dev/mmcblk0p2 rootwait</code>)</li>
              <li><code>zImage</code> (self-decompressing 32-bit ARM Linux kernel)</li>
            </ul>
          </li>
          <li><code>hdimage(sdcard.img)</code> &mdash; Concatenates Partition 1 (<code>boot.vfat</code>) and Partition 2 (<code>rootfs.ext4</code>) and writes the 512-byte Master Boot Record (<code>writing MBR</code>).</li>
        </ol>
      </div>

      <div class="section-card">
        <h2>3.3 Raspberry Pi 2 Cold Boot Chain (Silicon to User Space)</h2>
        ${D.bootSequence()}
        <p><b>Role of the Device Tree Blob (<code>.dtb</code>):</b> Embedded ARM boards lack x86 ACPI/PCIe enumeration tables. Consequently, <code>start.elf</code> loads <code>bcm2709-rpi-2-b.dtb</code> into RAM and passes its address to <code>zImage</code>. Linux parses that device tree during boot to probe the BCM2836 interrupt controller, serial UART (<code>ttyAMA0</code>), USB-Ethernet hub (<code>SMSC LAN9514</code>), and GPIO controller (<code>pinctrl-bcm2835</code>).</p>

        <h3>Firmware Parameters: <code>config.txt</code>, <code>cmdline.txt</code> &amp; Dual DTBs</h3>
        <ul>
          <li><b>Hardware Revision Compatibility:</b> Bundling both <code>bcm2709-rpi-2-b.dtb</code> (BCM2836 v1.1) and <code>bcm2710-rpi-2-b.dtb</code> (BCM2837 v1.2) lets the same SD image boot either Raspberry Pi 2 hardware revision.</li>
          <li><b><code>config.txt</code>:</b> Parsed by <code>start.elf</code> before releasing ARM cores from reset; configures <code>kernel=zImage</code>, GPU memory allocation, and Device Tree overlays (<code>dtoverlay=...</code>, <code>dtparam=i2c_arm=on</code>).</li>
          <li><b><code>cmdline.txt</code>:</b> Passed directly into Linux <code>start_kernel()</code> (<code>root=/dev/mmcblk0p2 rootwait console=tty1 console=ttyAMA0,115200</code>), pausing root mount until MMC enumeration finishes.</li>
        </ul>

        <h3>Interactive Laboratory 3.2: ARM 32-Bit Virtual Memory &amp; BCM2836 MMIO Inspector</h3>
        <div class="sim-panel" id="sim-mem">
          <div class="sim-header"><div class="sim-title">Inspect Memory Segments, MMU Privileges &amp; MMIO Boundaries</div></div>
          <div class="tab-bar" id="mem-btns"></div>
          <div id="mem-out"></div>
        </div>
      </div>`;
    }
  }
);
