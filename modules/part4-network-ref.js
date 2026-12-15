window.COURSE_MODULES = window.COURSE_MODULES || [];

window.COURSE_MODULES.push(
  {
    id: "m09",
    group: "Phase II • Headless Network Workflow",
    num: "09",
    title: "The Switch to Ethernet + SSH + SCP",
    subtitle: "Transitioning from manual SD-card flashing to headless Layer-2/Layer-3 Ethernet, VMnet0 bridging, NetworkManager persistence, and ED25519 SSH.",
    pills: ["No Onboard Wi-Fi", "OpenSSH", "VMnet0 Realtek", "nmcli Static IP", "SSH + SCP Loop"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 09 • Phase II Headless Cross-Development Workflow</div>
        <h1>Migrating to Direct Ethernet, SSH &amp; SCP Deployment</h1>
        <p class="module-lead">Replacing physical microSD swapping and local monitor/keyboard input with a deterministic host-to-target network link—enabling sub-two-second cross-compilation, transfer, kernel insertion, and remote testing over wired Ethernet.</p>
      </div>

      <div class="section-card">
        <h2>9.1 Hardware Constraint Analysis: Wi-Fi Absence &amp; Static Point-to-Point IPv4</h2>
        <p>Configuring target network packages (<code>openssh</code> and <code>wpa_supplicant</code>) in <code>make menuconfig</code> initially fails to establish connectivity over wireless or DHCP for two structural reasons:</p>
        <div class="callout callout-error">
          <div class="callout-title">Case Studies CS-19 &amp; CS-20 &bull; Missing <code>wlan0</code> &amp; DHCP Timeout Loops</div>
          <ul>
            <li><b><code>can't find device wlan0</code>:</b> Unlike Raspberry Pi 3/4/5 boards, the <b>Raspberry Pi 2 Model B v1.1 contains no integrated Wi-Fi or Bluetooth silicon</b>. Unless an external USB WLAN adapter is attached, <code>wlan0</code> cannot enumerate; wired Ethernet (<code>eth0</code>) provides the physical link.</li>
            <li><b><code>udhcpc: broadcasting discover</code> loop:</b> Connecting an Ethernet cable directly between the host laptop and the Raspberry Pi 2 forms an isolated two-node segment with no DHCP server, causing BusyBox <code>udhcpc</code> to poll indefinitely without receiving an IPv4 lease.</li>
          </ul>
        </div>

        <p><b>Target Resolution &mdash; Static IPv4 in Rootfs Overlay:</b> Assigning a deterministic IPv4 configuration in <code>board/raspberrypi/rootfs_overlay/etc/network/interfaces</code> ensures immediate link bring-up at boot:</p>
        <div class="code-block">
          <div class="code-head"><span>board/raspberrypi/rootfs_overlay/etc/network/interfaces</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>auto lo
iface lo inet loopback

auto eth0
iface eth0 inet static
    address 192.168.0.150
    netmask 255.255.255.0</code></pre>
        </div>
        <p>Verify target OpenSSH daemon execution via <code>ps | grep sshd</code> (confirming <code>/usr/sbin/sshd [listener]</code> listening on TCP port <code>22</code>).</p>
      </div>

      <div class="section-card">
        <h2>9.2 Bridged Virtualization Topology (Host, VMware VM &amp; Target)</h2>
        ${D.networkTopology()}

        <h3>Interactive Laboratory 9.1: Multi-Layer Network &amp; SSH Fault Simulator</h3>
        <div class="sim-panel" id="sim-net">
          <div class="sim-header">
            <div class="sim-title">Packet Path, Virtual Switch &amp; SSH Authentication Diagnostic Simulator</div>
          </div>
          <div class="cmd-grid" style="margin-top:0;">
            <div class="cmd-token">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">1. VMware Adapter Mode</label>
              <select id="net-vm" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="nat">VMnet8 NAT (192.168.254.x)</option>
                <option value="bridge_auto">VMnet0 Bridged (Automatic -&gt; Wi-Fi)</option>
                <option value="bridge_realtek" selected>VMnet0 Bridged -&gt; Realtek PCIe GbE</option>
              </select>
            </div>
            <div class="cmd-token">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">2. IP Configuration (Ubuntu &amp; Pi)</label>
              <select id="net-ip" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="dhcp">DHCP (udhcpc / APIPA 169.254.x.x)</option>
                <option value="temp">Temporary ip addr add (No nmcli)</option>
                <option value="static" selected>Static: Pi .150 + nmcli .200 + Win .100</option>
              </select>
            </div>
            <div class="cmd-token">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">3. OpenSSH Root Authentication</label>
              <select id="net-ssh" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="locked">Default sshd_config (PermitRootLogin locked)</option>
                <option value="keys" selected>ED25519 Key in /root/.ssh/authorized_keys</option>
              </select>
            </div>
          </div>
          <div id="net-out"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>9.3 Six Fault Conditions Resolved Between Host VM &amp; Target</h2>
        <ol>
          <li><b>VMware NAT Isolation (<code>VMnet8</code>):</b> Under NAT mode, the Ubuntu guest resides behind virtual NAT (<code>192.168.254.129/24</code>) and cannot resolve direct Layer-2 ARP frames for <code>192.168.0.150</code> on the physical Ethernet NIC without fragile port-forwarding configurations.</li>
          <li><b>Loopback Host Identity Misrouting:</b> Executing <code>ssh root@localhost</code> targets the Ubuntu VM's loopback interface (<code>127.0.0.1</code>) rather than the Raspberry Pi, producing misleading local diagnostic paths inside the build host itself.</li>
          <li><b>Windows APIPA Fallback (<code>169.254.219.56</code>):</b> Without an active DHCP server on the physical Realtek Gigabit interface, Windows auto-configures a link-local APIPA address (<code>169.254.0.0/16</code>). Assigning static IPv4 <code>192.168.0.100</code> with subnet mask <code>255.255.255.0</code> restores direct ICMP reachability (<code>1 ms</code> latency).</li>
          <li><b>Bridged <code>Automatic</code> Interface Selection:</b> In multi-NIC laptops, leaving <code>VMnet0</code> on <i>Automatic</i> typically bridges onto the active wireless interface rather than the wired RJ45 NIC. Explicitly binding <b><code>VMnet0</code> &rarr; <code>Realtek PCIe GbE Family Controller</code></b> inside VMware's Virtual Network Editor (Administrator privileges) establishes direct Layer-2 connectivity for Ubuntu.</li>
          <li><b>NetworkManager Transient Address Eviction:</b> Assigning an address via <code>sudo ip addr add 192.168.0.200/24 dev ens33</code> succeeds briefly until NetworkManager clears unleased DHCP profiles. Persisting the interface with <code>nmcli</code> prevents link teardown:
            <div class="code-block" style="margin:8px 0;">
              <div class="code-head"><span>Persistent Static Ethernet Profile on Ubuntu Build Host</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
              <pre><code>sudo nmcli con add type ethernet con-name pi-direct ifname ens33 ipv4.method manual ipv4.addresses 192.168.0.200/24
sudo nmcli con up pi-direct</code></pre>
            </div>
          </li>
          <li><b>OpenSSH Root Authentication &amp; ED25519 Key Provisioning:</b> Default OpenSSH configurations forbid password-based <code>root</code> logins (<code>PermitRootLogin prohibit-password</code>). Provisioning an ED25519 public key into <code>/root/.ssh/authorized_keys</code> on the Pi establishes passwordless, automated SSH and SCP access:
            <div class="code-block" style="margin:8px 0;">
              <div class="code-head"><span>Provisioning ED25519 SSH Key Authentication</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
              <pre><code># 1. On Ubuntu build host:
ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub

# 2. On Raspberry Pi 2 console:
mkdir -p /root/.ssh &amp;&amp; chmod 700 /root/.ssh
echo "&lt;id_ed25519.pub contents&gt;" &gt; /root/.ssh/authorized_keys
chmod 600 /root/.ssh/authorized_keys
sync</code></pre>
            </div>
          </li>
        </ol>

        <h3>Storage Persistence Semantics (<code>/dev/root</code> vs. Rootfs Overlay)</h3>
        <p>Executing <code>df -h /</code> on the Raspberry Pi confirms that <code>/</code> mounts read-write on <code>/dev/root</code> (Partition 2, <code>/dev/mmcblk0p2</code>, <code>ext4</code>). Files written to <code>/root/</code> or <code>/root/.ssh/authorized_keys</code> therefore persist across reboots once flushed with <code>sync</code>. For full rebuild reproducibility across fresh SD flashes, place authorized keys in <code>~/buildroot/board/raspberrypi/rootfs_overlay/root/.ssh/authorized_keys</code>.</p>
      </div>

      <div class="section-card">
        <h2>9.4 Rapid Iterative Development Loop (Cross-Compile &rarr; SCP &rarr; SSH)</h2>
        <div class="code-block">
          <div class="code-head"><span>Sub-Two-Second Remote Deployment &amp; Execution Workflow</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code># 1. Cross-compile kernel module + user executable on Ubuntu VM:
cd ~/Desktop/stepper_v5 &amp;&amp; make

# 2. Deploy .ko module and ELF binary over Ethernet via SCP:
scp stepper_driver.ko test_stepper_v5 root@192.168.0.150:/root/

# 3. Reload module and execute verification test over passwordless SSH:
ssh root@192.168.0.150 "rmmod stepper_driver 2&gt;/dev/null || true; insmod /root/stepper_driver.ko &amp;&amp; chmod +x /root/test_stepper_v5 &amp;&amp; /root/test_stepper_v5"</code></pre>
        </div>

        <h3>Networking &amp; OpenSSH Protocol Mechanics</h3>
        <div class="cmd-grid">
          <div class="cmd-token"><code>/24</code> (<code>255.255.255.0</code>)<p>Places Windows (<code>.100</code>), Ubuntu VM (<code>.200</code>), and Raspberry Pi (<code>.150</code>) within shared broadcast subnet <code>192.168.0.0/24</code> for direct ARP MAC resolution.</p></div>
          <div class="cmd-token"><code>169.254.219.56</code> (APIPA)<p>Automatic Private IP Addressing assigned upon DHCP timeout; non-routable with <code>192.168.0.0/24</code> until replaced with static assignment.</p></div>
          <div class="cmd-token"><code>chmod 700</code> &amp; <code>600</code><p>Strict OpenSSH directory/file permission checks rejecting key authentication if <code>~/.ssh</code> or <code>authorized_keys</code> allows group/world write access.</p></div>
          <div class="cmd-token"><code>ssh-keygen -R 192.168.0.150</code><p>Clears cached ECDSA/ED25519 host key fingerprints in <code>~/.ssh/known_hosts</code> whenever a clean SD re-flash regenerates target host keys.</p></div>
        </div>
      </div>`;
    }
  },

  {
    id: "m19",
    group: "Reference & Assessment",
    num: "19",
    title: "Error Encyclopedia, Command Glossary & Final Exam",
    subtitle: "Comprehensive catalog of 35 build/kernel/network faults, authoritative CLI reference table, and 20-question course examination.",
    pills: ["35 Lab Fault Cases", "Command Reference", "20-Question Exam", "Standards Review"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 19 • Master Diagnostic Reference &amp; Final Assessment</div>
        <h1>Diagnostic Encyclopedia, Command Reference &amp; Course Exam</h1>
        <p class="module-lead">Filterable compendium of all 35 real system faults documented across host provisioning, Buildroot assembly, Linux 6.x driver development, and Ethernet networking, paired with a complete CLI reference and examination.</p>
      </div>

      <div class="section-card">
        <h2>19.1 Master Troubleshooting &amp; Fault Encyclopedia (35 Cases)</h2>
        <div class="sim-panel" id="sim-errors" style="padding:14px;">
          <div class="filter-bar" id="err-filters"></div>
          <div id="err-list"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>19.2 Authoritative Command &amp; Tooling Glossary</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Command / Invocation</th><th>Subsystem</th><th>Operational Semantics &amp; Flag Breakdown</th></tr></thead>
            <tbody>
              <tr><td><code>make raspberrypi2_defconfig</code></td><td>Buildroot</td><td>Loads <code>configs/raspberrypi2_defconfig</code> into <code>.config</code> (ARMv7 Cortex-A7, Bootlin toolchain, <code>bcm2709</code> kernel, <code>genimage</code>).</td></tr>
              <tr><td><code>make menuconfig</code> / <code>make linux-menuconfig</code></td><td>Kconfig</td><td>Opens interactive ncurses configuration for Buildroot target packages or Linux kernel options (<code>/</code> search, <code>Space/Y</code> select).</td></tr>
              <tr><td><code>make savedefconfig</code> / <code>make graph-depends</code></td><td>Buildroot</td><td>Writes minimal diff-friendly <code>defconfig</code> (Manual Ch. 9.3) or plots package dependency graphs (Ch. 8.10).</td></tr>
              <tr><td><code>make legal-info</code> / <code>utils/generate-cyclonedx</code></td><td>Compliance</td><td>Archives GPL source archives/licenses into <code>output/legal-info/</code> and emits CycloneDX SBOM JSON (Manual Ch. 8.9 &amp; 13.1).</td></tr>
              <tr><td><code>make -j2</code></td><td>Buildroot</td><td>Executes up to 2 parallel compiler jobs matched to dual-core hosts; resumes incrementally via <code>.stamp_*</code> state files.</td></tr>
              <tr><td><code>make &lt;pkg&gt;-dirclean</code></td><td>Buildroot</td><td>Clears <code>output/build/&lt;pkg&gt;/</code> to recover interrupted extractions without deleting the toolchain (Manual Ch. 8.3).</td></tr>
              <tr><td><code>dd if=sdcard.img of=/dev/sdb bs=4M status=progress conv=fsync</code></td><td>Storage</td><td>Raw block copy bypassing partitions: 4 MiB buffers, throughput metrics, and mandatory <code>fsync</code> flush before card removal.</td></tr>
              <tr><td><code>ntfs-3g /dev/sda1 /mnt/usb</code></td><td>Target FS</td><td>Mounts Windows NTFS USB media read-write in user space via FUSE.</td></tr>
              <tr><td><code>make ARCH=arm CROSS_COMPILE=.../arm-linux- -C $(KDIR) M=$(PWD) modules</code></td><td>Kbuild</td><td>Invokes Linux Kbuild at <code>linux-custom</code> to compile out-of-tree <code>stepper_driver.ko</code> matched to running kernel <code>vermagic</code>.</td></tr>
              <tr><td><code>insmod / rmmod / dmesg / modinfo</code></td><td>Kernel</td><td>Loads <code>.ko</code> into kernel space (<code>__init</code>), unloads cleanly (<code>__exit</code>), inspects <code>printk</code> ring buffer, and verifies ELF vermagic.</td></tr>
              <tr><td><code>cat /sys/class/gpio/gpiochip*/{label,base}</code></td><td>Sysfs GPIO</td><td>Queries registered GPIO chip controllers without debugfs; identifies <code>pinctrl-bcm2835</code> base offset <b>512</b>.</td></tr>
              <tr><td><code>gpiodetect / gpioinfo / gpioset</code></td><td>libgpiod</td><td>Modern character-device GPIO utilities (<code>/dev/gpiochip0</code>) for user-space pin control.</td></tr>
              <tr><td><code>start-stop-daemon</code> (<code>/etc/init.d/SNNfoo</code>)</td><td>Init</td><td>BusyBox daemon utility executing boot services in strict alphabetical order (<code>S40network</code> &rarr; <code>S50sshd</code> &rarr; <code>S99stepper</code>).</td></tr>
              <tr><td><code>arm-linux-gcc test.c -o test</code></td><td>Toolchain</td><td>Cross-compiles 32-bit ARM EABIhf ELF binaries on the x86_64 host linked against Buildroot's sysroot (<code>output/staging/</code>).</td></tr>
              <tr><td><code>arm-linux-objdump -dS / strace / gdbserver</code></td><td>Debug</td><td>Resolves ARM Oops <code>PC</code> addresses, traces user/kernel <code>ioctl()</code> syscalls, and conducts remote debugging over TCP/Ethernet.</td></tr>
              <tr><td><code>sudo nmcli con add type ethernet con-name pi-direct ifname ens33 ipv4.method manual ipv4.addresses 192.168.0.200/24</code></td><td>NetworkManager</td><td>Persists static host VM IPv4 addressing on <code>ens33</code> so NetworkManager preserves the address without DHCP leases.</td></tr>
              <tr><td><code>ssh-keygen -t ed25519</code></td><td>OpenSSH</td><td>Generates elliptic-curve public/private key pairs in <code>~/.ssh/</code> for automated passwordless SSH/SCP workflows.</td></tr>
              <tr><td><code>scp bin root@192.168.0.150:/root/</code></td><td>OpenSSH</td><td>Transfers host-compiled ARM binaries and <code>.ko</code> modules over SSH port 22 onto persistent target storage.</td></tr>
              <tr><td><code>df -h / &amp;&amp; sync</code></td><td>Target FS</td><td>Verifies persistent <code>/dev/root</code> backing storage (<code>mmcblk0p2</code>) and flushes dirty filesystem buffers prior to power-down.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-card">
        <h2>19.3 Comprehensive Course Examination (20 Questions)</h2>
        <div class="sim-panel" id="sim-quiz">
          <div class="sim-header">
            <div class="sim-title">Interactive Written Assessment &mdash; Systems, Kernel Drivers &amp; Networking</div>
            <div id="quiz-score" style="font-weight:800;color:var(--accent-strong);font-size:14px;"></div>
          </div>
          <div id="quiz-body"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>19.4 Engineering Documentation &amp; Reproducibility Standards</h2>
        <p>Complex embedded bring-up projects frequently suffer from configuration drift when Kconfig flags, compiler prefixes, physical header mappings, and out-of-tree driver revisions reside only in ephemeral terminal sessions. Maintaining version-controlled minimal configurations (<code>savedefconfig</code>), shared kernel/user-space UAPI headers (<code>stepper_ioctl.h</code>), documented <code>BR2_EXTERNAL</code> package definitions, and verified hardware schematics ensures complete end-to-end reproducibility across engineering handoffs.</p>
      </div>`;
    }
  }
);
