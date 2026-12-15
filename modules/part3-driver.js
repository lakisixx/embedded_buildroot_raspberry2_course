window.COURSE_MODULES = window.COURSE_MODULES || [];

window.COURSE_MODULES.push(
  {
    id: "m06",
    group: "Phase I • Kernel Driver Engineering",
    num: "06",
    title: "Kernel Driver Theory & Out-of-Tree Kbuild",
    subtitle: "Mechanism vs. policy, character devices, 32-bit ioctl encoding, copy_from_user, Linux 2.4 to 6.x API migration, and Kbuild Makefiles.",
    pills: ["LDD 2nd Ed.", "Linux 6.x Bridge", "cdev & ioctl", "Kbuild Makefile", "arm-linux-gcc"],
    render() {
      const D = window.COURSE_DIAGRAMS;
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 06 • Operating System Kernel Architecture</div>
        <h1>Linux Character Drivers &amp; Out-of-Tree Kbuild Compilation</h1>
        <p class="module-lead">Bridging classical device-driver principles (<i>Linux Device Drivers, 2nd Edition</i>) to modern Linux 6.x kernels built in Buildroot 2026.08, alongside a complete structural breakdown of out-of-tree Kbuild cross-compilation.</p>
      </div>

      <div class="section-card">
        <h2>6.1 User Space vs. Kernel Space &amp; System Call Interface (LDD Ch. 1–3)</h2>
        <p>As <i>LDD 2nd Ed.</i> establishes (Ch. 1, pp. 2–4; Ch. 2, pp. 19–20), kernel drivers should implement <b>mechanism</b> (deterministic coil actuation and safe hardware arbitration) while user-space processes implement <b>policy</b> (direction, step counts, schedules, and UI). Because unprivileged user threads execute in ARMv7 EL0 (<code>0x00000000–0xBFFFFFFF</code>), they cannot directly map or write BCM2836 MMIO registers without kernel mediation.</p>
        ${D.driverKernelBridge()}

        <h3>Character Device (<code>/dev/stepper</code>) &amp; <code>ioctl()</code> Design Rationale</h3>
        <ul>
          <li><b>Character Stream vs. <code>sysfs</code>:</b> Exposing a character device node allows user-space C programs to obtain a single file descriptor via <code>open()</code> and dispatch structured hardware operations atomically.</li>
          <li><b><code>write()</code> vs. <code>unlocked_ioctl()</code>:</b> Early prototypes parsed ASCII tokens (<code>'f'</code>/<code>'b'</code>) in <code>dev_write()</code>. Separating configuration (<code>INIT</code>), actuation (<code>START</code>), and emergency cancellation (<code>STOP</code>) aligns naturally with <code>ioctl()</code> (LDD Ch. 5, pp. 129–141).</li>
          <li><b>32-Bit <code>ioctl</code> Bitfield Encoding:</b> <code>_IOW('s', 1, int)</code> encodes four fields inside a 32-bit command word: direction (<code>dir = WRITE</code>), payload size (<code>4 bytes</code>), 8-bit driver magic number (<code>'s' = 0x73</code>), and ordinal number (<code>nr = 1</code>), preventing command collisions across subsystems.</li>
          <li><b>Mandatory Boundary Validation (LDD Ch. 3, pp. 78–84):</b> Raw user-space pointers passed through <code>(int __user *)arg</code> must never be dereferenced directly in kernel mode. Invoking <code>copy_from_user()</code> verifies virtual address mappings belong to user space, handles page faults safely, and returns <code>-EFAULT</code> upon invalid pointers.</li>
        </ul>

        <h3>Interactive Laboratory 6.1: 32-Bit Linux <code>ioctl</code> Bitfield Encoder &amp; Decoder</h3>
        <div class="sim-panel" id="sim-ioctl">
          <div class="sim-header"><div class="sim-title">Decode <code>_IO</code> / <code>_IOW</code> Command Numbers Bit-by-Bit (LDD Ch. 5, pp. 130–132)</div></div>
          <div class="cmd-grid" style="margin-top:0;">
            <div class="cmd-token">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">Direction Macro</label>
              <select id="ioc-dir" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="1" selected>_IOW (Write int to driver)</option>
                <option value="0">_IO (No payload, e.g. STOP)</option>
                <option value="2">_IOR (Read int from driver)</option>
                <option value="3">_IOWR (Bidirectional)</option>
              </select>
            </div>
            <div class="cmd-token">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">Magic Number (8-bit Type)</label>
              <select id="ioc-magic" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="s" selected>'s' (0x73 &mdash; Stepper Driver ABI)</option>
                <option value="k">'k' (0x6B &mdash; Early Mismatched Magic)</option>
              </select>
            </div>
            <div class="cmd-token">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">Command Ordinal (nr)</label>
              <select id="ioc-nr" style="width:100%;padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);">
                <option value="1" selected>1 (IOCTL_STEPPER_INIT)</option>
                <option value="2">2 (IOCTL_STEPPER_START)</option>
                <option value="3">3 (IOCTL_STEPPER_STOP)</option>
              </select>
            </div>
          </div>
          <div id="ioc-out"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>6.2 Textbook API Bridge: LDD 2nd Edition (Linux 2.4) &rarr; Linux 6.x</h2>
        <div class="callout callout-book">
          <div class="callout-title">API Compatibility Note &bull; Linux 2.4 vs. Buildroot 2026.08 Linux 6.x</div>
          <p><i>Linux Device Drivers (2nd Edition, 2001)</i> teaches enduring architectural principles (VFS registration, <code>ioctl</code>, <code>ioremap</code>, concurrency), while targeting the Linux 2.4 kernel. Translating those patterns to Linux 6.x requires accounting for modern kernel API changes:</p>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kernel Subsystem</th><th>LDD 2nd Ed. (Linux 2.4)</th><th>Buildroot Linux 6.x Equivalent</th><th>Impact on Stepper Driver</th></tr></thead>
            <tbody>
              <tr><td><b>Char Registration</b></td><td><code>register_chrdev(0, name, &amp;fops)</code></td><td><code>alloc_chrdev_region()</code> + <code>cdev</code> or <code>misc_register()</code></td><td>Supports dynamic 32-bit <code>dev_t</code> allocation; <code>miscdevice</code> avoids boilerplate in <code>v5.0</code>.</td></tr>
              <tr><td><b>Device Class Creation</b></td><td>Manual <code>mknod</code> or <code>devfs_register()</code></td><td><code>class_create(CLASS_NAME)</code> + <code>device_create()</code></td><td><b>Linux 6.4+ breaking change:</b> <code>class_create()</code> dropped the <code>THIS_MODULE</code> argument.</td></tr>
              <tr><td><b><code>ioctl</code> Prototype</b></td><td><code>int (*ioctl)(inode*, file*, cmd, arg)</code> under BKL</td><td><code>long (*unlocked_ioctl)(file*, cmd, arg)</code></td><td>Big Kernel Lock removed; driver must manage SMP synchronization via mutex/spinlock.</td></tr>
              <tr><td><b>Module Reference Counting</b></td><td><code>MOD_INC_USE_COUNT</code> / <code>MOD_DEC_USE_COUNT</code></td><td><code>.owner = THIS_MODULE</code> in <code>file_operations</code></td><td>Prevents <code>rmmod</code> unloading while <code>/dev/stepper</code> holds open descriptors.</td></tr>
              <tr><td><b>GPIO Subsystem</b></td><td>Direct <code>ioremap()</code> + register writes</td><td>Legacy <code>&lt;linux/gpio.h&gt;</code> (<code>base=512</code>) &rarr; Device Tree <code>&lt;linux/gpio/consumer.h&gt;</code></td><td>Dynamic GPIO allocation placed <code>pinctrl-bcm2835</code> at global offset <code>512</code>.</td></tr>
              <tr><td><b>Timing &amp; Concurrency</b></td><td><code>udelay()</code> / semaphores</td><td><code>hrtimer</code> + <code>wait_event_interruptible()</code> + <code>spin_lock_irqsave()</code></td><td>Eliminates 100% CPU busy-waiting and enables real-time <code>STOP</code> preemption.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-card">
        <h2>6.3 Out-of-Tree Kbuild <code>Makefile</code> Mechanics</h2>
        <p>Compiling a standalone out-of-tree kernel module via Kbuild links against the pre-built kernel artifacts in <code>linux-custom</code> in seconds—producing a <code>.ko</code> whose <code>vermagic</code> string matches the target kernel image bit-for-bit without rebuilding Buildroot.</p>

        <div class="code-block">
          <div class="code-head"><span>Out-of-Tree Kbuild Makefile (stepper_driver/Makefile)</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>obj-m += stepper_driver.o

ARCH          ?= arm
CROSS_COMPILE ?= /home/lazar/buildroot/output/host/bin/arm-linux-
KDIR          ?= /home/lazar/buildroot/output/build/linux-custom

all:
	$(MAKE) ARCH=$(ARCH) CROSS_COMPILE=$(CROSS_COMPILE) -C $(KDIR) M=$(PWD) modules

clean:
	$(MAKE) ARCH=$(ARCH) CROSS_COMPILE=$(CROSS_COMPILE) -C $(KDIR) M=$(PWD) clean</code></pre>
        </div>

        <div class="cmd-grid">
          <div class="cmd-token"><code>obj-m += stepper_driver.o</code><p>Instructs Kbuild to build <code>stepper_driver.c</code> as an external loadable module (<code>.ko</code>) rather than built-in object (<code>obj-y</code>).</p></div>
          <div class="cmd-token"><code>ARCH ?= arm</code><p>Selects 32-bit ARM architecture headers (<code>arch/arm/include</code>) instead of x86_64 host headers, resolving missing <code>asm/rwonce.h</code> errors.</p></div>
          <div class="cmd-token"><code>CROSS_COMPILE ?= .../arm-linux-</code><p>Toolchain command prefix prepended to <code>gcc</code>, <code>ld</code>, and <code>nm</code>. Bootlin toolchains use <code>arm-linux-</code> rather than <code>arm-buildroot-linux-gnueabihf-</code>.</p></div>
          <div class="cmd-token"><code>-C $(KDIR) M=$(PWD)</code><p>Transfers control to the configured kernel tree (<code>linux-custom</code>) to read <code>.config</code> and <code>Module.symvers</code>, then builds sources in <code>$(PWD)</code>.</p></div>
        </div>

        <div class="callout callout-book">
          <div class="callout-title">Production Packaging Note &bull; Buildroot Manual Ch. 18.21 (pp. 102–104)</div>
          <p>For repeatable production images, Buildroot integrates out-of-tree modules automatically through <code>$(eval $(kernel-module))</code> inside a <code>BR2_EXTERNAL</code> tree (Module 10), reinstalling updated <code>.ko</code> files into <code>/lib/modules/$(uname -r)/updates/</code> whenever kernel configurations change.</p>
        </div>
      </div>`;
    }
  },

  {
    id: "m07",
    group: "Phase I • Kernel Driver Engineering",
    num: "07",
    title: "stepper_driver.c: Evolution, Base-512 Discovery & Critique",
    subtitle: "Build and runtime fault progression, dynamic pinctrl-bcm2835 offset discovery, code critique, and the hardened v5.0 reference driver + .h ABI.",
    pills: ["512 GPIO Base", "class_create 6.4+", "EPROBE_DEFER (-517)", "Code Review", "v5.0 hrtimer + .h"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 07 • Kernel Module Diagnostics &amp; Code Review</div>
        <h1><code>stepper_driver.c</code>: Fault Analysis, Code Review &amp; <code>v5.0</code> Refactor</h1>
        <p class="module-lead">Tracing every compile-time, load-time, and logic defect across driver iterations <code>v1.0</code>&rarr;<code>v4.1</code>, followed by a formal senior-level kernel code review and the hardened <code>v5.0</code> rewrite with shared <code>stepper_ioctl.h</code>, <code>hrtimer</code>, and <code>spinlock_t</code>.</p>
      </div>

      <div class="section-card">
        <h2>7.1 Systematic Fault Resolution Log (<code>v1.0</code> &rarr; <code>v4.1</code>)</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Case ID</th><th>Observed Symptom / Compiler Output</th><th>Root Cause</th><th>Verified Resolution</th></tr></thead>
            <tbody>
              <tr><td><b>CS-08</b></td><td><code>/home/buildroot/...: No such file</code> &amp; missing <code>asm/rwonce.h</code></td><td>Incomplete <code>KDIR</code> username segment; omitted <code>ARCH=arm</code> and <code>CROSS_COMPILE</code>.</td><td>Set <code>KDIR=/home/lazar/buildroot/output/build/linux-custom</code> + ARM variables.</td></tr>
              <tr><td><b>CS-09</b></td><td><code>Makefile:11 / 8: *** missing separator. Stop.</code></td><td>Indentation before recipe commands used ASCII spaces rather than a literal Tab.</td><td>Indented <code>$(MAKE)</code> lines with an explicit ASCII Tab (<code>\\t</code>).</td></tr>
              <tr><td><b>CS-10</b></td><td><code>arm-buildroot-linux-gnueabihf-gcc: not found</code></td><td>Bootlin external toolchain binaries use prefix <code>arm-linux-</code> (GCC 15.3.0).</td><td>Enumerated <code>output/host/bin/arm-*</code> and updated <code>CROSS_COMPILE</code>.</td></tr>
              <tr><td><b>CS-11</b></td><td><code>too many arguments to function 'class_create'</code></td><td>Linux 6.4+ removed the <code>THIS_MODULE</code> owner parameter from <code>class_create()</code>.</td><td>Updated invocation to single-argument <code>class_create(CLASS_NAME)</code>.</td></tr>
              <tr><td><b>CS-12</b></td><td><code>insmod: Unknown error 517</code> &amp; kernel taint notice</td><td>Out-of-tree taint warning is benign; abort code <code>-517</code> (<code>-EPROBE_DEFER</code>) followed failed <code>gpio_request(17)</code>.</td><td>Added explicit <code>pr_err()</code> instrumentation per initialization step.</td></tr>
              <tr><td><b>CS-13</b></td><td><code>/sys/kernel/debug/gpio: No such file or directory</code></td><td>Minimal kernel defconfig omitted debugfs (<code>CONFIG_DEBUG_FS</code>).</td><td>Inspected sysfs <code>/sys/class/gpio/gpiochip*/{label,base}</code> revealing <b><code>pinctrl-bcm2835, base = 512</code></b>.</td></tr>
              <tr><td><b>CS-14</b></td><td><code>Failed to get descriptor for GPIO 17</code></td><td>Driver draft <code>v3.0</code> passed raw BCM pin <code>17</code> to <code>gpio_to_desc()</code> without base offset <code>512</code>.</td><td>Applied <code>{512+17, 512+18, 512+27, 512+22} = {529, 530, 539, 534}</code>; motor rotated.</td></tr>
              <tr><td><b>CS-15</b></td><td>Motor rotates exclusively clockwise regardless of <code>mode = 1</code></td><td><code>IOCTL_STEPPER_INIT</code> stored <code>current_mode</code>, while <code>rotate_motor()</code> ignored it and stepped forward only.</td><td>Implemented reversed phase indexing <code>seq_idx = (current_mode == 1) ? (3 - s) : s</code> in <code>v4.1</code>.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="callout callout-deep">
          <div class="callout-title">Kernel Architectural Context: Why Linux 6.x Uses Dynamic Base 512</div>
          <p>Legacy Raspberry Pi kernels (Linux 4.x/5.x) mapped Broadcom's GPIO controller statically at global integer index <code>0</code> (BCM 17 &equiv; Linux GPIO 17). Modern Linux 6.x kernels deprecated static <code>ARCH_NR_GPIOS</code> base=0 allocations to avoid multi-controller collisions and assign chip bases dynamically from the top down—placing <code>pinctrl-bcm2835</code> at <b><code>base = 512</code></b> (BCM <code>{17,18,27,22}</code> &rarr; <code>{529,530,539,534}</code>).</p>
        </div>
      </div>

      <div class="section-card">
        <h2>7.2 Interactive Revision Explorer (<code>v1.0</code> &rarr; <code>v4.1</code> &amp; Production <code>v5.0</code> + <code>.h</code>)</h2>
        <p>Select each revision below to trace how the driver matured from an early ASCII prototype to the verified <code>v4.1</code> baseline and finally the hardened <code>v5.0</code> rewrite (featuring shared <code>stepper_ioctl.h</code>, <code>miscdevice</code>, <code>hrtimer</code>, and <code>spinlock_t</code>):</p>
        <div class="sim-panel" id="sim-driver-evo">
          <div class="sim-header">
            <div class="sim-title">Compare Revisions of <code>stepper_driver.c</code> &amp; Shared <code>stepper_ioctl.h</code></div>
          </div>
          <div class="tab-bar" id="drv-tabs"></div>
          <div id="drv-view"></div>
        </div>
      </div>

      <div class="section-card">
        <h2>7.3 Formal Kernel Code Review: Evaluating <code>v4.1</code> &amp; Justifying <code>v5.0</code></h2>
        <div class="callout callout-ok">
          <div class="callout-title">Strengths of the Working <code>v4.1</code> Prototype</div>
          <ul>
            <li><b>Dynamic Major Allocation:</b> Uses <code>alloc_chrdev_region()</code> and <code>cdev</code> instead of collision-prone hardcoded majors.</li>
            <li><b>Safe Kernel/User Copying:</b> Validates user pointers through <code>copy_from_user()</code> and returns <code>-EFAULT</code> cleanly.</li>
            <li><b>Ordered Error Rollback (LDD Ch. 2, p. 30):</b> Reverses partial acquisitions cleanly using <code>goto</code> unwind labels and loop rollback (<code>gpio_free</code>).</li>
            <li><b>Thermal Coil Safety:</b> De-energizes all 4 coils via <code>stop_motor()</code> after rotation and inside <code>stepper_exit()</code>.</li>
          </ul>
        </div>

        <h3>Seven Architectural Defects Resolved in <code>v5.0</code></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Severity</th><th>Defect in <code>v4.1</code> Baseline</th><th>Engineering Risk / Failure Mode</th><th>Implemented <code>v5.0</code> Resolution</th></tr></thead>
            <tbody>
              <tr>
                <td><b>1</b></td>
                <td><b style="color:var(--err)">BUG</b></td>
                <td><code>ret = PTR_ERR(stepper_class);</code> after failed <code>device_create()</code></td>
                <td><code>stepper_class</code> is valid, so extracting its error pointer returns garbage instead of the real negative errno from <code>device_create()</code>.</td>
                <td>Replaced boilerplate <code>cdev</code>/<code>class_create</code>/<code>device_create</code> with <code>misc_register(&amp;st-&gt;miscdev)</code> (single clean error path).</td>
              </tr>
              <tr>
                <td><b>2</b></td>
                <td><b style="color:var(--err)">RACE / OOPS</b></td>
                <td>Omitted <code>.owner = THIS_MODULE</code> in <code>file_operations</code></td>
                <td>Kernel cannot increment module reference count while <code>/dev/stepper</code> is held open, allowing <code>rmmod</code> mid-<code>ioctl()</code> (kernel Oops).</td>
                <td>Set <code>.owner = THIS_MODULE</code> and deregister <code>miscdevice</code> before halting timers in <code>__exit</code>.</td>
              </tr>
              <tr>
                <td><b>3</b></td>
                <td><b style="color:var(--err)">CPU / LATENCY</b></td>
                <td>Synchronous <code>udelay(2000)</code> inside <code>dev_ioctl()</code></td>
                <td>Spins 100% of a CPU core for <code>512 &times; 4 &times; 2 ms = 4.096 s</code>, preventing <code>IOCTL_STEPPER_STOP</code> preemption.</td>
                <td>Replaced busy-wait with <code>hrtimer</code> + <code>wait_event_interruptible()</code> (&lt;1% CPU) plus <code>START_ASYNC</code> and instant <code>STOP</code>.</td>
              </tr>
              <tr>
                <td><b>4</b></td>
                <td><b style="color:var(--warn)">CONCURRENCY</b></td>
                <td>Unlocked global <code>current_mode</code> and GPIO writes</td>
                <td>Concurrent callers corrupt coil phase state or contend across SMP Cortex-A7 cores (LDD Ch. 3 &amp; Ch. 5).</td>
                <td>Encapsulated state inside heap-allocated <code>struct stepper_dev</code> protected by SMP-safe <code>spin_lock_irqsave()</code> (returning <code>-EBUSY</code> on overlap).</td>
              </tr>
              <tr>
                <td><b>5</b></td>
                <td><b style="color:var(--warn)">HARDCODING</b></td>
                <td>Hardcoded <code>{512 + 17, ...}</code> inside C source</td>
                <td>Kernel updates or extra GPIO chips shift global offsets; pins cannot adapt without recompiling <code>.ko</code>.</td>
                <td>Added <code>module_param(gpio_base)</code> &amp; <code>module_param_array(bcm_pins)</code> (and Documented Device Tree <code>devm_gpiod_get_array</code> in Module 11).</td>
              </tr>
              <tr>
                <td><b>6</b></td>
                <td><b style="color:var(--accent)">VALIDATION</b></td>
                <td>Unchecked <code>steps</code>/<code>mode</code>; returns <code>-EINVAL</code> on unknown cmd</td>
                <td>Negative or huge <code>steps</code> either skip silently or stall callers; POSIX expects <code>-ENOTTY</code> for unsupported <code>ioctl</code>s.</td>
                <td>Bounded <code>mode &isin; {0,1}</code>, <code>1 &le; steps &le; 32768</code>, <code>1200 &le; delay_us &le; 1000000</code>, and returns <code>-ENOTTY</code> in <code>default:</code>.</td>
              </tr>
              <tr>
                <td><b>7</b></td>
                <td><b style="color:var(--accent)">ABI / DRY</b></td>
                <td>Magic <code>'s'</code> and macros duplicated across <code>.c</code> files</td>
                <td>Divergent definitions (such as early <code>'k'</code> vs. <code>'s'</code> magic bytes) silently break binary user-kernel ABI.</td>
                <td>Extracted shared UAPI header <code>stepper_ioctl.h</code> with <code>#ifdef __KERNEL__</code> guards included by both kernel and user builds.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Interactive Laboratory 7.1: Kernel Static Code Audit Exercise</h3>
        <div class="sim-panel" id="sim-bughunt">
          <div class="sim-header">
            <div class="sim-title">Inspect Each Defective Line of the <code>v4.1</code> Prototype to Review Its Root Cause</div>
            <div id="bh-score" style="font-weight:800;color:var(--accent-strong);font-size:13px;"></div>
          </div>
          <div class="code-block" style="margin:0;">
            <div class="code-head"><span>Interactive Code Audit (6 Critical Lines from v4.1)</span></div>
            <div id="bh-lines" style="padding:8px 0;"></div>
          </div>
          <div id="bh-detail"></div>
        </div>

        <h3>Essential Kernel Mechanics Reference</h3>
        <div class="cmd-grid">
          <div class="cmd-token"><code>MODULE_LICENSE("GPL")</code><p>Declares GPLv2 licensing (LDD Ch. 2), keeping kernel taint free of proprietary restrictions and allowing access to <code>EXPORT_SYMBOL_GPL()</code> APIs.</p></div>
          <div class="cmd-token"><code>__init</code> &amp; <code>__exit</code><p>ELF linker section qualifiers: <code>__init</code> code is reclaimed from RAM after initialization completes; <code>__exit</code> is discarded for built-in drivers.</p></div>
          <div class="cmd-token"><code>misc_register()</code><p>Registers a char device on major <code>10</code> with automatic minor allocation and <code>/dev/stepper</code> node creation, eliminating manual <code>cdev</code>/<code>class_create</code> churn.</p></div>
          <div class="cmd-token"><code>insmod</code> / <code>rmmod</code> / <code>dmesg -w</code><p><code>insmod</code> invokes <code>finit_module()</code>; <code>rmmod</code> runs <code>stepper_exit()</code>; <code>dmesg -w</code> tails kernel ring-buffer messages live.</p></div>
        </div>
      </div>`;
    }
  },

  {
    id: "m08",
    group: "Phase I • Kernel Driver Engineering",
    num: "08",
    title: "Cross-Compiling User Programs & Rootfs Overlays",
    subtitle: "Design rationale behind target compiler omission, sysroot linking with arm-linux-gcc, shared UAPI integration, and BR2_ROOTFS_OVERLAY.",
    pills: ["Manual Ch. 11.2", "arm-linux-gcc", "BR2_ROOTFS_OVERLAY", "stepper_ioctl.h", "Incremental make"],
    render() {
      return `
      <div class="module-hero">
        <div class="module-kicker">Module 08 • User-Space Integration &amp; Image Overlays</div>
        <h1>Cross-Compiling User Applications &amp; <code>BR2_ROOTFS_OVERLAY</code></h1>
        <p class="module-lead">Understanding why embedded Buildroot targets omit native compilers and text editors, cross-compiling user-space C test binaries against the target sysroot, and embedding executables persistently via root filesystem overlays.</p>
      </div>

      <div class="section-card">
        <h2>8.1 Embedded Design Policy: Why Native <code>gcc</code> Is Excluded from Target</h2>
        <div class="callout callout-book">
          <div class="callout-title">Buildroot Manual Ch. 11.2 &amp; 11.3 (pp. 48–49) &mdash; Cross-Compilation Model</div>
          <p>Native target toolchain packages were intentionally deprecated in Buildroot 2012.11. Shipping native <code>gcc</code>, binutils, and development headers consumes tens of megabytes on flash storage and defeats deterministic cross-build reproducibility. All user executables are built on the x86_64 host against <code>output/staging/</code> sysroot headers and libraries.</p>
        </div>

        <div class="callout callout-error">
          <div class="callout-title">Case Studies CS-16 &amp; CS-17 • Toolchain Prefix Mismatch &amp; Working Directory Errors</div>
          <ul>
            <li><b><code>arm-buildroot-linux-gnueabihf-gcc: command not found</code>:</b> Systems using prebuilt Bootlin external toolchains invoke <code>output/host/bin/arm-linux-gcc</code> (discoverable via <code>find output/host/bin -name "*-gcc"</code>) rather than Buildroot's internal-toolchain triple.</li>
            <li><b><code>test_stepper.c: No such file or directory</code>:</b> Invoking the compiler inside <code>~/buildroot/</code> without specifying the application directory requires passing explicit relative paths or running from the project source folder (<code>~/Desktop/stepper_v5/</code>).</li>
          </ul>
        </div>
      </div>

      <div class="section-card">
        <h2>8.2 User-Space Control Application (Using Shared <code>stepper_ioctl.h</code>)</h2>
        <p>By including the shared UAPI header <code>stepper_ioctl.h</code>, user-space control binaries remain strictly synchronized with the kernel driver's <code>ioctl</code> ABI across synchronous (<code>IOCTL_STEPPER_START</code>) and asynchronous (<code>IOCTL_STEPPER_START_ASYNC</code> + <code>STOP</code>) commands:</p>

        <div class="code-block">
          <div class="code-head"><span>~/Desktop/stepper_v5/test_stepper_v5.c (Blocking CW + Async Emergency Stop Demo)</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;fcntl.h&gt;
#include &lt;unistd.h&gt;
#include "stepper_ioctl.h"

int main(void) {
    int fd = open(STEPPER_DEV_PATH, O_RDWR);
    int mode, steps, delay_us;
    if (fd &lt; 0) { perror("open " STEPPER_DEV_PATH); return 1; }

    /* 1. Blocking CW move (1 full shaft turn = 512 x 4 coil phases) */
    mode = STEPPER_DIR_CW;
    steps = 512;
    if (ioctl(fd, IOCTL_STEPPER_INIT, &amp;mode) &lt; 0) { perror("Init CW"); close(fd); return 1; }
    printf("Rotating Clockwise (%d cycles = 1 rev, blocking)...\\n", steps);
    if (ioctl(fd, IOCTL_STEPPER_START, &amp;steps) &lt; 0) { perror("Start CW"); close(fd); return 1; }

    sleep(1);

    /* 2. Asynchronous CCW rotation + immediate mid-spin STOP */
    mode = STEPPER_DIR_CCW;
    delay_us = 1800;
    steps = 1024;
    ioctl(fd, IOCTL_STEPPER_INIT, &amp;mode);
    ioctl(fd, IOCTL_STEPPER_SET_DELAY, &amp;delay_us);
    printf("Starting ASYNC CCW (1024 cycles) and halting after 1.5s...\\n");
    if (ioctl(fd, IOCTL_STEPPER_START_ASYNC, &amp;steps) &lt; 0) { perror("Async Start"); close(fd); return 1; }

    usleep(1500000);
    printf("Triggering IOCTL_STEPPER_STOP mid-spin...\\n");
    ioctl(fd, IOCTL_STEPPER_STOP);

    close(fd);
    return 0;
}</code></pre>
        </div>

        <div class="code-block">
          <div class="code-head"><span>Host Cross-Compilation &amp; Persistent Embedding via BR2_ROOTFS_OVERLAY</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>cd ~/Desktop/stepper_v5
~/buildroot/output/host/bin/arm-linux-gcc -O2 -Wall test_stepper_v5.c -o test_stepper_v5
cp test_stepper_v5 ~/buildroot/board/raspberrypi/rootfs_overlay/root/
chmod +x ~/buildroot/board/raspberrypi/rootfs_overlay/root/test_stepper_v5
cd ~/buildroot
make   # Incremental target-finalize + genimage repack (~1 min; preserves toolchain/kernel)</code></pre>
        </div>

        <div class="callout callout-error">
          <div class="callout-title">Case Study CS-18 • Executable Missing from Target After Image Rebuild</div>
          <p>When newly compiled test binaries cannot be located on the booted Raspberry Pi via <code>find / -name "test_*"</code>, inspect two Buildroot settings: confirm the binary was placed inside <code>board/raspberrypi/rootfs_overlay/root/</code> (not in <code>~/buildroot/</code> directly) with execute permissions (<code>chmod +x</code>), and verify <code>BR2_ROOTFS_OVERLAY</code> in <code>.config</code> points to that exact directory before running incremental <code>make</code> (never <code>make clean</code>).</p>
        </div>

        <h3>Binary Verification Utilities</h3>
        <div class="cmd-grid">
          <div class="cmd-token"><code>file test_stepper_v5</code><p>Confirms <code>ELF 32-bit LSB executable, ARM, EABI5 version 1 (SYSV), dynamically linked</code> prior to target deployment.</p></div>
          <div class="cmd-token"><code>arm-linux-readelf -d</code><p>Inspects dynamic interpreter <code>/lib/ld-linux-armhf.so.3</code> and required runtime shared libraries (<code>libc.so.6</code>) matched to Buildroot's sysroot.</p></div>
        </div>
      </div>`;
    }
  }
);
