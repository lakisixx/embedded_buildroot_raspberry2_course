window.COURSE_MODULES = window.COURSE_MODULES || [];

window.COURSE_MODULES.push(
  {
    id: "m14",
    group: "Phase IV • Systems Internals & Hardening",
    num: "14",
    title: "Init Systems, /dev Management & SNNfoo Daemons",
    subtitle: "BusyBox init vs. systemd, static /dev vs. devtmpfs vs. mdev vs. eudev, and compliant S99stepper startup scripts.",
    pills: ["Manual Ch. 6.2-6.3", "Sec. 18.5", "devtmpfs + mdev", "S50sshd / S99stepper", "start-stop-daemon"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 14 • Linux Bootstrapping &amp; Device Node Governance</div>
        <h1>Init Frameworks, <code>/dev</code> Population &amp; Service Ordering</h1>
        <p class="module-lead">Explaining why <code>/dev/stepper</code> materializes automatically upon <code>insmod</code> while hotplugged NTFS drives require manual mounting, and how BusyBox PID 1 launches OpenSSH and custom daemons per <b>Buildroot Manual Ch. 6.2, Ch. 6.3, and Sec. 18.5</b>.</p>
      </div>

      <div class="section-card">
        <h2>14.1 Device Population Strategies &amp; <code>/sbin/init</code> Lifecycle</h2>
        ${D.initDevBootTree()}

        <h3>Interactive Laboratory 14.1: <code>/dev</code> Management &amp; Init System Comparator</h3>
        <div class="sim-panel" id="sim-devinit">
          <div class="sim-header"><div class="sim-title">Compare Buildroot 2026.08 <code>System configuration</code> Options</div></div>
          <div class="compare-grid" style="margin-top:0;">
            <div class="compare-col">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">/dev management (Manual Ch. 6.2)</label>
              <select id="dev-mode" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="static">Static using device table</option>
                <option value="devtmpfs" selected>Dynamic using devtmpfs only (Defconfig Default)</option>
                <option value="mdev">Dynamic using devtmpfs + BusyBox mdev</option>
                <option value="eudev">Dynamic using devtmpfs + eudev</option>
              </select>
            </div>
            <div class="compare-col">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">Init system (Manual Ch. 6.3)</label>
              <select id="init-mode" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="busybox" selected>BusyBox init (Recommended)</option>
                <option value="systemd">systemd (+ D-Bus &amp; udev)</option>
              </select>
            </div>
          </div>
          <div id="devinit-out"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>14.2 Authoring a Buildroot-Compliant <code>/etc/init.d/S99stepper</code> Service</h2>
        <div class="callout callout-book">
          <div class="callout-title">Buildroot Manual Sec. 18.5 (pp. 71–73) &mdash; <code>SNNfoo</code> Naming Convention</div>
          <p>BusyBox executes <code>/etc/init.d/S*</code> scripts strictly in lexicographical order. Because network interfaces come up at <code>S40network</code> and OpenSSH starts at <code>S50sshd</code>, custom controller daemons depending on network connectivity or kernel module insertion must be prefixed <code>S90+</code> and track PIDs via <code>start-stop-daemon</code>.</p>
        </div>
        <div class="code-block">
          <div class="code-head"><span>/etc/init.d/S99stepper (Auto-Load Kernel Driver &amp; Manage Service)</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>#!/bin/sh
DAEMON="stepper_srv"
PIDFILE="/var/run/$DAEMON.pid"
STEPPER_ARGS=""
[ -r "/etc/default/$DAEMON" ] &amp;&amp; . "/etc/default/$DAEMON"

start() {
    modprobe stepper_driver 2&gt;/dev/null || insmod /root/stepper_driver.ko 2&gt;/dev/null
    printf 'Starting %s: ' "$DAEMON"
    start-stop-daemon --start --background --make-pidfile \
        --pidfile "$PIDFILE" --exec "/usr/bin/$DAEMON" -- $STEPPER_ARGS
    [ $? -eq 0 ] &amp;&amp; echo "OK" || echo "FAIL"
}
stop() {
    printf 'Stopping %s: ' "$DAEMON"
    start-stop-daemon --stop --pidfile "$PIDFILE" --exec "/usr/bin/$DAEMON"
    [ $? -eq 0 ] &amp;&amp; rm -f "$PIDFILE" &amp;&amp; echo "OK" || echo "FAIL"
}
case "$1" in
    start|stop) "$1" ;;
    restart) stop; start ;;
    *) echo "Usage: $0 {start|stop|restart}"; exit 1 ;;
