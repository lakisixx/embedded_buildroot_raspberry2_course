/* ==========================================================================
   Inline Vector Schematics, Memory Layouts & Architecture Diagrams (SVG)
   All SVGs use CSS theme variables for crisp contrast in Light & Dark modes.
   ========================================================================== */

window.COURSE_DIAGRAMS = {
  systemArchitecture() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="End-to-End Embedded Linux System Architecture">
        <defs>
          <marker id="arr-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
          <marker id="arr-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--teal)"/>
          </marker>
        </defs>

        <!-- Layer 1: Windows Host -->
        <rect x="14" y="20" width="205" height="290" rx="12" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.5"/>
        <rect x="14" y="20" width="205" height="34" rx="12" fill="var(--bg-subtle)"/>
        <text x="116" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">1. WINDOWS 10 HOST</text>
        <text x="26" y="75" font-size="11.5" font-weight="700" fill="var(--accent)">Hardware</text>
        <text x="26" y="92" font-size="11" fill="var(--text-muted)">CPU: AMD A6-9220 (2 cores)</text>
        <text x="26" y="108" font-size="11" fill="var(--text-muted)">RAM: 16 GB | SSD: ADATA 953 GB</text>
        <text x="26" y="124" font-size="11" fill="var(--text-muted)">NIC: Realtek PCIe GbE</text>
        <rect x="26" y="142" width="181" height="62" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1"/>
        <text x="116" y="162" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-strong)">VMware Workstation Pro</text>
        <text x="116" y="179" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">VMnet0 Bridged -> Realtek GbE</text>
        <text x="116" y="194" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">Static IP: 192.168.0.100/24</text>
        <rect x="26" y="218" width="181" height="76" rx="8" fill="var(--bg-subtle)" stroke="var(--border-soft)"/>
        <text x="116" y="238" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">Host Transfers &amp; Flashing</text>
        <text x="116" y="255" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">Shared Folders /mnt/hgfs</text>
        <text x="116" y="271" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">Rufus / RPi Imager / dd</text>
        <text x="116" y="286" text-anchor="middle" font-size="10" fill="var(--text-faint)">USB SD Card Reader</text>

        <!-- Layer 2: Ubuntu VM -->
        <rect x="242" y="20" width="232" height="290" rx="12" fill="var(--bg-elev)" stroke="var(--accent)" stroke-width="1.5"/>
        <rect x="242" y="20" width="232" height="34" rx="12" fill="var(--accent-soft)"/>
        <text x="358" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--accent-strong)">2. UBUNTU VM (x86_64)</text>
        <text x="254" y="73" font-size="11" fill="var(--text-muted)">Ubuntu 26.04.1 LTS | 8 GB RAM | 100 GB</text>
        <text x="254" y="89" font-size="11" fill="var(--text-muted)">Host Account: lazar | ens33: 192.168.0.200</text>
        <rect x="254" y="102" width="208" height="72" rx="8" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="358" y="120" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">~/buildroot (2026.08)</text>
        <text x="358" y="137" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">raspberrypi2_defconfig + menuconfig</text>
        <text x="358" y="152" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">Bootlin arm-linux-gcc 15.3.0</text>
        <text x="358" y="166" text-anchor="middle" font-size="10.5" fill="var(--teal)">-> output/images/sdcard.img</text>

        <rect x="254" y="186" width="208" height="54" rx="8" fill="var(--book-bg)" stroke="var(--book-border)"/>
        <text x="358" y="205" text-anchor="middle" font-size="11" font-weight="700" fill="var(--book)">~/Desktop/stepper_driver</text>
        <text x="358" y="221" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">Out-of-tree Kbuild -> stepper_driver.ko</text>
        <text x="358" y="234" text-anchor="middle" font-size="10" fill="var(--text-faint)">KDIR=output/build/linux-custom</text>

        <rect x="254" y="250" width="208" height="48" rx="8" fill="var(--deep-bg)" stroke="var(--deep-border)"/>
        <text x="358" y="269" text-anchor="middle" font-size="11" font-weight="700" fill="var(--deep)">~/Desktop/stepper_test</text>
        <text x="358" y="285" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">arm-linux-gcc -> test_bidirectional</text>

        <!-- Layer 3: Target Raspberry Pi 2 -->
        <rect x="514" y="20" width="224" height="290" rx="12" fill="var(--bg-elev)" stroke="var(--teal)" stroke-width="1.5"/>
        <rect x="514" y="20" width="224" height="34" rx="12" fill="var(--teal-soft)"/>
        <text x="626" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--teal)">3. RASPBERRY PI 2 B v1.1</text>
        <text x="526" y="73" font-size="11" fill="var(--text-muted)">SoC: BCM2836 (4x Cortex-A7 ARMv7)</text>
        <text x="526" y="89" font-size="11" fill="var(--text-muted)">eth0: 192.168.0.150/24 | sshd :22</text>

        <rect x="526" y="102" width="200" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="626" y="121" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">User Space (/dev/root ext4)</text>
        <text x="626" y="138" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">BusyBox + OpenSSH + ntfs-3g</text>
        <text x="626" y="153" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">/root/test_bidirectional (ioctl)</text>

        <rect x="526" y="176" width="200" height="66" rx="8" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <text x="626" y="195" text-anchor="middle" font-size="11" font-weight="700" fill="var(--err)">Kernel Space (Linux 6.x)</text>
        <text x="626" y="212" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">stepper_driver.ko -> /dev/stepper</text>
        <text x="626" y="228" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">pinctrl-bcm2835 (Base Offset 512)</text>

        <rect x="526" y="254" width="200" height="44" rx="8" fill="var(--bg-subtle)" stroke="var(--border-soft)"/>
        <text x="626" y="272" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">J8 40-Pin GPIO Header</text>
        <text x="626" y="288" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">BCM 17, 18, 27, 22 -> 529, 530, 539, 534</text>

        <!-- Layer 4: Hardware -->
        <rect x="768" y="50" width="138" height="230" rx="12" fill="var(--bg-elev)" stroke="var(--warn)" stroke-width="1.5"/>
        <rect x="768" y="50" width="138" height="34" rx="12" fill="var(--warn-bg)"/>
        <text x="837" y="72" text-anchor="middle" font-size="12" font-weight="800" fill="var(--warn)">4. PERIPHERAL</text>
        <rect x="780" y="98" width="114" height="68" rx="8" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="837" y="118" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">ULN2003AN</text>
        <text x="837" y="134" text-anchor="middle" font-size="10" fill="var(--text-muted)">7x Darlington Sink</text>
        <text x="837" y="150" text-anchor="middle" font-size="10" fill="var(--text-muted)">5V + Flyback Diodes</text>

        <rect x="780" y="192" width="114" height="72" rx="8" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="837" y="213" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">28BYJ-48</text>
        <text x="837" y="229" text-anchor="middle" font-size="10" fill="var(--text-muted)">5V Unipolar Stepper</text>
        <text x="837" y="244" text-anchor="middle" font-size="10" fill="var(--text-muted)">~64:1 Gear Ratio</text>
        <text x="837" y="257" text-anchor="middle" font-size="10" fill="var(--text-muted)">2048 steps / rev</text>

        <!-- Arrows -->
        <line x1="219" y1="173" x2="240" y2="173" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-a)"/>
        <line x1="474" y1="138" x2="512" y2="138" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-a)"/>
        <text x="493" y="130" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent)">SD/SCP</text>
        <line x1="474" y1="274" x2="512" y2="145" stroke="var(--teal)" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arr-t)"/>
        <text x="495" y="225" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--teal)">SSH</text>
        <line x1="738" y1="276" x2="778" y2="134" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-a)"/>
        <line x1="837" y1="166" x2="837" y2="190" stroke="var(--teal)" stroke-width="2" marker-end="url(#arr-t)"/>
      </svg>
      <div class="diagram-caption">Figure 0.1 — Complete 4-Tier Embedded Linux Engineering Architecture built in this course (Windows Host → Ubuntu VMware Cross-Compiler → Raspberry Pi 2 Target → ULN2003/28BYJ-48 Hardware).</div>
    </div>`;
  },

  buildrootPipeline() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Buildroot Internal Build Pipeline">
        <defs>
          <marker id="bp-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>

        <!-- Stage 1: Config -->
        <rect x="12" y="25" width="165" height="285" rx="10" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.4"/>
        <text x="94" y="48" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent)">1. KCONFIG STAGE</text>
        <rect x="24" y="64" width="141" height="52" rx="7" fill="var(--bg-subtle)"/>
        <text x="94" y="83" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">configs/raspberrypi2</text>
        <text x="94" y="98" text-anchor="middle" font-size="10" fill="var(--text-muted)">_defconfig (base presets)</text>

        <rect x="24" y="128" width="141" height="62" rx="7" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="94" y="148" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent-strong)">make menuconfig</text>
        <text x="94" y="164" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">i2c/spi/libgpiod/ntfs-3g</text>
        <text x="94" y="179" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">openssh, overlay, ccache</text>

        <rect x="24" y="204" width="141" height="44" rx="7" fill="var(--bg-subtle)"/>
        <text x="94" y="223" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">.config</text>
        <text x="94" y="238" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">Master build manifest</text>

        <rect x="24" y="260" width="141" height="38" rx="7" fill="var(--warn-bg)" stroke="var(--warn-border)"/>
        <text x="94" y="283" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--warn)">dl/ (Tarball Cache)</text>

        <!-- Stage 2: Build Pipeline -->
        <rect x="200" y="25" width="330" height="285" rx="10" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.4"/>
        <text x="365" y="48" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent)">2. OUTPUT/BUILD/ &amp; HOST/ PIPELINE</text>

        <rect x="214" y="64" width="302" height="50" rx="7" fill="var(--bg-subtle)"/>
        <text x="365" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">A. Host Tools (x86_64 Native)</text>
        <text x="365" y="99" text-anchor="middle" font-size="10" fill="var(--text-muted)">host-cmake, host-ninja, host-openssl, host-genimage, fakeroot</text>

        <rect x="214" y="124" width="302" height="50" rx="7" fill="var(--book-bg)" stroke="var(--book-border)"/>
        <text x="365" y="143" text-anchor="middle" font-size="11" font-weight="700" fill="var(--book)">B. Cross-Toolchain + Sysroot</text>
        <text x="365" y="159" text-anchor="middle" font-size="10" fill="var(--text-muted)">Bootlin arm-linux-gcc 15.3.0 -> output/host/ &amp; output/staging/</text>

        <rect x="214" y="184" width="302" height="56" rx="7" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <text x="365" y="203" text-anchor="middle" font-size="11" font-weight="700" fill="var(--err)">C. Linux Kernel (linux-custom)</text>
        <text x="365" y="219" text-anchor="middle" font-size="10" fill="var(--text-muted)">bcm2709_defconfig -> zImage + .dtb + [M] modules</text>
        <text x="365" y="233" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">235 MB source tarball; .stamp_downloaded..built track progress</text>

        <rect x="214" y="250" width="302" height="48" rx="7" fill="var(--deep-bg)" stroke="var(--deep-border)"/>
        <text x="365" y="269" text-anchor="middle" font-size="11" font-weight="700" fill="var(--deep)">D. Target Packages</text>
        <text x="365" y="285" text-anchor="middle" font-size="10" fill="var(--text-muted)">BusyBox, libgpiod, i2c-tools, spi-tools, ntfs-3g, openssh</text>

        <!-- Stage 3: Rootfs Assembly -->
        <rect x="554" y="25" width="180" height="285" rx="10" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.4"/>
        <text x="644" y="48" text-anchor="middle" font-size="12" font-weight="800" fill="var(--teal)">3. ROOTFS ASSEMBLY</text>

        <rect x="566" y="64" width="156" height="58" rx="7" fill="var(--bg-subtle)"/>
        <text x="644" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">output/target/</text>
        <text x="644" y="99" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">Stripped ELF binaries</text>
        <text x="644" y="113" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">(No headers or host gcc)</text>

        <rect x="566" y="132" width="156" height="56" rx="7" fill="var(--teal-soft)" stroke="var(--teal)"/>
        <text x="644" y="151" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--teal)">BR2_ROOTFS_OVERLAY</text>
        <text x="644" y="166" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">/etc/network/interfaces</text>
        <text x="644" y="180" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">/root/test_* binaries</text>

        <rect x="566" y="198" width="156" height="50" rx="7" fill="var(--bg-subtle)"/>
        <text x="644" y="217" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">target-finalize</text>
        <text x="644" y="233" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">post-build.sh + fakeroot</text>

        <rect x="566" y="258" width="156" height="40" rx="7" fill="var(--bg-subtle)"/>
        <text x="644" y="276" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">rootfs.ext4 (120M)</text>
        <text x="644" y="290" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">+ boot.vfat via mtools</text>

        <!-- Stage 4: Final Image -->
        <rect x="758" y="75" width="150" height="190" rx="10" fill="var(--ok-bg)" stroke="var(--ok)" stroke-width="1.8"/>
        <text x="833" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ok)">4. POST-IMAGE</text>
        <text x="833" y="126" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">post-image.sh</text>
        <text x="833" y="143" text-anchor="middle" font-size="10" fill="var(--text-muted)">invokes genimage</text>
        <rect x="772" y="160" width="122" height="58" rx="8" fill="var(--bg-elev)" stroke="var(--ok)"/>
        <text x="833" y="182" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ok)">sdcard.img</text>
        <text x="833" y="199" text-anchor="middle" font-size="10" fill="var(--text-muted)">152 MiB / 159.4 MB</text>
        <text x="833" y="212" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">output/images/</text>
        <text x="833" y="246" text-anchor="middle" font-size="10" fill="var(--text-muted)">Ready for dd / Rufus</text>

        <!-- Connectors -->
        <line x1="177" y1="168" x2="198" y2="168" stroke="var(--accent)" stroke-width="2" marker-end="url(#bp-arr)"/>
        <line x1="530" y1="168" x2="552" y2="168" stroke="var(--accent)" stroke-width="2" marker-end="url(#bp-arr)"/>
        <line x1="734" y1="168" x2="756" y2="168" stroke="var(--accent)" stroke-width="2" marker-end="url(#bp-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 2.1 — Buildroot Makefile orchestration pipeline from .config and dl/ tarballs to genimage output/images/sdcard.img (ref: Buildroot Manual Ch. 4 &amp; Ch. 15).</div>
    </div>`;
  },

  buildTimeChart() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 245" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Build Time Comparison Chart">
        <text x="20" y="26" font-size="13" font-weight="800" fill="var(--text)">Iteration Speed Comparison (Measured from Project Workflow)</text>

        <!-- Bar 1 -->
        <text x="20" y="64" font-size="11.5" font-weight="700" fill="var(--text)">1st Full Build (make / make -j2 on 2-core VM)</text>
        <rect x="20" y="72" width="760" height="24" rx="5" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <rect x="20" y="72" width="150" height="24" rx="5" fill="var(--warn)" opacity="0.75"/>
        <rect x="170" y="72" width="460" height="24" fill="var(--err)" opacity="0.78"/>
        <rect x="630" y="72" width="150" height="24" rx="0" fill="var(--accent)" opacity="0.75"/>
        <text x="790" y="89" font-size="12" font-weight="800" fill="var(--err)">~4–7 hours</text>
        <text x="95" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">host-cmake/openssl</text>
        <text x="400" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">linux-custom + 1000s of [M] modules</text>
        <text x="705" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">Target pkgs</text>

        <!-- Bar 2 -->
        <text x="20" y="124" font-size="11.5" font-weight="700" fill="var(--text)">Incremental Rootfs Overlay Rebuild (make without clean)</text>
        <rect x="20" y="132" width="95" height="22" rx="5" fill="var(--accent)"/>
        <text x="125" y="147" font-size="12" font-weight="700" fill="var(--accent)">~30–90 sec (+ SD flash)</text>

        <!-- Bar 3 -->
        <text x="20" y="176" font-size="11.5" font-weight="700" fill="var(--text)">Out-of-Tree Driver Compile (make in stepper_driver/)</text>
        <rect x="20" y="184" width="28" height="22" rx="5" fill="var(--book)"/>
        <text x="58" y="199" font-size="12" font-weight="700" fill="var(--book)">~3–5 sec -> stepper_driver.ko</text>

        <!-- Bar 4 -->
        <text x="20" y="226" font-size="11.5" font-weight="700" fill="var(--text)">Phase II Final Loop (arm-linux-gcc + scp + ssh run)</text>
        <rect x="20" y="232" width="12" height="12" rx="3" fill="var(--ok)"/>
        <text x="42" y="242" font-size="12" font-weight="800" fill="var(--ok)">~1–2 sec (Direct SSH/SCP deployment)</text>
      </svg>
      <div class="diagram-caption">Figure 2.2 — Why Buildroot's initial from-source build takes hours on a dual-core VM, and how incremental make + out-of-tree Kbuild + Ethernet SSH/SCP collapses turnaround from 7 hours to 2 seconds.</div>
    </div>`;
  },

  sdcardAndMemoryLayout() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SD Card Partition Layout and ARM 32-bit Virtual Memory Layout">
        <!-- Top Half: sdcard.img Physical Disk Layout -->
        <text x="18" y="24" font-size="13" font-weight="800" fill="var(--text)">A. output/images/sdcard.img — Physical Block Layout (genimage MBR Disk Image)</text>

        <!-- MBR -->
        <rect x="18" y="38" width="66" height="92" rx="6" fill="var(--warn-bg)" stroke="var(--warn)" stroke-width="1.5"/>
        <text x="51" y="62" text-anchor="middle" font-size="11" font-weight="800" fill="var(--warn)">MBR</text>
        <text x="51" y="79" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Sector 0</text>
        <text x="51" y="94" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">512 Bytes</text>
        <text x="51" y="114" text-anchor="middle" font-size="8.5" fill="var(--text-faint)">Part Table</text>

        <!-- Partition 1: boot.vfat -->
        <rect x="92" y="38" width="320" height="92" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="252" y="57" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--accent-strong)">Partition 1: boot (boot.vfat — FAT32 / VFAT, ~32 MiB)</text>
        <text x="104" y="76" font-size="10" fill="var(--text)">• rpi-firmware/bootcode.bin  • start.elf  • fixup.dat</text>
        <text x="104" y="92" font-size="10" fill="var(--text)">• config.txt  • cmdline.txt (root=/dev/mmcblk0p2)</text>
        <text x="104" y="108" font-size="10" fill="var(--text)">• zImage (compressed kernel)  • bcm2709-rpi-2-b.dtb</text>
        <text x="104" y="122" font-size="9.2" fill="var(--text-faint)">Mounted/read at boot by VideoCore IV GPU BootROM</text>

        <!-- Partition 2: rootfs.ext4 -->
        <rect x="420" y="38" width="484" height="92" rx="6" fill="var(--teal-soft)" stroke="var(--teal)" stroke-width="1.5"/>
        <text x="662" y="57" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--teal)">Partition 2: rootfs (rootfs.ext4 — Exact Size 120 MiB = 125,829,120 B)</text>
        <text x="432" y="76" font-size="10" fill="var(--text)">• /bin, /sbin (BusyBox)  • /lib (glibc/uClibc + modules)  • /usr/sbin/sshd</text>
        <text x="432" y="92" font-size="10" fill="var(--text)">• /etc/network/interfaces, /etc/ssh/  • /root/stepper_driver.ko &amp; test_*</text>
        <text x="432" y="108" font-size="10" fill="var(--text)">• /dev/root (/dev/mmcblk0p2) mounted read-write on Linux boot</text>
        <text x="432" y="122" font-size="9.2" fill="var(--text-faint)">Total sdcard.img ≈ 152 MiB (binary 1024²) = 159.4 MB (decimal 1000²)</text>

        <!-- Bottom Half: ARM 32-bit Virtual Address Space -->
        <text x="18" y="168" font-size="13" font-weight="800" fill="var(--text)">B. Runtime 32-Bit ARM Virtual Memory Layout (3G / 1G Split on BCM2836)</text>

        <!-- Memory Bar -->
        <rect x="18" y="182" width="540" height="68" rx="8" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.5"/>
        <text x="288" y="202" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--accent)">USER SPACE (3 GiB): 0x00000000 – 0xBFFFFFFF (EL0 / Unprivileged)</text>
        <text x="288" y="220" text-anchor="middle" font-size="10" fill="var(--text-muted)">test_bidirectional ELF (.text, .data, heap, stack, glibc)</text>
        <text x="288" y="236" text-anchor="middle" font-size="9.8" fill="var(--err)">Direct kernel/MMIO dereference prohibited by MMU</text>

        <rect x="564" y="182" width="340" height="68" rx="8" fill="var(--err-bg)" stroke="var(--err)" stroke-width="1.5"/>
        <text x="734" y="202" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--err)">KERNEL SPACE (1 GiB): 0xC0000000 – 0xFFFFFFFF</text>
        <text x="734" y="220" text-anchor="middle" font-size="10" fill="var(--text-muted)">PAGE_OFFSET | zImage | kmalloc | vmalloc</text>
        <text x="734" y="236" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">stepper_driver.ko + ioremap() -&gt; BCM2836 MMIO</text>

        <!-- Physical MMIO Detail -->
        <rect x="18" y="266" width="886" height="66" rx="8" fill="var(--deep-bg)" stroke="var(--deep-border)"/>
        <text x="32" y="286" font-size="11" font-weight="800" fill="var(--deep)">Hardware Physical Address Mapping (LDD Ch. 8 &amp; Ch. 13):</text>
        <text x="32" y="304" font-size="10.2" fill="var(--text-muted)">• BCM2836 Physical RAM: 0x00000000 – 0x3EFFFFFF (1 GB LPDDR2)  |  BCM2836 Peripheral Base: 0x3F000000 (vs 0x20000000 on Pi 1)</text>
        <text x="32" y="321" font-size="10.2" fill="var(--text-muted)">• GPIO Controller MMIO: 0x3F200000 (GPFSEL, GPSET0, GPCLR0) mapped into kernel virtual memory via ioremap() inside pinctrl-bcm2835</text>
      </svg>
      <div class="diagram-caption">Figure 3.1 — Physical partition layout inside sdcard.img (top) and 32-bit ARM Linux 3G/1G virtual address separation explaining why copy_from_user() and kernel GPIO drivers are mandatory (bottom).</div>
    </div>`;
  },

  bootSequence() {
    const steps = [
      { n: "1", title: "GPU BootROM", sub: "BCM2836 SoC Silicon", desc: "VideoCore IV GPU boots FIRST (ARM cores held in reset). Reads FAT32 Partition 1." },
      { n: "2", title: "bootcode.bin", sub: "L2 Cache + SDRAM", desc: "Initializes RAM timing so larger stage-2 firmware can load into LPDDR2." },
      { n: "3", title: "start.elf + config.txt", sub: "GPU Firmware + DTB", desc: "Reads config.txt & cmdline.txt, patches bcm2709-rpi-2-b.dtb, loads zImage." },
      { n: "4", title: "ARM Kernel Boot", sub: "zImage start_kernel()", desc: "Releases 4x Cortex-A7 cores; probes pinctrl-bcm2835 (GPIO base 512); mounts mmcblk0p2." },
      { n: "5", title: "BusyBox /sbin/init", sub: "PID 1 User Space", desc: "Runs /etc/inittab -> /etc/init.d/S* scripts (network eth0, S50sshd, getty console)." }
    ];
    let boxes = steps.map((s, i) => {
      const x = 14 + i * 180;
      const arrow = i < steps.length - 1 ? `<line x1="${x+166}" y1="88" x2="${x+178}" y2="88" stroke="var(--accent)" stroke-width="2" marker-end="url(#bs-arr)"/>` : "";
      return `
        <rect x="${x}" y="22" width="164" height="132" rx="10" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.4"/>
        <circle cx="${x+24}" cy="44" r="12" fill="var(--accent)"/>
        <text x="${x+24}" y="48" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${s.n}</text>
        <text x="${x+44}" y="48" font-size="11.5" font-weight="800" fill="var(--text)">${s.title}</text>
        <text x="${x+12}" y="70" font-size="10" font-weight="700" fill="var(--teal)">${s.sub}</text>
        <foreignObject x="${x+10}" y="78" width="144" height="70">
          <div xmlns="http://www.w3.org/1999/xhtml" style="font-size:10.5px;line-height:1.35;color:var(--text-muted);font-family:var(--font-sans);">${s.desc}</div>
        </foreignObject>
        ${arrow}`;
    }).join("");
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Raspberry Pi 2 GPU-to-Linux Cold Boot Sequence">
        <defs>
          <marker id="bs-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        ${boxes}
      </svg>
      <div class="diagram-caption">Figure 3.2 — Unique Raspberry Pi GPU-first cold boot chain: unlike x86 BIOS/UEFI or U-Boot boards, the VideoCore IV GPU brings up SDRAM and loads the Linux kernel before ARM cores wake up.</div>
    </div>`;
  },

  wiringSchematic() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Verified Raspberry Pi 2 to ULN2003AN to 28BYJ-48 Wiring Schematic">
        <defs>
          <marker id="w-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)"/>
          </marker>
        </defs>

        <!-- RPi2 J8 Header subset -->
        <rect x="16" y="20" width="278" height="298" rx="10" fill="var(--bg-elev)" stroke="var(--teal)" stroke-width="1.5"/>
        <text x="155" y="43" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--teal)">RASPBERRY PI 2 (J8 HEADER)</text>

        <!-- Pin rows -->
        <rect x="28" y="58" width="254" height="30" rx="5" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <text x="38" y="77" font-size="11" font-weight="700" fill="var(--err)">Pin 2 (5V Power)</text>
        <text x="272" y="77" text-anchor="end" font-size="10.5" fill="var(--text-muted)">+5V Rail</text>

        <rect x="28" y="94" width="254" height="30" rx="5" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="38" y="113" font-size="11" font-weight="700" fill="var(--text)">Pin 6 (Ground)</text>
        <text x="272" y="113" text-anchor="end" font-size="10.5" fill="var(--text-muted)">0V Reference</text>

        <rect x="28" y="132" width="254" height="32" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="38" y="152" font-size="11" font-weight="700" fill="var(--accent-strong)">Pin 11 -> BCM 17</text>
        <text x="272" y="152" text-anchor="end" font-size="10.5" font-weight="700" fill="var(--accent)">Kernel GPIO 529</text>

        <rect x="28" y="170" width="254" height="32" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="38" y="190" font-size="11" font-weight="700" fill="var(--accent-strong)">Pin 12 -> BCM 18</text>
        <text x="272" y="190" text-anchor="end" font-size="10.5" font-weight="700" fill="var(--accent)">Kernel GPIO 530</text>

        <rect x="28" y="208" width="254" height="32" rx="5" fill="var(--ok-bg)" stroke="var(--ok)"/>
        <text x="38" y="228" font-size="11" font-weight="700" fill="var(--ok)">Pin 13 -> BCM 27 (Verified)</text>
        <text x="272" y="228" text-anchor="end" font-size="10.5" font-weight="700" fill="var(--ok)">Kernel GPIO 539</text>

        <rect x="28" y="246" width="254" height="32" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="38" y="266" font-size="11" font-weight="700" fill="var(--accent-strong)">Pin 15 -> BCM 22</text>
        <text x="272" y="266" text-anchor="end" font-size="10.5" font-weight="700" fill="var(--accent)">Kernel GPIO 534</text>

        <text x="155" y="302" text-anchor="middle" font-size="10" font-weight="700" fill="var(--err)">Audit Note: Pin 36 is BCM 16 (NOT BCM 27)</text>

        <!-- ULN2003AN Driver -->
        <rect x="360" y="20" width="255" height="298" rx="10" fill="var(--bg-elev)" stroke="var(--warn)" stroke-width="1.5"/>
        <text x="487" y="43" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--warn)">ULN2003 DRIVER / DIP-16</text>

        <rect x="374" y="58" width="227" height="30" rx="5" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <text x="487" y="77" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--err)">VCC (+) / DIP Pin 9 (COM) -&gt; +5V</text>

        <rect x="374" y="94" width="227" height="30" rx="5" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="487" y="113" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">GND (-) / DIP Pin 8 -&gt; Pi GND</text>

        <rect x="374" y="132" width="227" height="32" rx="5" fill="var(--bg-subtle)"/>
        <text x="386" y="152" font-size="11" font-weight="700" fill="var(--text)">IN1 (Pin 1)</text>
        <text x="590" y="152" text-anchor="end" font-size="10.5" fill="var(--text-muted)">OUT1 (Pin 16)</text>

        <rect x="374" y="170" width="227" height="32" rx="5" fill="var(--bg-subtle)"/>
        <text x="386" y="190" font-size="11" font-weight="700" fill="var(--text)">IN2 (Pin 2)</text>
        <text x="590" y="190" text-anchor="end" font-size="10.5" fill="var(--text-muted)">OUT2 (Pin 15)</text>

        <rect x="374" y="208" width="227" height="32" rx="5" fill="var(--bg-subtle)"/>
        <text x="386" y="228" font-size="11" font-weight="700" fill="var(--text)">IN3 (Pin 3)</text>
        <text x="590" y="228" text-anchor="end" font-size="10.5" fill="var(--text-muted)">OUT3 (Pin 14)</text>

        <rect x="374" y="246" width="227" height="32" rx="5" fill="var(--bg-subtle)"/>
        <text x="386" y="266" font-size="11" font-weight="700" fill="var(--text)">IN4 (Pin 4)</text>
        <text x="590" y="266" text-anchor="end" font-size="10.5" fill="var(--text-muted)">OUT4 (Pin 13)</text>

        <text x="487" y="302" text-anchor="middle" font-size="9.8" fill="var(--text-faint)">7x NPN Darlingtons sink coil current + Clamp Diodes</text>

        <!-- 28BYJ-48 Stepper -->
        <rect x="678" y="38" width="226" height="260" rx="10" fill="var(--bg-elev)" stroke="var(--book)" stroke-width="1.5"/>
        <text x="791" y="61" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--book)">28BYJ-48 STEPPER</text>
        <text x="791" y="78" text-anchor="middle" font-size="10" fill="var(--text-faint)">5-Wire Unipolar JST Plug</text>

        <rect x="692" y="92" width="198" height="28" rx="5" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <text x="791" y="110" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--err)">Red Wire: +5V Center Tap</text>

        <rect x="692" y="132" width="198" height="32" rx="5" fill="#1d4ed822" stroke="#3b82f6"/>
        <text x="791" y="152" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">Blue Wire (Coil A / OUT1)</text>

        <rect x="692" y="170" width="198" height="32" rx="5" fill="#ec489922" stroke="#ec4899"/>
        <text x="791" y="190" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">Pink Wire (Coil B / OUT2)</text>

        <rect x="692" y="208" width="198" height="32" rx="5" fill="#eab30822" stroke="#eab308"/>
        <text x="791" y="228" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">Yellow Wire (Coil C / OUT3)</text>

        <rect x="692" y="246" width="198" height="32" rx="5" fill="#f9731622" stroke="#f97316"/>
        <text x="791" y="266" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">Orange Wire (Coil D / OUT4)</text>

        <!-- Wiring Lines -->
        <line x1="282" y1="73" x2="372" y2="73" stroke="var(--err)" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="282" y1="109" x2="372" y2="109" stroke="var(--text-muted)" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="282" y1="148" x2="372" y2="148" stroke="var(--accent)" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="282" y1="186" x2="372" y2="186" stroke="var(--accent)" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="282" y1="224" x2="372" y2="224" stroke="var(--ok)" stroke-width="2.4" marker-end="url(#w-arr)"/>
        <line x1="282" y1="262" x2="372" y2="262" stroke="var(--accent)" stroke-width="2" marker-end="url(#w-arr)"/>

        <!-- ULN2003 to Stepper -->
        <path d="M 601 73 L 640 73 L 640 106 L 690 106" fill="none" stroke="var(--err)" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="601" y1="148" x2="690" y2="148" stroke="#3b82f6" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="601" y1="186" x2="690" y2="186" stroke="#ec4899" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="601" y1="224" x2="690" y2="224" stroke="#eab308" stroke-width="2" marker-end="url(#w-arr)"/>
        <line x1="601" y1="262" x2="690" y2="262" stroke="#f97316" stroke-width="2" marker-end="url(#w-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 5.1 — Verified Raspberry Pi 2 ↔ ULN2003AN ↔ 28BYJ-48 Wiring Schematic, highlighting the Red +5V center tap and the Pin 13 (BCM 27) correction.</div>
    </div>`;
  },

  driverKernelBridge() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="User Space ioctl to Kernel Driver to Hardware Path">
        <defs>
          <marker id="dk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>

        <rect x="14" y="22" width="180" height="180" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="104" y="46" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--accent-strong)">USER SPACE (EL0)</text>
        <text x="26" y="72" font-size="10.5" font-weight="700" fill="var(--text)">test_bidirectional.c</text>
        <text x="26" y="92" font-size="10" fill="var(--text-muted)">1. open("/dev/stepper")</text>
        <text x="26" y="110" font-size="10" fill="var(--text-muted)">2. ioctl(fd, INIT, &amp;mode)</text>
        <text x="26" y="128" font-size="10" fill="var(--text-muted)">3. ioctl(fd, START, &amp;512)</text>
        <text x="26" y="146" font-size="10" fill="var(--text-muted)">4. ioctl(fd, STOP)</text>
        <text x="26" y="172" font-size="9.5" fill="var(--text-faint)">ARM SVC #0 syscall trap</text>

        <rect x="220" y="22" width="175" height="180" rx="10" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.5"/>
        <text x="307" y="46" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text)">VFS &amp; CHAR DEV</text>
        <text x="232" y="72" font-size="10" fill="var(--text-muted)">/dev/stepper</text>
        <text x="232" y="90" font-size="10" fill="var(--text-muted)">Major: 243 (dynamic)</text>
        <text x="232" y="108" font-size="10" fill="var(--text-muted)">Minor: 0</text>
        <text x="232" y="130" font-size="10" font-weight="700" fill="var(--accent)">struct cdev + fops</text>
        <text x="232" y="148" font-size="10" fill="var(--text-muted)">.unlocked_ioctl -&gt;</text>
        <text x="232" y="164" font-size="10" fill="var(--text-muted)">dev_ioctl()</text>

        <rect x="422" y="22" width="250" height="180" rx="10" fill="var(--err-bg)" stroke="var(--err)" stroke-width="1.5"/>
        <text x="547" y="46" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--err)">stepper_driver.ko (EL1)</text>
        <text x="434" y="72" font-size="10" fill="var(--text)">1. copy_from_user(&amp;val, arg)</text>
        <text x="434" y="90" font-size="10" fill="var(--text)">2. seq_idx = (mode==1)? 3-s : s</text>
        <text x="434" y="108" font-size="10" fill="var(--text)">3. gpio_set_value(512+bcm, v)</text>
        <text x="434" y="126" font-size="10" fill="var(--warn)">4. udelay(2000) [busy wait]</text>
        <text x="434" y="148" font-size="9.5" fill="var(--text-muted)">Defect: CPU spins 4.09s per</text>
        <text x="434" y="162" font-size="9.5" fill="var(--text-muted)">512 steps; STOP cannot preempt</text>
        <text x="434" y="182" font-size="9.5" font-weight="700" fill="var(--ok)">Fix: hrtimer + spin_lock_irqsave</text>

        <rect x="698" y="22" width="208" height="180" rx="10" fill="var(--deep-bg)" stroke="var(--deep)" stroke-width="1.5"/>
        <text x="802" y="46" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--deep)">pinctrl-bcm2835</text>
        <text x="710" y="72" font-size="10" fill="var(--text)">gpiochip base = 512</text>
        <text x="710" y="92" font-size="10" fill="var(--text-muted)">529 -&gt; BCM 17 (Pin 11)</text>
        <text x="710" y="108" font-size="10" fill="var(--text-muted)">530 -&gt; BCM 18 (Pin 12)</text>
        <text x="710" y="124" font-size="10" fill="var(--text-muted)">539 -&gt; BCM 27 (Pin 13)</text>
        <text x="710" y="140" font-size="10" fill="var(--text-muted)">534 -&gt; BCM 22 (Pin 15)</text>
        <text x="710" y="166" font-size="9.8" font-weight="700" fill="var(--deep)">MMIO 0x3F200000</text>
        <text x="710" y="182" font-size="9.5" fill="var(--text-muted)">Writes GPSET0 / GPCLR0</text>

        <line x1="194" y1="112" x2="218" y2="112" stroke="var(--accent)" stroke-width="2" marker-end="url(#dk-arr)"/>
        <line x1="395" y1="112" x2="420" y2="112" stroke="var(--accent)" stroke-width="2" marker-end="url(#dk-arr)"/>
        <line x1="672" y1="112" x2="696" y2="112" stroke="var(--accent)" stroke-width="2" marker-end="url(#dk-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 6.1 — Complete syscall-to-silicon execution path from user-space ioctl() through the VFS and stepper_driver.ko to BCM2836 MMIO registers.</div>
    </div>`;
  },

  networkTopology() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 295" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Working Bridged Ethernet SSH and SCP Topology">
        <defs>
          <marker id="net-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok)"/>
          </marker>
        </defs>

        <!-- Ubuntu VM -->
        <rect x="18" y="24" width="248" height="175" rx="10" fill="var(--bg-elev)" stroke="var(--accent)" stroke-width="1.6"/>
        <text x="142" y="47" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent)">UBUNTU VM (Guest)</text>
        <text x="32" y="72" font-size="10.8" fill="var(--text)">Interface: <tspan font-weight="700">ens33</tspan> (nmcli: pi-direct)</text>
        <text x="32" y="91" font-size="11" font-weight="700" fill="var(--ok)">IP: 192.168.0.200 / 24</text>
        <text x="32" y="110" font-size="10.2" fill="var(--text-muted)">Key: ~/.ssh/id_ed25519</text>
        <text x="32" y="130" font-size="10" fill="var(--text-muted)">MAC: 00:0c:29:f9:4d:2f</text>
        <rect x="32" y="144" width="220" height="42" rx="6" fill="var(--bg-subtle)"/>
        <text x="142" y="162" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text)">scp binary root@192.168.0.150:/root/</text>
        <text x="142" y="177" text-anchor="middle" font-size="10" fill="var(--text-muted)">ssh root@192.168.0.150</text>

        <!-- VMware VMnet0 Bridge + Windows Host -->
        <rect x="314" y="24" width="286" height="175" rx="10" fill="var(--bg-elev)" stroke="var(--warn)" stroke-width="1.6"/>
        <text x="457" y="47" text-anchor="middle" font-size="12" font-weight="800" fill="var(--warn)">WINDOWS + VMWARE LAYER-2 BRIDGE</text>
        <rect x="330" y="60" width="254" height="58" rx="7" fill="var(--ok-bg)" stroke="var(--ok)"/>
        <text x="457" y="79" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ok)">VMnet0: Bridged (Pinned NIC)</text>
        <text x="457" y="96" text-anchor="middle" font-size="10" fill="var(--text)">Bridged to: Realtek PCIe GbE Family</text>
        <text x="457" y="110" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">(Avoids Automatic bridging onto Wi-Fi)</text>

        <rect x="330" y="128" width="254" height="58" rx="7" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="457" y="147" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--text)">Windows Realtek NIC</text>
        <text x="457" y="163" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">Static IP: 192.168.0.100 / 24</text>
        <text x="457" y="178" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Replaced fallback APIPA 169.254.219.56</text>

        <!-- Raspberry Pi 2 -->
        <rect x="648" y="24" width="254" height="175" rx="10" fill="var(--bg-elev)" stroke="var(--teal)" stroke-width="1.6"/>
        <text x="775" y="47" text-anchor="middle" font-size="12" font-weight="800" fill="var(--teal)">RASPBERRY PI 2 (Target)</text>
        <text x="662" y="72" font-size="10.8" fill="var(--text)">Interface: <tspan font-weight="700">eth0</tspan> (/etc/network/interfaces)</text>
        <text x="662" y="91" font-size="11" font-weight="700" fill="var(--ok)">Static IP: 192.168.0.150 / 24</text>
        <text x="662" y="110" font-size="10.2" fill="var(--text-muted)">Daemon: /usr/sbin/sshd (Port 22)</text>
        <text x="662" y="128" font-size="10" fill="var(--text-muted)">Auth: /root/.ssh/authorized_keys</text>
        <rect x="662" y="144" width="226" height="42" rx="6" fill="var(--teal-soft)"/>
        <text x="775" y="162" text-anchor="middle" font-size="10" font-weight="700" fill="var(--teal)">Stored on /dev/root (/dev/mmcblk0p2)</text>
        <text x="775" y="177" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Persists across power cycles</text>

        <!-- Why failed box -->
        <rect x="18" y="216" width="884" height="62" rx="8" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <text x="32" y="236" font-size="11" font-weight="800" fill="var(--err)">Summary of Network Bring-Up Fault Conditions:</text>
        <text x="32" y="253" font-size="10.2" fill="var(--text-muted)">1. Wi-Fi (wlan0): RPi 2 Model B v1.1 lacks onboard WLAN.  2. DHCP (udhcpc): Direct PC-to-Pi cable has no DHCP server.  3. VMnet8 NAT: Isolates VM subnet.</text>
        <text x="32" y="269" font-size="10.2" fill="var(--text-muted)">4. Bridged Automatic: Bound VMnet0 to host Wi-Fi instead of Ethernet port.  5. Transient ip addr add: NetworkManager evicted 192.168.0.200 until saved via nmcli.</text>

        <line x1="266" y1="100" x2="312" y2="100" stroke="var(--ok)" stroke-width="2.4" marker-end="url(#net-ok)"/>
        <line x1="600" y1="100" x2="646" y2="100" stroke="var(--ok)" stroke-width="2.4" marker-end="url(#net-ok)"/>
        <text x="623" y="91" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ok)">Cat5e</text>
      </svg>
      <div class="diagram-caption">Figure 9.1 — Final working Layer-2/Layer-3 network topology connecting Windows, Ubuntu VMware (VMnet0 pinned to Realtek NIC), and Raspberry Pi 2 over direct Ethernet.</div>
    </div>`;
  },

  br2ExternalTree() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BR2_EXTERNAL Architecture Diagram">
        <defs>
          <marker id="ext-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--teal)"/>
          </marker>
        </defs>

        <!-- Upstream Buildroot -->
        <rect x="16" y="20" width="290" height="218" rx="10" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.5"/>
        <text x="161" y="44" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">~/buildroot/ (UNMODIFIED GIT)</text>
        <text x="30" y="68" font-size="10.5" fill="var(--text-muted)">• Clean upstream Buildroot 2026.08</text>
        <text x="30" y="86" font-size="10.5" fill="var(--text-muted)">• configs/raspberrypi2_defconfig</text>
        <text x="30" y="104" font-size="10.5" fill="var(--text-muted)">• package/ (2,000+ upstream pkgs)</text>
        <text x="30" y="122" font-size="10.5" fill="var(--text-muted)">• linux/ (kernel infrastructure)</text>
        <rect x="30" y="142" width="262" height="78" rx="7" fill="var(--bg-subtle)"/>
        <text x="161" y="162" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--accent)">Invocation Command:</text>
        <text x="161" y="182" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--text)">make BR2_EXTERNAL=../br2_stepper</text>
        <text x="161" y="200" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--text)">rpi2_stepper_defconfig &amp;&amp; make</text>

        <!-- BR2_EXTERNAL Layer -->
        <rect x="360" y="20" width="320" height="218" rx="10" fill="var(--teal-soft)" stroke="var(--teal)" stroke-width="1.6"/>
        <text x="520" y="44" text-anchor="middle" font-size="12" font-weight="800" fill="var(--teal)">~/br2_stepper/ (EXTERNAL TREE)</text>
        <text x="376" y="68" font-size="10.5" fill="var(--text)">• <tspan font-weight="700">external.desc</tspan> (name: STEPPER_PROJ)</text>
        <text x="376" y="86" font-size="10.5" fill="var(--text)">• <tspan font-weight="700">Config.in</tspan> + <tspan font-weight="700">external.mk</tspan></text>
        <text x="376" y="104" font-size="10.5" fill="var(--text)">• <tspan font-weight="700">configs/rpi2_stepper_defconfig</tspan></text>
        <text x="376" y="122" font-size="10.5" fill="var(--text)">• <tspan font-weight="700">board/rpi2/</tspan> (linux.config, overlay, .dts)</text>
        <text x="376" y="140" font-size="10.5" fill="var(--text)">• <tspan font-weight="700">package/stepper_driver/</tspan> (.mk + Config.in)</text>
        <text x="376" y="158" font-size="10.5" fill="var(--text)">• <tspan font-weight="700">package/stepper_app/</tspan> (.mk + Config.in)</text>
        <rect x="376" y="172" width="288" height="50" rx="7" fill="var(--bg-elev)" stroke="var(--teal)"/>
        <text x="520" y="192" text-anchor="middle" font-size="10.2" font-weight="700" fill="var(--teal)">$(eval $(kernel-module)) + $(eval $(generic-package))</text>
        <text x="520" y="208" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">Auto-rebuilds .ko whenever kernel upgrades</text>

        <!-- Output Image -->
        <rect x="728" y="55" width="176" height="148" rx="10" fill="var(--ok-bg)" stroke="var(--ok)" stroke-width="1.6"/>
        <text x="816" y="82" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ok)">OUTPUT IMAGE</text>
        <text x="816" y="108" text-anchor="middle" font-size="10.5" fill="var(--text)">• /lib/modules/.../extra/</text>
        <text x="816" y="124" text-anchor="middle" font-size="10.5" fill="var(--text)">  stepper_driver.ko</text>
        <text x="816" y="146" text-anchor="middle" font-size="10.5" fill="var(--text)">• /usr/bin/stepper_ctl</text>
        <text x="816" y="168" text-anchor="middle" font-size="10.5" fill="var(--text)">• /etc/init.d/S99stepper</text>
        <text x="816" y="188" text-anchor="middle" font-size="9.5" fill="var(--ok)">Upstream checkout stays clean</text>

        <line x1="358" y1="129" x2="308" y2="129" stroke="var(--teal)" stroke-width="2" marker-end="url(#ext-arr)"/>
        <line x1="680" y1="129" x2="726" y2="129" stroke="var(--teal)" stroke-width="2" marker-end="url(#ext-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 10.1 — Separating upstream Buildroot from your custom board, packages, and kernel-module recipes via BR2_EXTERNAL (Buildroot Manual Ch. 9.2 &amp; Ch. 18.21).</div>
    </div>`;
  },

  timingComparison() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Driver Timing Architecture Comparison">
        <text x="20" y="25" font-size="13" font-weight="800" fill="var(--text)">CPU Utilization &amp; Preemption Latency During a 512-Step (4.096s) Motor Move</text>

        <!-- Row 1: udelay -->
        <text x="20" y="58" font-size="11.5" font-weight="700" fill="var(--err)">1. v4.1 Current: udelay(2000) Busy-Wait Inside ioctl()</text>
        <rect x="20" y="66" width="660" height="28" rx="5" fill="var(--err)" opacity="0.82"/>
        <text x="350" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">100% CPU Core Spun in Delay Loop for 4,096 ms — IOCTL_STEPPER_STOP Blocked</text>
        <text x="692" y="84" font-size="11" font-weight="700" fill="var(--err)">Blocked</text>

        <!-- Row 2: usleep_range -->
        <text x="20" y="122" font-size="11.5" font-weight="700" fill="var(--warn)">2. Improved Synchronous: usleep_range(2000, 2200)</text>
        <rect x="20" y="130" width="660" height="28" rx="5" fill="var(--warn-bg)" stroke="var(--warn)"/>
        <rect x="26" y="151" width="12" height="6" rx="1.5" fill="var(--warn)"/>
        <rect x="120" y="151" width="12" height="6" rx="1.5" fill="var(--warn)"/>
        <rect x="220" y="151" width="12" height="6" rx="1.5" fill="var(--warn)"/>
        <rect x="320" y="151" width="12" height="6" rx="1.5" fill="var(--warn)"/>
        <rect x="420" y="151" width="12" height="6" rx="1.5" fill="var(--warn)"/>
        <rect x="520" y="151" width="12" height="6" rx="1.5" fill="var(--warn)"/>
        <rect x="620" y="151" width="12" height="6" rx="1.5" fill="var(--warn)"/>
        <text x="350" y="145" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">&lt;1% CPU (Sleeps cleanly between GPIO writes; still blocks caller process)</text>
        <text x="692" y="148" font-size="11" font-weight="700" fill="var(--warn)">Sleeps</text>

        <!-- Row 3: hrtimer -->
        <text x="20" y="186" font-size="11.5" font-weight="700" fill="var(--ok)">3. Production Non-Blocking: hrtimer (2ms period) + spin_lock_irqsave</text>
        <rect x="20" y="194" width="660" height="28" rx="5" fill="var(--ok-bg)" stroke="var(--ok)"/>
        <rect x="20" y="194" width="12" height="28" fill="var(--ok)"/>
        <text x="360" y="212" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ok)">hrtimer drives asynchronous 2ms phase cadence; STOP halts via waitqueue</text>
        <text x="692" y="212" font-size="11" font-weight="700" fill="var(--ok)">Async</text>
      </svg>
      <div class="diagram-caption">Figure 11.1 — Why udelay() starves the system in v4.1 and how usleep_range() vs hrtimer solves CPU burn and emergency STOP latency (LDD Ch. 6).</div>
    </div>`;
  },

  irqTopBottomHalf() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Linux Hardware Interrupt Top Half and Bottom Half Pipeline">
        <defs>
          <marker id="irq-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>

        <rect x="14" y="28" width="185" height="148" rx="10" fill="var(--warn-bg)" stroke="var(--warn)" stroke-width="1.5"/>
        <text x="106" y="52" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--warn)">1. HARDWARE SIGNAL</text>
        <text x="28" y="78" font-size="10.5" fill="var(--text)">Limit Switch / E-Stop</text>
        <text x="28" y="96" font-size="10.5" fill="var(--text)">Falling edge on GPIO</text>
        <text x="28" y="116" font-size="10" fill="var(--text-muted)">BCM2836 GIC asserts</text>
        <text x="28" y="132" font-size="10" fill="var(--text-muted)">IRQ line to Cortex-A7</text>

        <rect x="234" y="28" width="215" height="148" rx="10" fill="var(--err-bg)" stroke="var(--err)" stroke-width="1.5"/>
        <text x="341" y="52" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--err)">2. TOP HALF (Hard IRQ)</text>
        <text x="248" y="78" font-size="10.5" fill="var(--text)">irq_handler_t (Atomic Context)</text>
        <text x="248" y="96" font-size="10" fill="var(--text-muted)">• Cannot sleep / use mutex</text>
        <text x="248" y="114" font-size="10" fill="var(--text-muted)">• Sets atomic stop flag</text>
        <text x="248" y="132" font-size="10" fill="var(--text-muted)">• Cancels hrtimer / zeros coils</text>
        <text x="248" y="152" font-size="10" font-weight="700" fill="var(--err)">Returns IRQ_WAKE_THREAD</text>

        <rect x="484" y="28" width="205" height="148" rx="10" fill="var(--book-bg)" stroke="var(--book)" stroke-width="1.5"/>
        <text x="586" y="52" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--book)">3. BOTTOM HALF</text>
        <text x="498" y="78" font-size="10.5" fill="var(--text)">Threaded IRQ / Workqueue</text>
        <text x="498" y="96" font-size="10" fill="var(--text-muted)">• Runs in kernel thread</text>
        <text x="498" y="114" font-size="10" fill="var(--text-muted)">• May sleep &amp; take mutex</text>
        <text x="498" y="132" font-size="10" fill="var(--text-muted)">• Debounces switch (msleep)</text>
        <text x="498" y="152" font-size="10" font-weight="700" fill="var(--book)">wake_up_interruptible()</text>

        <rect x="724" y="28" width="180" height="148" rx="10" fill="var(--ok-bg)" stroke="var(--ok)" stroke-width="1.5"/>
        <text x="814" y="52" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ok)">4. USER SPACE</text>
        <text x="738" y="78" font-size="10.5" fill="var(--text)">poll() / blocking read()</text>
        <text x="738" y="98" font-size="10" fill="var(--text-muted)">Woken from wait_queue</text>
        <text x="738" y="118" font-size="10" fill="var(--text-muted)">Reports home-position</text>
        <text x="738" y="136" font-size="10" fill="var(--text-muted)">or E-Stop trip immediately</text>

        <line x1="199" y1="102" x2="232" y2="102" stroke="var(--accent)" stroke-width="2" marker-end="url(#irq-arr)"/>
        <line x1="449" y1="102" x2="482" y2="102" stroke="var(--accent)" stroke-width="2" marker-end="url(#irq-arr)"/>
        <line x1="689" y1="102" x2="722" y2="102" stroke="var(--accent)" stroke-width="2" marker-end="url(#irq-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 13.1 — Split Top-Half / Bottom-Half interrupt architecture for adding hardware limit switches or E-Stop buttons (LDD Ch. 5 &amp; Ch. 9).</div>
    </div>`;
  },

  initDevBootTree() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BusyBox Init, devtmpfs, and SNNfoo Startup Order">
        <defs>
          <marker id="init-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>

        <rect x="14" y="24" width="210" height="200" rx="10" fill="var(--bg-elev)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="119" y="48" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--accent)">1. KERNEL &amp; /dev SETUP</text>
        <text x="26" y="74" font-size="10.5" fill="var(--text)">CONFIG_DEVTMPFS_MOUNT=y</text>
        <text x="26" y="92" font-size="10" fill="var(--text-muted)">• Mounts devtmpfs at /dev</text>
        <text x="26" y="109" font-size="10" fill="var(--text-muted)">• Auto-creates /dev/mmcblk0</text>
        <text x="26" y="126" font-size="10" fill="var(--text-muted)">• device_create() -> /dev/stepper</text>
        <rect x="26" y="142" width="186" height="66" rx="7" fill="var(--warn-bg)" stroke="var(--warn-border)"/>
        <text x="119" y="162" text-anchor="middle" font-size="10.2" font-weight="700" fill="var(--warn)">Optional Hotplug:</text>
        <text x="119" y="179" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">mdev (/etc/mdev.conf) or eudev</text>
        <text x="119" y="195" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">(Required for USB automount)</text>

        <rect x="258" y="24" width="215" height="200" rx="10" fill="var(--bg-elev)" stroke="var(--teal)" stroke-width="1.5"/>
        <text x="365" y="48" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--teal)">2. PID 1 (/sbin/init)</text>
        <text x="272" y="74" font-size="10.5" font-weight="700" fill="var(--text)">Reads /etc/inittab:</text>
        <text x="272" y="94" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">::sysinit:/etc/init.d/rcS</text>
        <text x="272" y="113" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">::respawn:/sbin/getty...</text>
        <text x="272" y="132" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">::shutdown:/bin/umount -a</text>
        <rect x="272" y="148" width="187" height="60" rx="7" fill="var(--teal-soft)"/>
        <text x="365" y="168" text-anchor="middle" font-size="10" font-weight="700" fill="var(--teal)">rcS runs /etc/init.d/S*</text>
        <text x="365" y="184" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">Strictly alphabetical S01 -&gt; S99</text>
        <text x="365" y="199" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">Recommended in Manual Ch. 6.3</text>

        <rect x="506" y="24" width="398" height="200" rx="10" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="1.5"/>
        <text x="705" y="48" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text)">3. ALPHABETICAL SERVICE SEQUENCE (Manual Ch. 18.5)</text>

        <rect x="520" y="64" width="175" height="36" rx="6" fill="var(--bg-subtle)"/>
        <text x="607" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">S01syslogd -&gt; S20urandom</text>

        <rect x="712" y="64" width="176" height="36" rx="6" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="800" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent-strong)">S40network (eth0 .150)</text>

        <rect x="520" y="114" width="175" height="36" rx="6" fill="var(--ok-bg)" stroke="var(--ok)"/>
        <text x="607" y="136" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ok)">S50sshd (Port 22 PID 165)</text>

        <rect x="712" y="114" width="176" height="36" rx="6" fill="var(--book-bg)" stroke="var(--book)"/>
        <text x="800" y="136" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--book)">S99stepper (modprobe/app)</text>

        <rect x="520" y="164" width="368" height="44" rx="6" fill="var(--err-bg)" stroke="var(--err-border)"/>
        <text x="704" y="182" text-anchor="middle" font-size="10" font-weight="700" fill="var(--err)">Ordering Rule: Network daemons MUST number &gt;= S40</text>
        <text x="704" y="198" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Prefix S30app executes BEFORE eth0 receives 192.168.0.150</text>

        <line x1="224" y1="124" x2="256" y2="124" stroke="var(--accent)" stroke-width="2" marker-end="url(#init-arr)"/>
        <line x1="473" y1="124" x2="504" y2="124" stroke="var(--accent)" stroke-width="2" marker-end="url(#init-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 14.1 — Kernel devtmpfs creation, BusyBox PID 1 /etc/inittab execution, and S01–S99 daemon ordering (Buildroot Manual Ch. 6.2, 6.3, 18.5).</div>
    </div>`;
  },

  mmapDmaAddressMap() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BCM2836 Virtual, Physical, and DMA Bus Address Spaces">
        <defs>
          <marker id="dma-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>

        <rect x="16" y="24" width="275" height="186" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="153" y="47" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--accent-strong)">1. CPU VIRTUAL ADDRESSES</text>
        <text x="30" y="73" font-size="10.5" fill="var(--text)">• User mmap(): <tspan font-family="var(--font-mono)" font-weight="700">0x40001000</tspan></text>
        <text x="30" y="92" font-size="10.2" fill="var(--text-muted)">  Zero-copy access via remap_pfn_range()</text>
        <text x="30" y="115" font-size="10.5" fill="var(--text)">• Kernel kmalloc(): <tspan font-family="var(--font-mono)" font-weight="700">0xC4800000</tspan></text>
        <text x="30" y="134" font-size="10.2" fill="var(--text-muted)">  Physically contiguous (GFP_KERNEL/ATOMIC)</text>
        <text x="30" y="157" font-size="10.5" fill="var(--text)">• Kernel vmalloc/ioremap: <tspan font-family="var(--font-mono)" font-weight="700">0xF0800000</tspan></text>
        <text x="30" y="176" font-size="10.2" fill="var(--text-muted)">  Virtual pages mapped via ARM MMU</text>

        <rect x="330" y="24" width="265" height="186" rx="10" fill="var(--bg-elev)" stroke="var(--teal)" stroke-width="1.5"/>
        <text x="462" y="47" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--teal)">2. ARM PHYSICAL (BCM2836)</text>
        <text x="344" y="75" font-size="10.5" fill="var(--text)">• LPDDR2: <tspan font-family="var(--font-mono)" font-weight="700">0x00000000-0x3EFFFFFF</tspan></text>
        <text x="344" y="95" font-size="10.2" fill="var(--text-muted)">  (1 GB SDRAM on RPi 2 Model B)</text>
        <text x="344" y="120" font-size="10.5" fill="var(--text)">• Periph Base: <tspan font-family="var(--font-mono)" font-weight="700">0x3F000000</tspan></text>
        <text x="344" y="140" font-size="10.5" font-weight="700" fill="var(--teal)">• GPIO MMIO: <tspan font-family="var(--font-mono)" font-weight="700">0x3F200000</tspan></text>
        <text x="344" y="160" font-size="10" fill="var(--text-muted)">  (0x20200000 on Pi 1 BCM2835)</text>
        <text x="344" y="182" font-size="9.8" fill="var(--text-faint)">MMU translates Virt &lt;-&gt; ARM Phys</text>

        <rect x="634" y="24" width="270" height="186" rx="10" fill="var(--warn-bg)" stroke="var(--warn)" stroke-width="1.5"/>
        <text x="769" y="47" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--warn)">3. VIDEOCORE / DMA BUS</text>
        <text x="648" y="75" font-size="10.5" fill="var(--text)">• SDRAM Uncached: <tspan font-family="var(--font-mono)" font-weight="700">0xC0000000+</tspan></text>
        <text x="648" y="95" font-size="10.2" fill="var(--text-muted)">  (Bypasses L1/L2 CPU cache for DMA)</text>
        <text x="648" y="120" font-size="10.5" fill="var(--text)">• Peripherals Bus: <tspan font-family="var(--font-mono)" font-weight="700">0x7E000000</tspan></text>
        <text x="648" y="140" font-size="10.5" font-weight="700" fill="var(--warn)">• GPIO Bus Addr: <tspan font-family="var(--font-mono)" font-weight="700">0x7E200000</tspan></text>
        <text x="648" y="162" font-size="10" fill="var(--text-muted)">  Used by DMA engine &amp; .dtb ranges</text>
        <text x="648" y="182" font-size="9.8" fill="var(--err)">Prohibited: pass ARM virt addr to DMA</text>

        <line x1="291" y1="115" x2="328" y2="115" stroke="var(--accent)" stroke-width="2" marker-end="url(#dma-arr)"/>
        <line x1="595" y1="115" x2="632" y2="115" stroke="var(--accent)" stroke-width="2" marker-end="url(#dma-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 15.1 — Linux Device Drivers Ch. 13 three-address-space model applied to Raspberry Pi 2 BCM2836: CPU Virtual ↔ ARM Physical ↔ VideoCore/DMA Bus Addresses.</div>
    </div>`;
  },

  skBuffPacketFlow() {
    return `
    <div class="diagram-box">
      <svg viewBox="0 0 920 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Linux sk_buff Header Encapsulation and USB-Ethernet Path">
        <defs>
          <marker id="skb-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--teal)"/>
          </marker>
        </defs>

        <text x="20" y="25" font-size="12.5" font-weight="800" fill="var(--text)">Zero-Copy sk_buff Packet Encapsulation: scp test_stepper_v5 root@192.168.0.150:/root/</text>

        <!-- sk_buff layout -->
        <rect x="20" y="42" width="110" height="58" rx="6" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="75" y="66" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-faint)">Headroom</text>
        <text x="75" y="84" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">skb-&gt;head</text>

        <rect x="134" y="42" width="120" height="58" rx="6" fill="var(--warn-bg)" stroke="var(--warn)"/>
        <text x="194" y="66" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--warn)">Eth Header (14B)</text>
        <text x="194" y="84" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">skb_push() MAC</text>

        <rect x="258" y="42" width="135" height="58" rx="6" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="325" y="66" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--accent-strong)">IPv4 Header (20B)</text>
        <text x="325" y="84" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">.200 -&gt; .150</text>

        <rect x="397" y="42" width="135" height="58" rx="6" fill="var(--book-bg)" stroke="var(--book)"/>
        <text x="464" y="66" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--book)">TCP Header (20B)</text>
        <text x="464" y="84" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Dst Port 22 (SSH)</text>

        <rect x="536" y="42" width="270" height="58" rx="6" fill="var(--ok-bg)" stroke="var(--ok)"/>
        <text x="671" y="66" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ok)">Encrypted SCP Binary Chunk (Payload)</text>
        <text x="671" y="84" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Zero memcpy across protocol layers</text>

        <rect x="810" y="42" width="90" height="58" rx="6" fill="var(--bg-subtle)" stroke="var(--border)"/>
        <text x="855" y="66" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-faint)">Tailroom</text>
        <text x="855" y="84" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">skb-&gt;end</text>

        <!-- Physical Transport Path on RPi 2 -->
        <rect x="20" y="122" width="275" height="72" rx="8" fill="var(--bg-elev)" stroke="var(--border)"/>
        <text x="157" y="145" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)">Ubuntu ens33 -&gt; VMnet0</text>
        <text x="157" y="164" text-anchor="middle" font-size="10" fill="var(--text-muted)">Realtek PCIe GbE transmits frame</text>
        <text x="157" y="180" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">over Cat5e Ethernet cable</text>

        <rect x="330" y="122" width="285" height="72" rx="8" fill="var(--teal-soft)" stroke="var(--teal)"/>
        <text x="472" y="145" text-anchor="middle" font-size="11" font-weight="800" fill="var(--teal)">RPi 2 Hardware: SMSC LAN9514</text>
        <text x="472" y="164" text-anchor="middle" font-size="10" fill="var(--text)">Ethernet PHY + USB 2.0 Hub IC</text>
        <text x="472" y="180" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Kernel driver: smsc95xx over USB URB</text>

        <rect x="650" y="122" width="250" height="72" rx="8" fill="var(--ok-bg)" stroke="var(--ok)"/>
        <text x="775" y="145" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ok)">netif_rx() -&gt; /usr/sbin/sshd</text>
        <text x="775" y="164" text-anchor="middle" font-size="10" fill="var(--text)">skb_pull() strips Eth/IP/TCP</text>
        <text x="775" y="180" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Writes ELF bytes to /dev/root</text>

        <line x1="295" y1="158" x2="328" y2="158" stroke="var(--teal)" stroke-width="2" marker-end="url(#skb-arr)"/>
        <line x1="615" y1="158" x2="648" y2="158" stroke="var(--teal)" stroke-width="2" marker-end="url(#skb-arr)"/>
      </svg>
      <div class="diagram-caption">Figure 16.1 — LDD Ch. 14 sk_buff zero-copy pointer arithmetic and the Raspberry Pi 2's actual USB-to-Ethernet hardware bridge (SMSC LAN9514 / smsc95xx).</div>
    </div>`;
  }
};
