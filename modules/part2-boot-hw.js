window.COURSE_MODULES = window.COURSE_MODULES || [];

window.COURSE_MODULES.push(
  {
    id: "m04",
    group: "Phase I • Hardware & Bring-Up",
    num: "04",
    title: "Monitor + Keyboard Boot, Flashing & NTFS",
    subtitle: "Host-to-VMware image transfer, raw block flashing via dd, local HDMI/USB TTY bring-up, authentication defaults, and manual FUSE NTFS mounting.",
    pills: ["Shared Folders", "dd conv=fsync", "HDMI + USB Console", "root Login", "ntfs-3g"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 04 • Phase I Local Bring-Up Workflow</div>
        <h1>Storage Flashing, Local Console Boot &amp; External Media</h1>
        <p class="module-lead">Prior to enabling network interfaces, initial board bring-up relies on writing <code>sdcard.img</code> directly to microSD flash media and operating the target Raspberry Pi 2 directly via an HDMI display and USB keyboard on local TTY1.</p>
      </div>

      <div class="section-card">
        <h2>4.1 Host Image Exchange &amp; Raw Block Flashing</h2>
        <p>Two standard mechanisms transfer <code>~/buildroot/output/images/sdcard.img</code> from the Ubuntu build VM onto physical microSD media:</p>
        <ul>
          <li><b>VMware Shared Folders:</b> Configuring <code>VM &rarr; Settings &rarr; Options &rarr; Shared Folders &rarr; Always enabled</code> exposes a Windows host directory under <code>/mnt/hgfs/VMShare/</code> via <code>open-vm-tools-desktop</code> FUSE mounts for Windows flashing utilities (Rufus / Raspberry Pi Imager).</li>
          <li><b>Raw Block Copy via GNU <code>dd</code>:</b> Writing directly to the block device bypasses host filesystem caches and partition layers:</li>
        </ul>

        <div class="code-block">
          <div class="code-head"><span>Direct Raw Block Flashing on Linux Build Host</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>lsusb &amp;&amp; lsblk
sudo umount /dev/sdb*
sudo dd if=output/images/sdcard.img of=/dev/sdb bs=4M status=progress conv=fsync</code></pre>
        </div>

        <div class="cmd-grid">
          <div class="cmd-token"><code>lsblk</code><p>Enumerates attached block devices and partitions (e.g., <code>sda</code> VM root disk vs. <code>sdb</code> removable SD reader) to prevent overwriting host disks.</p></div>
          <div class="cmd-token"><code>if=</code> / <code>of=</code><p>Input source image (<code>sdcard.img</code>) and raw whole-disk block node (<code>/dev/sdb</code>, never partition <code>sdb1</code>).</p></div>
          <div class="cmd-token"><code>bs=4M</code><p>Issues 4 MiB I/O transfers rather than 512-byte blocks, significantly reducing flash write latency.</p></div>
          <div class="cmd-token"><code>conv=fsync</code><p>Synchronizes dirty kernel page-cache buffers to physical NAND storage before <code>dd</code> returns control.</p></div>
        </div>

        <div class="callout callout-error">
          <div class="callout-title">Case Study CS-05 • USB Card Reader Enumeration Failure vs. Partition Misinterpretation</div>
          <ul>
            <li><b>USB Bridge Failure:</b> When a host OS detects electrical plug-in yet Device Manager logs <code>Unknown USB Device (Device Descriptor Request Failed)</code> while <code>diskpart</code> omits the disk, the USB-to-SD bridge IC has failed USB descriptor enumeration. No software imager (Rufus, Etcher, or VMware passthrough) can recover until the card reader hardware is replaced or power-cycled.</li>
            <li><b>Windows "Format Disk" Prompt:</b> Once a valid Linux SD card is written and reinserted, Windows prompts to format Partition 2 simply because Windows lacks native <code>ext4</code> filesystem drivers. This prompt is normal and must be dismissed rather than mistaken for disk corruption.</li>
          </ul>
        </div>
      </div>

      <div class="section-card">
        <h2>4.2 Local Console Authentication (HDMI + USB Keyboard)</h2>
        <p>With microSD storage inserted, HDMI video connected, and a USB HID keyboard attached, the Raspberry Pi 2 initializes its VideoCore firmware, decompresses <code>zImage</code>, mounts <code>/dev/mmcblk0p2</code>, and spawns BusyBox <code>getty</code>:</p>
        <div class="code-block">
          <div class="code-head"><span>Buildroot Default Serial/HDMI Login Prompt</span></div>
          <pre><code>Welcome to Buildroot
buildroot login: root
Password:   &lt;-- Press Enter (empty password by default)
#</code></pre>
        </div>
        <div class="callout callout-error">
          <div class="callout-title">Case Study CS-06 • Default Buildroot Credentials vs. Standard Distributions</div>
          <p>Unlike Raspberry Pi OS (historically <code>pi / raspberry</code>), default Buildroot configurations authenticate user <code>root</code> with a <b>blank password</b> unless <code>System configuration &rarr; Root password</code> (<code>BR2_TARGET_GENERIC_ROOT_PASSWD</code>) is explicitly configured in <code>make menuconfig</code>. Setting non-empty credentials or key-based SSH later becomes essential before exposing network access.</p>
        </div>
      </div>

      <div class="section-card">
        <h2>4.3 Manual Storage Mounting (<code>ntfs-3g</code>) &amp; Minimal Locale Behavior</h2>
        <p>Prior to network bring-up, transferring compiled artifacts from host to target can rely on USB flash drives formatted as Windows NTFS using <code>Target packages &rarr; Filesystem and flash utilities &rarr; ntfs-3g</code>. Minimal BusyBox root filesystems do not include desktop automounting daemons (<code>udisks2</code>), so external block devices must be mounted manually:</p>

        <div class="code-block">
          <div class="code-head"><span>Inspecting &amp; Mounting an NTFS USB Drive on Target Console</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>cat /proc/filesystems        # Verify fuseblk / fuse kernel support
ls /dev/sd*                  # Identify USB block partition (/dev/sda1)
mkdir -p /mnt/usb
ntfs-3g /dev/sda1 /mnt/usb   # Mount NTFS partition read-write via FUSE
ls -lh /mnt/usb              # Verify transferred files
cat /mnt/usb/notes.txt       # Inspect text output cleanly
du -sh /mnt/usb              # Measure directory disk consumption
find / -name "test_stepper" 2&gt;/dev/null   # Search filesystem while silencing permission errors</code></pre>
        </div>

        <div class="cmd-grid">
          <div class="cmd-token"><code>cat /proc/filesystems</code><p>Lists filesystems registered by the active kernel. Presence of <code>nodev fuseblk</code> confirms user-space FUSE filesystems are operational.</p></div>
          <div class="cmd-token"><code>ntfs-3g /dev/sda1 /mnt/usb</code><p>Launches a FUSE user-space daemon translating VFS file syscalls through <code>/dev/fuse</code> onto raw NTFS disk structures.</p></div>
          <div class="cmd-token"><code>ls -lh</code> &amp; <code>du -sh</code><p><code>-l</code> prints permissions/ownership and <code>-h</code> scales byte counts into KiB/MiB units; <code>du -sh</code> summarizes total allocated space.</p></div>
          <div class="cmd-token"><code>2&gt;/dev/null</code><p>Redirects file descriptor 2 (<code>stderr</code>) to the null device so transient permission errors across virtual filesystems do not obscure matches.</p></div>
        </div>

        <div class="callout callout-error">
          <div class="callout-title">Case Study CS-07 • Stripped Transcoding &amp; Locale Diagnostics</div>
          <p>When executing user-space utilities requiring character-set conversion on a minimal rootfs, programs may print <code>could not load transcoding service</code>. Minimal Buildroot configurations intentionally omit <code>libiconv</code> and POSIX <code>gconv</code> locale tables unless explicitly selected under <code>Target packages &rarr; Libraries &rarr; Text and localization</code>.</p>
        </div>

        <h3>Interactive Laboratory 4.1: Phase I Host Flashing &amp; Target Console Sandbox</h3>
        <div class="sim-panel" id="sim-console">
          <div class="sim-header"><div class="sim-title">Inspect Reference Phase I Terminal Sessions (Host <code>dd</code> &amp; Pi Console)</div></div>
          <div class="tab-bar" id="con-btns"></div>
          <div id="con-out"></div>
        </div>
      </div>`;
    }
  },

  {
    id: "m05",
    group: "Phase I • Hardware & Bring-Up",
    num: "05",
    title: "Hardware: 28BYJ-48, ULN2003AN & BCM2836 GPIO",
    subtitle: "Unipolar motor winding architecture, Darlington current amplification, flyback protection, stepping waveforms, and J8 header verification.",
    pills: ["28BYJ-48", "ULN2003AN", "5V Center Tap", "J8 Pinout", "Pin 13 Verification"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 05 • Electromechanical Hardware Interfacing</div>
        <h1>Hardware Architecture: 28BYJ-48 Stepper, ULN2003 &amp; BCM2836 GPIO</h1>
        <p class="module-lead">Correct Linux kernel driver design begins at the electrical interface. This lecture establishes the coil topology of 5-wire unipolar steppers, inductive protection circuitry, commutation sequences, and verified physical header pin mappings on the Raspberry Pi 2.</p>
      </div>

      <div class="section-card">
        <h2>5.1 Winding Topology of the 28BYJ-48 5-Wire Unipolar Stepper</h2>
        <p>A common misconception when inspecting the 5-wire JST connector assumes one common lead ties to Ground (<code>0V</code>). Unipolar stepper motors operate with the <b>opposite polarity</b>:</p>
        <ul>
          <li><b>Red Wire (+5V Common Center Tap):</b> Both stator winding pairs share an internal center tap connected permanently to the <b>+5V supply rail</b>.</li>
          <li><b>Blue, Pink, Yellow, Orange Wires (Phases A–D):</b> Coil ends connect to open-collector outputs on the driver IC. Driving a GPIO pin HIGH (<code>3.3V</code>) activates a Darlington transistor channel that <b>sinks</b> that coil lead to <b>GND (0V)</b>, completing the current path.</li>
          <li><b>Gearbox Kinematics &amp; Step Mathematics:</b> The internal permanent-magnet rotor advances 32 full steps per internal revolution across a <b>~64:1 internal reduction gear train</b>, producing <b>2048 full transitions per 360° output shaft rotation</b>. Because the driver outer loop executes <b>4 stator phases</b> per step iteration, passing <code>steps = 512</code> produces <code>512 &times; 4 = 2048</code> transitions (&approx; <b>1.0 full shaft revolution</b>).</li>
        </ul>

        <h3>Electrical Necessity of the ULN2003AN Driver Stage</h3>
        <ol>
          <li><b>GPIO Current Budget:</b> BCM2836 SoC pins are rated for ~16 mA maximum at 3.3V logic levels. Energizing two 5V coils simultaneously draws ~100–250 mA, exceeding SoC silicon ratings.</li>
          <li><b>Inductive Kickback Suppression (<i>V</i> = &minus;<i>L</i> &middot; d<i>I</i>/d<i>t</i>):</b> Interrupting DC current through an inductive stator coil produces high-voltage flyback transients capable of puncturing 3.3V CMOS output buffers.</li>
          <li><b>Darlington Sink Array &amp; Clamping Diodes:</b> Each ULN2003AN channel cascades two NPN transistors (total DC current gain <i>&beta;</i><sub>total</sub> &approx; <i>&beta;</i><sub>1</sub> &times; <i>&beta;</i><sub>2</sub> &gt; 1000, rated up to 500 mA sink current) with integrated freewheeling clamp diodes returning to <b>Pin 9 (<code>COM</code>) &rarr; +5V</b> and emitter return at <b>Pin 8 &rarr; GND</b>.</li>
        </ol>

        <h3>Stepping Waveform Modes Compared</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Commutation Mode</th><th>Active Coils / Phase</th><th>Cycle Length</th><th>Transitions / Output Rev</th><th>Electromechanical Tradeoff</th></tr></thead>
            <tbody>
              <tr><td><b>Wave Drive (1-Phase)</b></td><td>1 coil per state</td><td>4 states</td><td>2048</td><td>Lowest steady-state current draw, ~30% lower holding torque.</td></tr>
              <tr><td><b>Full-Step (2-Phase &mdash; Lab Standard)</b></td><td>2 adjacent coils (<code>{1,1,0,0}</code>&hellip;)</td><td>4 states</td><td>2048 (<code>steps=512</code> &times; 4)</td><td>~1.4&times; holding torque; uniform stepping response at 2 ms/phase.</td></tr>
              <tr><td><b>Half-Step (1-2 Phase)</b></td><td>Alternating 1 and 2 coils</td><td>8 states</td><td>4096 (0.088°/step)</td><td>Doubles angular resolution with smoother low-RPM micro-stepping.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="callout callout-deep">
          <div class="callout-title">Hardware Prototyping Note • Component Alternatives in Lab Kits</div>
          <p>Standard embedded starter kits often bundle multiple actuator types: <b>SG90 micro servos</b> require a single 50 Hz PWM signal (5%–10% duty cycle) driving an internal closed-loop H-bridge rather than 4-phase coil commutation; bare <b>ULN2003AN DIP-16 ICs</b> require breadboard routing of Pin 8 (GND) and Pin 9 (COM/+5V), whereas integrated <b>ULN2003 breakout boards</b> bundle resistors, flyback routing, JST headers, and 4 phase-indicator LEDs.</p>
        </div>
      </div>

      <div class="section-card">
        <h2>5.2 Verified Wiring Schematic &amp; Physical Header Audit</h2>
        ${D.wiringSchematic()}

        <div class="callout callout-ai">
          <div class="callout-title">Hardware Verification Finding • Physical J8 Pin 36 (BCM 16) vs. Pin 13 (BCM 27)</div>
          <p>During initial wiring assembly, third-party schematic guidance incorrectly mapped driver channel <b>IN3 (BCM 27)</b> to <b>Physical Header Pin 36</b>. Direct verification against the official 40-pin Raspberry Pi J8 specification confirmed that Physical Pin 36 connects to <b>BCM 16</b>, whereas <b>BCM 27</b> terminates at <b>Physical Pin 13</b>. Physically inspecting board pinouts against authoritative SoC documentation prevents silent non-functional channels and electrical contention.</p>
        </div>

        <div class="sim-panel" id="sim-gpio">
          <div class="sim-header">
            <div class="sim-title">Interactive J8 Pinout &amp; Linux Kernel 512-Offset Explorer</div>
          </div>
          <div class="tab-bar" id="gpio-btns"></div>
          <div id="gpio-info"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>5.3 Interactive 28BYJ-48 Full-Step Commutation Laboratory</h2>
        <p>Verify the exact <code>full_step_seq[4][4]</code> coil energization matrix and bidirectional indexing expression <code>seq_idx = (mode == 1) ? (3 - s) : s</code> (and modular ring counter in <code>v5.0</code>):</p>
        <div class="sim-panel" id="sim-stepper">
          <div class="sim-header">
            <div class="sim-title">Live Stepper Stator &amp; Rotor Simulator (2-Phase Full-Step)</div>
            <div class="sim-controls">
              <button class="tab-btn active" id="st-cw" type="button">mode = 0 (CW)</button>
              <button class="tab-btn" id="st-ccw" type="button">mode = 1 (CCW)</button>
              <button class="btn btn-sm" id="st-step" type="button">Single Step</button>
              <button class="btn btn-primary btn-sm" id="st-play" type="button">Auto Run</button>
              <button class="btn btn-sm" id="st-stop" type="button">Stop Coils</button>
            </div>
          </div>
          <div id="sim-stepper-vis"></div>
        </div>
      </div>`;
    }
  }
);
