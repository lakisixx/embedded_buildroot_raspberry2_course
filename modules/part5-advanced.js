window.COURSE_MODULES = window.COURSE_MODULES || [];

window.COURSE_MODULES.push(
  {
    id: "m10",
    group: "Phase III • Production Engineering",
    num: "10",
    title: "Production Buildroot: BR2_EXTERNAL & kernel-module",
    subtitle: "Decoupling custom BSP code from upstream Buildroot, package recipes with $(eval $(kernel-module)), savedefconfig, and dependency visualization.",
    pills: ["BR2_EXTERNAL", "Manual Ch. 9.2", "Ch. 18.21", "savedefconfig", "graph-depends"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 10 • Production Buildroot Architecture</div>
        <h1>Production Packaging: <code>BR2_EXTERNAL</code> &amp; Custom Recipes</h1>
        <p class="module-lead">While rapid prototyping relies on manually copying <code>stepper_driver.ko</code> and binaries into overlays inside the upstream Buildroot checkout, production embedded engineering cleanly isolates board configurations, kernel modules, and applications per <b>Buildroot Manual Ch. 9.2 &amp; Ch. 18.21</b>.</p>
      </div>

      <div class="section-card">
        <h2>10.1 Decoupling Custom Code from Upstream <code>~/buildroot/</code></h2>
        <p>Mixing board files directly inside upstream <code>~/buildroot/board/</code> creates merge conflicts during Buildroot upgrades (e.g., <code>2026.08</code> &rarr; <code>2026.11</code>) and compromises multi-engineer version control. Moreover, copying precompiled <code>.ko</code> binaries into a static overlay breaks whenever the Linux kernel version changes without rebuilding the module.</p>
        ${D.br2ExternalTree()}

        <h3>Interactive Laboratory 10.1: Explore a Complete <code>BR2_EXTERNAL</code> Project Tree</h3>
        <div class="sim-panel" id="sim-br2ext">
          <div class="sim-header"><div class="sim-title">Inspect <code>~/br2_stepper/</code> Buildroot Descriptor, Kconfig &amp; Package Recipes</div></div>
          <div class="tree-split">
            <div class="tree-list" id="ext-tree"></div>
            <div id="ext-view"></div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <h2>10.2 Minimal Defconfigs, Local Overrides &amp; Diagnostic Graphs</h2>
        <div class="callout callout-book">
          <div class="callout-title">Buildroot Manual Ch. 9.3–9.4 (p. 39) &amp; Ch. 8.14.6 (pp. 28–29)</div>
          <p>Avoid committing raw 5,000-line <code>.config</code> files to version control. Export minimal, diff-friendly configurations capturing only non-default overrides:</p>
        </div>
        <div class="code-block">
          <div class="code-head"><span>Reproducible Project Configuration Commands</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code># 1. Export minimal Buildroot defconfig (strips unchanged defaults)
make BR2_DEFCONFIG=../br2_stepper/configs/rpi2_stepper_defconfig savedefconfig

# 2. Export minimal Linux kernel defconfig (Manual Ch. 9.4)
make linux-update-defconfig

# 3. Override package source path during active driver development (Manual Ch. 8.14.6)
echo "STEPPER_DRIVER_OVERRIDE_SRCDIR = /home/lazar/Desktop/stepper_v5" &gt;&gt; local.mk
make stepper_driver-rebuild all</code></pre>
        </div>

        <h3>Buildroot Telemetry &amp; Graph Analysis (Manual Ch. 8.10–8.12, pp. 23–25)</h3>
        <ul>
          <li><code>make graph-depends</code> &rarr; Emits <code>output/graphs/graph-depends.pdf</code> visualizing transitive package dependencies (e.g., <code>openssh</code> pulling in <code>openssl</code> and <code>zlib</code>).</li>
          <li><code>make graph-build</code> &rarr; Plots per-package build duration histograms demonstrating why <code>linux-custom</code> and host tools dominate full rebuild time.</li>
          <li><code>make graph-size</code> &rarr; Reports per-package rootfs byte footprints (<code>package-size-stats.csv</code>) following a clean build.</li>
        </ul>
      </div>`;
    }
  },

  {
    id: "m11",
    group: "Phase III • Production Engineering",
    num: "11",
    title: "Modern Linux 6.x Drivers: Device Tree, gpiod & hrtimer",
    subtitle: "Eliminating hardcoded base 512 with Device Tree overlays, atomic hrtimer + spin_lock_irqsave stepping, and miscdevice architecture.",
    pills: ["Device Tree .dts", "devm_gpiod", "hrtimer", "spin_lock_irqsave", "v5.0 & v6"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 11 • Modern Linux Kernel Driver Architecture</div>
        <h1>Production Linux 6.x Design: Device Tree, <code>gpiod</code> &amp; <code>hrtimer</code></h1>
        <p class="module-lead">Addressing the two fundamental architectural limitations of integer-GPIO prototype drivers: hardcoded global chip offset <code>512</code> and CPU-saturating <code>udelay(2000)</code> busy-wait loops.</p>
      </div>

      <div class="section-card">
        <h2>11.1 Eliminating Base <code>512</code> via Device Tree Overlays &amp; <code>platform_driver</code></h2>
        <p>Legacy integer GPIO interfaces (<code>gpio_request(512 + 17, ...)</code>) depend on global Linux pin numbers that shift across kernel versions or probe ordering—even when parameterized via <code>module_param</code> in <code>v5.0</code>. Declaring hardware wiring in a <b>Device Tree Overlay (<code>.dts</code>)</b> lets the Open Firmware (OF) core resolve GPIO phandles (<code>&amp;gpio</code>) directly, independent of dynamic bases (<code>0</code>, <code>512</code>, or <code>768</code>):</p>

        <div class="code-block">
          <div class="code-head"><span>stepper.dts (Device Tree Overlay for Raspberry Pi 2 BCM2836)</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>/dts-v1/;
/plugin/;
/ {
    compatible = "brcm,bcm2836";
    fragment@0 {
        target-path = "/";
        __overlay__ {
            stepper_motor: stepper-28byj48 {
                compatible = "custom,28byj48-stepper";
                stepper-gpios = &lt;&amp;gpio 17 0&gt;, &lt;&amp;gpio 18 0&gt;,
                                &lt;&amp;gpio 27 0&gt;, &lt;&amp;gpio 22 0&gt;;
                status = "okay";
            };
        };
    };
};</code></pre>
        </div>
        <p>Inside <code>platform_driver</code>'s <code>probe()</code> routine, a single managed call&mdash;<code>devm_gpiod_get_array(&amp;pdev-&gt;dev, "stepper", GPIOD_OUT_LOW)</code>&mdash;acquires all four pins, verifies pinmux conflicts, sets outputs LOW safely, and releases descriptors automatically on module unload.</p>
      </div>

      <div class="section-card">
        <h2>11.2 Timing Architecture: <code>udelay(2000)</code> vs. <code>usleep_range()</code> vs. <code>hrtimer</code></h2>
        ${D.timingComparison()}

        <h3>Interactive Laboratory 11.1: CPU Load &amp; Emergency <code>STOP</code> Latency Simulator</h3>
        <div class="sim-panel" id="sim-timing">
          <div class="sim-header">
            <div class="sim-title">Compare Kernel Timing Responsiveness Under Mid-Run <code>IOCTL_STEPPER_STOP</code></div>
            <div class="sim-controls">
              <select id="tim-mode" style="padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);font-size:12.5px;">
                <option value="udelay">v4.1 Busy-Wait: udelay(2000)</option>
                <option value="usleep">Sync Sleep: usleep_range(2000, 2200)</option>
                <option value="hrtimer" selected>Async Production (v5.0/v6): hrtimer + spin_lock_irqsave</option>
              </select>
              <button class="btn btn-primary btn-sm" id="tim-start" type="button">Start 512 Steps</button>
              <button class="btn btn-sm" id="tim-stop" type="button" style="border-color:var(--err);color:var(--err);">Emergency STOP</button>
            </div>
          </div>
          <div id="tim-out"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>11.3 Atomic Context Rules: <code>hrtimer</code> Callback + <code>spin_lock_irqsave</code></h2>
        <div class="callout callout-book">
          <div class="callout-title">LDD 2nd Ed. Ch. 5 &amp; Ch. 9 &mdash; Cross-Context Locking Discipline</div>
          <p><code>hrtimer</code> callbacks run in atomic/interrupt context where context-switching or sleeping is illegal (invoking a sleeping <code>mutex_lock()</code> triggers a kernel <i>"scheduling while atomic"</i> panic). Protect shared phase state between user-space <code>unlocked_ioctl()</code> and timer callbacks using <code>spin_lock_irqsave()</code>, and always invoke <code>hrtimer_cancel()</code> <b>outside</b> the spinlock in halt paths so concurrent callbacks on other cores can complete without AB-BA deadlock.</p>
        </div>

        <div class="code-block">
          <div class="code-head"><span>Device Tree + gpiod Variant of hrtimer Callback (stepper_dt_v6.c Excerpt)</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>struct stepper_dev {
    struct gpio_descs *gpios;      /* Acquired via devm_gpiod_get_array() */
    struct hrtimer step_timer;
    spinlock_t lock;
    int steps_remaining;
    int dir;                       /* 0 = CW, 1 = CCW */
    int phase;
    struct miscdevice miscdev;     /* Replaces manual cdev + class_create */
};

static enum hrtimer_restart stepper_timer_cb(struct hrtimer *t) {
    struct stepper_dev *st = container_of(t, struct stepper_dev, step_timer);
    unsigned long flags;
    DECLARE_BITMAP(vals, 4) = {0};
    int seq_idx, i;

    spin_lock_irqsave(&amp;st-&gt;lock, flags);
    if (st-&gt;steps_remaining &lt;= 0) {
        gpiod_set_array_value(st-&gt;gpios-&gt;ndescs, st-&gt;gpios-&gt;desc, st-&gt;gpios-&gt;info, vals);
        spin_unlock_irqrestore(&amp;st-&gt;lock, flags);
        return HRTIMER_NORESTART;
    }
    seq_idx = st-&gt;dir ? (3 - (st-&gt;phase &amp; 3)) : (st-&gt;phase &amp; 3);
    for (i = 0; i &lt; 4; i++)
        if (full_step_seq[seq_idx][i]) __set_bit(i, vals);
    gpiod_set_array_value(st-&gt;gpios-&gt;ndescs, st-&gt;gpios-&gt;desc, st-&gt;gpios-&gt;info, vals);

    st-&gt;phase++;
    st-&gt;steps_remaining--;
    spin_unlock_irqrestore(&amp;st-&gt;lock, flags);

    hrtimer_forward_now(t, ms_to_ktime(2));
    return HRTIMER_RESTART;
}</code></pre>
        </div>
        <p><b><code>miscdevice</code> Simplification:</b> Setting <code>.minor = MISC_DYNAMIC_MINOR</code> and <code>.name = "stepper"</code> with <code>misc_register()</code> consolidates major/minor allocation, class registration, and <code>devtmpfs</code> node creation into a single structure—completely avoiding Linux 6.4+ <code>class_create()</code> churn and error-pointer bugs.</p>
      </div>`;
    }
  },

  {
    id: "m12",
    group: "Phase III • Production Engineering",
    num: "12",
    title: "Kernel Debugging: printk, Oops, strace & gdbserver",
    subtitle: "Decoding dmesg ring buffers, diagnosing debugfs absence, interpreting ARM Oops PC/LR registers, syscall tracing, and remote gdbserver.",
    pills: ["LDD Ch. 4", "printk Levels", "Oops Decoding", "strace", "arm-linux-gdb"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 12 • Kernel Forensics &amp; Systems Diagnostics</div>
        <h1>Kernel Debugging: <code>printk</code>, Oops Anatomy, <code>strace</code> &amp; <code>gdbserver</code></h1>
        <p class="module-lead">Applying <b><i>Linux Device Drivers</i> Ch. 4 ("Debugging Techniques")</b> and <b>Buildroot Manual Ch. 8.14.2</b> directly to kernel instrumentation, crash forensics, syscall inspection, and remote source-level debugging.</p>
      </div>

      <div class="section-card">
        <h2>12.1 <code>printk</code> Ring Buffer, Log Levels &amp; Sysfs Fallbacks (LDD Ch. 4, pp. 97–118)</h2>
        <p>Kernel code executes without C standard library <code>printf()</code>. Instead, <code>pr_info()</code> and <code>pr_err()</code> call <code>printk()</code> tagged with severity levels (<code>KERN_ERR "&lt;3&gt;"</code>, <code>KERN_INFO "&lt;6&gt;"</code>, <code>KERN_DEBUG "&lt;7&gt;"</code>), appending records into the kernel ring buffer inspected via <code>dmesg</code> or <code>/proc/kmsg</code>.</p>
        <ul>
          <li><b>Console Loglevel Thresholds:</b> Reading <code>/proc/sys/kernel/printk</code> reveals four integers: <i>current console_loglevel</i>, <i>default message loglevel</i>, <i>minimum console loglevel</i>, and <i>boot default</i>.</li>
          <li><b>Diagnosing Missing <code>/sys/kernel/debug/gpio</code>:</b> Minimal Buildroot kernel builds commonly leave <code>CONFIG_DEBUG_FS</code> disabled or unmounted. Sysfs and procfs fallbacks remain active: <code>/sys/class/gpio/gpiochip*/</code>, <code>/proc/devices</code> (reporting dynamic char majors), <code>/proc/modules</code>, and <code>/proc/iomem</code> (reporting BCM2836 <code>3f200000.gpio</code>).</li>
        </ul>

        <h3>Interactive Laboratory 12.1: Kernel <code>dmesg</code>, Oops &amp; <code>strace</code> Trace Inspector</h3>
        <div class="sim-panel" id="sim-oops">
          <div class="sim-header"><div class="sim-title">Analyze Reference Kernel Logs, ARM Oops Registers &amp; Syscall Traces</div></div>
          <div class="tab-bar" id="oops-tabs"></div>
          <div id="oops-view"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>12.2 Interpreting ARM Kernel Oops &amp; Remote <code>gdbserver</code> Debugging (Manual Ch. 8.14.2)</h2>
        <ol>
          <li><b>Resolving Fault Offsets:</b> When an ARM Oops reports <code>PC is at stepper_init+0x94/0x140</code>, disassemble the unstripped module on the Ubuntu host using <code>arm-linux-objdump -dS stepper_driver.ko</code> (or <code>arm-linux-addr2line -e stepper_driver.ko 0x94</code>) to locate the exact faulting C source statement.</li>
          <li><b>Tracing User/Kernel ABI (<code>strace</code>):</b> Enabling <code>strace</code> in <code>menuconfig</code> captures every <code>openat()</code>, encoded 32-bit <code>ioctl()</code> hex command, user pointer address, and negative <code>errno</code> without modifying kernel code.</li>
          <li><b>Remote <code>gdbserver</code> Debugging Over Ethernet:</b> Enable <code>BR2_PACKAGE_GDB_SERVER</code> on target, run <code>gdbserver :2345 /root/test_stepper_v5</code>, and attach from Ubuntu with <code>~/buildroot/output/host/bin/arm-linux-gdb</code> using <code>target remote 192.168.0.150:2345</code>.</li>
        </ol>
      </div>`;
    }
  },

  {
    id: "m13",
    group: "Phase III • Production Engineering",
    num: "13",
    title: "Next Steps: libgpiod, Interrupts, Servo PWM, I2C & SPI",
    subtitle: "User-space character GPIO via libgpiod, hardware IRQ top/bottom halves (LDD Ch. 9), 50 Hz servo PWM, and enabling I2C/SPI peripherals.",
    pills: ["libgpiod Tools", "LDD Ch. 9 IRQs", "Top/Bottom Half", "SG90 50Hz PWM", "I2C & SPI"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 13 • Peripheral Subsystem Expansion</div>
        <h1>Peripheral Subsystems: Hardware IRQs, <code>libgpiod</code>, PWM, I2C &amp; SPI</h1>
        <p class="module-lead">Connecting the pre-installed target packages selected during initial Buildroot configuration (<code>libgpiod</code>, <code>i2c-tools</code>, <code>spi-tools</code>) and hardware kit components (limit switches, SG90 servos) to idiomatic Linux 6.x interfaces.</p>
      </div>

      <div class="section-card">
        <h2>13.1 User-Space GPIO Control with <code>libgpiod</code></h2>
        <p>Kernel modules should be reserved for hard real-time microsecond waveforms (such as stepper commutation via <code>hrtimer</code>) or hardware interrupt handling. Low-frequency discrete digital I/O (indicators, relays, status switches) belongs cleanly in user space via Linux's character-device GPIO interface (<code>/dev/gpiochip0</code>) and <code>libgpiod</code>:</p>
        <div class="code-block">
          <div class="code-head"><span>Runtime GPIO Inspection &amp; Actuation via libgpiod Utilities</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>gpiodetect                  # Lists gpiochip0 [pinctrl-bcm2835] (54 lines)
gpioinfo gpiochip0          # Reports consumer claims (e.g., stepper_coil lines)
gpioset gpiochip0 23=1      # Drives BCM 23 HIGH using offset-free descriptor API</code></pre>
        </div>
      </div>

      <div class="section-card">
        <h2>13.2 Hardware Interrupts (LDD Ch. 9) &amp; 50 Hz Servo PWM</h2>
        <p>Implementing a mechanical home limit switch or hardware Emergency-Stop button with user-space busy-polling wastes CPU cycles and risks missing narrow edge transitions. Production Linux drivers attach interrupts through <code>devm_request_threaded_irq()</code> using the <b>Top-Half / Bottom-Half</b> architecture:</p>
        ${D.irqTopBottomHalf()}

        <h3>Interactive Laboratory 13.1: 50 Hz SG90 Servo PWM &amp; Limit-Switch IRQ Simulator</h3>
        <div class="sim-panel" id="sim-pwmirq">
          <div class="sim-header">
            <div class="sim-title">Experiment with 50 Hz Servo Pulse Widths &amp; Threaded Interrupt Execution</div>
            <div class="sim-controls">
              <label style="font-size:12.5px;font-weight:700;">Pulse Width (&micro;s):
                <input id="pwm-us" type="range" min="1000" max="2000" step="50" value="1500" style="vertical-align:middle;">
              </label>
              <button class="btn btn-sm" id="irq-fire" type="button" style="border-color:var(--warn);color:var(--warn);">Trigger Limit Switch IRQ</button>
            </div>
          </div>
          <div id="pwm-out"></div>
          <div id="irq-out"></div>
        </div>

        <h3>Activating I2C &amp; SPI Serial Buses in Firmware Configuration</h3>
        <ul>
          <li><b>I2C (<code>i2c-tools</code>):</b> Add <code>dtparam=i2c_arm=on</code> inside <code>boot/config.txt</code>, connect peripherals to SDA (Pin 3 / BCM 2) and SCL (Pin 5 / BCM 3), and probe bus devices with <code>i2cdetect -y 1</code>.</li>
          <li><b>SPI (<code>spi-tools</code>):</b> Add <code>dtparam=spi=on</code> inside <code>config.txt</code> to expose <code>/dev/spidev0.0</code> on Pins 19/21/23/24 and verify loopback frames with <code>spidev_test</code>.</li>
        </ul>
      </div>`;
    }
  }
);