esac</code></pre>
        </div>
      </div>`;
    }
  },

  {
    id: "m15",
    group: "Phase IV • Systems Internals & Hardening",
    num: "15",
    title: "Kernel Memory, mmap() Zero-Copy & BCM2836 DMA",
    subtitle: "kmalloc (GFP_KERNEL vs. GFP_ATOMIC), vmalloc, zero-copy mmap() with remap_pfn_range, and Raspberry Pi 2 bus addresses.",
    pills: ["LDD Ch. 7 & 13", "GFP_ATOMIC", "vmalloc", "remap_pfn_range", "0x7E vs 0x3F Bus"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 15 • Memory Management &amp; High-Bandwidth I/O</div>
        <h1>Kernel Memory Allocators, <code>mmap()</code> &amp; BCM2836 DMA Addressing</h1>
        <p class="module-lead">While coarse state control copies small integers across <code>ioctl()</code> via <code>copy_from_user()</code>, high-rate motion profiles and DMA controllers require mastery of kernel memory allocators, zero-copy page mapping, and Broadcom's three-tier address space translation.</p>
      </div>

      <div class="section-card">
        <h2>15.1 Three Address Spaces of the BCM2836 SoC (LDD Ch. 13)</h2>
        ${D.mmapDmaAddressMap()}

        <h3>Interactive Laboratory 15.1: Kernel Allocator &amp; Address Translator</h3>
        <div class="sim-panel" id="sim-alloc">
          <div class="sim-header">
            <div class="sim-title">Compare Kernel Allocators &amp; Mapping Constraints (LDD Ch. 7 &amp; Ch. 13)</div>
            <div class="sim-controls">
              <select id="alloc-type" style="padding:6px 10px;border-radius:7px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);font-size:13px;">
                <option value="gfp_kernel" selected>kmalloc(size, GFP_KERNEL)</option>
                <option value="gfp_atomic">kmalloc(size, GFP_ATOMIC)</option>
                <option value="vmalloc">vmalloc(large_bytes)</option>
                <option value="dma">dma_alloc_coherent()</option>
                <option value="mmap">mmap() via remap_pfn_range()</option>
              </select>
            </div>
          </div>
          <div id="alloc-out"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>15.2 Textbook Bridge: <code>remap_page_range</code> (2.4) &rarr; <code>remap_pfn_range</code> (Linux 6.x)</h2>
        <div class="callout callout-book">
          <div class="callout-title">LDD 2nd Ed. Ch. 13 (p. 384 / PDF p. 394) &rarr; Buildroot Linux 6.x</div>
          <p><i>Linux Device Drivers (2nd Ed.)</i> demonstrates user-space page mapping via <code>remap_page_range(from, phys_addr, ...)</code>. Modern Linux 6.x kernels expose <code>remap_pfn_range(vma, vma-&gt;vm_start, pfn, size, vma-&gt;vm_page_prot)</code>, taking a <b>Page Frame Number</b> (<code>virt_to_phys(kbuf) &gt;&gt; PAGE_SHIFT</code>) rather than a byte address.</p>
        </div>
        <p><b>Design Guideline:</b> Retain <code>ioctl()</code> for discrete control transitions (<code>INIT</code>, <code>START</code>, <code>STOP</code>), and expose an <code>mmap()</code> ring buffer only when streaming dense multi-axis trajectory arrays with minimal syscall overhead.</p>
      </div>`;
    }
  },

  {
    id: "m16",
    group: "Phase IV • Systems Internals & Hardening",
    num: "16",
    title: "Block Drivers, Network Stack, sk_buff & SMSC LAN9514",
    subtitle: "Why dd bypasses ext4, why eth0 has no /dev node, zero-copy sk_buff pointer headers, and the Raspberry Pi 2 USB-Ethernet bridge.",
    pills: ["LDD Ch. 12, 14, 15", "sk_buff", "skb_push/pull", "SMSC LAN9514", "Block vs Char"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 16 • Storage &amp; Networking Kernel Subsystems</div>
        <h1>Block Devices, <code>sk_buff</code> &amp; RPi 2 USB-Ethernet Architecture</h1>
        <p class="module-lead">Connecting <b>LDD 2nd Ed. Chapters 12 (Block), 14 (Network), and 15 (USB)</b> directly to the two primary hardware I/O subsystems backing this platform: microSD storage (<code>/dev/mmcblk0</code>) and Ethernet (<code>eth0</code>).</p>
      </div>

      <div class="section-card">
        <h2>16.1 Block Drivers vs. Character Drivers (LDD Ch. 1, Ch. 12)</h2>
        <ul>
          <li><b>Character Devices (<code>/dev/stepper</code>):</b> Sequential, unbuffered byte and command streams with deterministic real-time <code>ioctl()</code> semantics.</li>
          <li><b>Block Devices (<code>/dev/mmcblk0</code>, <code>/dev/sda</code>):</b> Random-access 512-byte sector devices buffered by the Linux block request queue and page cache—hosting mountable filesystems (<code>vfat</code>, <code>ext4</code>, FUSE <code>ntfs-3g</code>) on partitions <code>p1</code>/<code>p2</code>. Writing <code>sdcard.img</code> to <code>/dev/sdb</code> via <code>dd</code> overwrites raw disk sectors directly, replacing both the MBR and embedded partition filesystems.</li>
        </ul>
      </div>

      <div class="section-card">
        <h2>16.2 Socket Registration, Zero-Copy <code>sk_buff</code> &amp; <code>SMSC LAN9514</code></h2>
        <p>Unlike <code>/dev/stepper</code>, Ethernet adapters register a <code>struct net_device</code> via <code>register_netdev()</code> (LDD Ch. 14, p. 432) and communicate through POSIX sockets rather than <code>/dev</code> device files. Hardware-wise, the BCM2836 lacks an internal Ethernet MAC; its four USB ports and RJ45 jack share an onboard <b>SMSC LAN9514</b> USB-to-Ethernet controller operated by Linux's <code>smsc95xx</code> driver over USB Request Blocks (URBs, LDD Ch. 15, p. 500).</p>
        ${D.skBuffPacketFlow()}

        <h3>Interactive Laboratory 16.1: Zero-Copy <code>sk_buff</code> Header Encapsulation Trace</h3>
        <div class="sim-panel" id="sim-skb">
          <div class="sim-header"><div class="sim-title">Step Through <code>scp test_stepper_v5 root@192.168.0.150:/root/</code> Packet Pointer Flow</div></div>
          <div class="tab-bar" id="skb-steps"></div>
          <div id="skb-out"></div>
        </div>
      </div>`;
    }
  },

  {
    id: "m17",
    group: "Phase IV • Systems Internals & Hardening",
    num: "17",
    title: "Hardening, makeusers/makedev, SquashFS & SBOMs",
    subtitle: "Least-privilege non-root execution, device permission tables, power-loss safe Read-Only SquashFS, patching, and CycloneDX SBOM compliance.",
    pills: ["Manual Ch. 13, 25, 26", "makeusers", "makedev", "SquashFS", "CycloneDX SBOM"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 17 • Production Security, Reliability &amp; License Compliance</div>
        <h1>System Hardening: Least Privilege, Power-Loss Safety &amp; SBOMs</h1>
        <p class="module-lead">While root SSH on a writable <code>ext4</code> rootfs accelerates initial laboratory bring-up, deployed embedded systems harden user permissions, isolate immutable root filesystems against sudden power loss, and automate open-source license compliance.</p>
      </div>

      <div class="section-card">
        <h2>17.1 Interactive Production Hardening &amp; Policy Generator</h2>
        <div class="sim-panel" id="sim-harden">
          <div class="sim-header">
            <div class="sim-title">Configure Buildroot Production Hardening Policies (Manual Ch. 25 &amp; 26)</div>
            <div class="sim-controls" style="font-size:13px;font-weight:600;">
              <label><input type="checkbox" id="hd-user" checked> Non-root <code>stepper</code> user + 0660 <code>/dev/stepper</code></label>
              <label><input type="checkbox" id="hd-ro" checked> Read-Only <code>squashfs</code> RootFS</label>
              <label><input type="checkbox" id="hd-ssh" checked> Key-Only SSH (No Passwords)</label>
            </div>
          </div>
          <div id="hd-out"></div>
        </div>

        <div class="compare-grid">
          <div class="compare-col">
            <h4 style="margin-top:0;"><code>makeusers</code> Grammar (Manual Ch. 26, p. 135)</h4>
            <p style="font-size:13.5px;">Fields: <code>username uid group gid password home shell groups comment</code>. Setting <code>-2</code> auto-allocates standard UID/GID values in <code>1000..1999</code>, while <code>*</code> locks interactive passwords.</p>
          </div>
          <div class="compare-col">
            <h4 style="margin-top:0;"><code>makedev</code> Grammar (Manual Ch. 25, p. 133)</h4>
            <p style="font-size:13.5px;">Fields: <code>name type mode uid gid major minor start inc count</code>. Referenced via <code>BR2_ROOTFS_DEVICE_TABLE</code> to enforce least-privilege ownership without building as host root.</p>
          </div>
        </div>
      </div>

      <div class="section-card">
        <h2>17.2 Patch Management &amp; Open-Source License Auditing (Manual Ch. 8.9, 13, 19)</h2>
        <ul>
          <li><b>Global Patch Directory (<code>BR2_GLOBAL_PATCH_DIR</code>, Ch. 19):</b> Maintains board/kernel/package patches outside upstream Buildroot in <code>board/rpi2/patches/&lt;pkg&gt;/0001-*.patch</code>.</li>
          <li><b>GPL Source Manifests (<code>make legal-info</code>, Ch. 13.1, p. 53):</b> Automatically collects <code>buildroot.config</code>, SPDX license texts, CSV dependency manifests, and upstream source tarballs for GPLv2 distribution compliance (including Linux, BusyBox, and GPL driver modules).</li>
          <li><b>CycloneDX SBOM &amp; CVE Scanning (Ch. 8.9, p. 22):</b> Generates machine-readable security inventories directly from active build metadata:
            <div class="code-block" style="margin:8px 0 0;">
              <div class="code-head"><span>Emit CycloneDX SBOM &amp; Execute Known-CVE Audit</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
              <pre><code>make legal-info
make show-info | utils/generate-cyclonedx &gt; sbom.cdx.json
cat sbom.cdx.json | support/scripts/cve-check --nvd-path dl/buildroot-nvd/</code></pre>
            </div>
          </li>
        </ul>
      </div>`;
    }
  },

  {
    id: "m18",
    group: "Phase IV • Systems Internals & Hardening",
    num: "18",
    title: "Capstone Practical Lab: Clinical Debugging Scenarios",
    subtitle: "Interactive evaluation across five realistic embedded systems failures and end-to-end verification checklist.",
    pills: ["5 Diagnostic Cases", "Interactive Lab", "Verification Matrix", "Exam Readiness"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 18 • Capstone Systems Debugging Practical</div>
        <h1>Clinical Debugging Practical &amp; Verification Matrix</h1>
        <p class="module-lead">Diagnose five realistic embedded Linux hardware, kernel synchronization, memory mapping, permission, and storage failures prior to taking the Course Final Examination in Module 19.</p>
      </div>

      <div class="section-card">
        <h2>18.1 Interactive Clinical Debugging Practical (5 Cases)</h2>
        <div class="sim-panel" id="sim-practical">
          <div class="sim-header"><div class="sim-title">Identify Root Cause &amp; Select Corrective Engineering Action</div></div>
          <div class="tab-bar" id="prac-tabs"></div>
          <div id="prac-body"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>18.2 End-to-End Platform Verification Matrix</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Subsystem Layer</th><th>Verification Command / Check</th><th>Expected Passing Criterion</th></tr></thead>
            <tbody>
              <tr><td><b>1. Build Host</b></td><td><code>install --version</code> &amp; <code>df -h ~</code></td><td><code>install (GNU coreutils)</code> active (not <code>uutils</code>), &ge;40 GB available storage.</td></tr>
              <tr><td><b>2. Buildroot Image</b></td><td><code>ls -lh output/images/sdcard.img</code></td><td>~152 MiB / 159.4 MB raw MBR image containing <code>boot.vfat</code> + <code>rootfs.ext4</code>.</td></tr>
              <tr><td><b>3. Hardware Wiring</b></td><td>Pin Continuity &amp; Supply Verification</td><td>IN1–IN4 on Pins 11, 12, <b>13</b>, 15; Motor Red lead + ULN2003 COM on +5V (Pin 2); GND on Pin 6.</td></tr>
              <tr><td><b>4. Kernel Driver</b></td><td><code>modinfo stepper_driver.ko</code> &amp; <code>dmesg | tail</code></td><td>Exact kernel <code>vermagic</code> match, <code>v5.0 ready</code>, GPIOs <code>529,530,539,534</code>, <code>/dev/stepper</code> live.</td></tr>
              <tr><td><b>5. Bridged Ethernet</b></td><td><code>ping -c 3 192.168.0.150</code> (from Ubuntu)</td><td>0% packet loss (~1–2 ms) across pinned <code>VMnet0 &rarr; Realtek GbE</code> + static <code>.200</code>/<code>.150</code>.</td></tr>
              <tr><td><b>6. SSH / SCP Loop</b></td><td><code>ssh root@192.168.0.150 "df -h /"</code></td><td>Passwordless ED25519 authentication into target <code>/dev/root</code> (distinct from host loopback).</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    }
  }
);
