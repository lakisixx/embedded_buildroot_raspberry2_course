/* ==========================================================================
   Interactive University Lab Simulators & Reference Data
   ========================================================================== */

window.COURSE_DATA = {
  driverVersions: [
    {
      id: "v1",
      label: "v1.0 write() Baseline",
      note: "Initial char driver using /dev/stepper + write() parsing 'f'/'b' (steps=100 hardcoded). Used pre-6.4 class_create(THIS_MODULE, ...) and BCM {17,18,27,22} without 512 offset.",
      code: `// Excerpt — v1.0 write() prototype
static int gpios[4] = {17, 18, 27, 22}; // Missing +512 base offset
static ssize_t dev_write(struct file *filep, const char __user *buffer, size_t len, loff_t *offset) {
    char k_buf[32];
    int steps = 100, direction = 1;
    if (len > sizeof(k_buf) - 1) len = sizeof(k_buf) - 1;
    if (copy_from_user(k_buf, buffer, len)) return -EFAULT;
    k_buf[len] = '\\0';
    if (k_buf[0] == 'b' || k_buf[0] == 'B') direction = 0;
    rotate_steps(steps, direction);
    return len;
}`
    },
    {
      id: "v2",
      label: "v2.0 ioctl() Refactor",
      note: "Refactored to .unlocked_ioctl with STEPPER_MAGIC 's' (INIT/START/STOP). Failed compilation on Linux 6.4+ due to class_create(THIS_MODULE, CLASS_NAME), and omitted reverse phase indexing.",
      code: `// Excerpt — v2.0 ioctl() prototype
#define STEPPER_MAGIC 's'
#define IOCTL_STEPPER_INIT  _IOW(STEPPER_MAGIC, 1, int)
#define IOCTL_STEPPER_START _IOW(STEPPER_MAGIC, 2, int)
#define IOCTL_STEPPER_STOP  _IO(STEPPER_MAGIC, 3)

static int current_mode = 0;
static void rotate_motor(int steps) {
    int s, c;
    for (c = 0; c < steps; c++) {
        for (s = 0; s < 4; s++) { // Defect: ignores current_mode
            for (int i = 0; i < 4; i++)
                gpio_set_value(gpios[i], full_step_seq[s][i]);
            udelay(2000);
        }
    }
    stop_motor();
}
// Build error on Linux 6.4+:
stepper_class = class_create(THIS_MODULE, CLASS_NAME); // expected 1 argument`
    },
    {
      id: "v21",
      label: "v2.1 Instrumentation",
      note: "Updated to 1-argument class_create(CLASS_NAME) to compile stepper_driver.ko; added pr_err diagnostics revealing insmod failure -517 (-EPROBE_DEFER) traced to gpio_request(17).",
      code: `// Excerpt — v2.1 diagnostic instrumentation
stepper_class = class_create(CLASS_NAME); // Compiles cleanly on Linux 6.4+
for (i = 0; i < 4; i++) {
    ret = gpio_request(gpios[i], "stepper_pin");
    if (ret < 0) {
        pr_err("Stepper Driver: Failed to request GPIO %d (index %d), error %d\\n",
               gpios[i], i, ret); // Isolated failure to GPIO 17
        while (--i >= 0) gpio_free(gpios[i]);
        goto destroy_device;
    }
}`
    },
    {
      id: "v3",
      label: "v3.0 gpiod Prototype",
      note: "Following discovery of pinctrl-bcm2835 base=512 in /sys/class/gpio/, tested gpio_to_desc(gpios_raw[i]) without adding 512, yielding invalid descriptors.",
      code: `// Excerpt — v3.0 gpio_to_desc() attempt
static int gpios_raw[4] = {17, 18, 27, 22}; // Missing +512 chip base
static struct gpio_desc *stepper_gpios[4];
for (i = 0; i < 4; i++) {
    stepper_gpios[i] = gpio_to_desc(gpios_raw[i]);
    if (IS_ERR_OR_NULL(stepper_gpios[i])) {
        pr_err("Stepper Driver: Failed to get descriptor for GPIO %d\\n", gpios_raw[i]);
        ret = -EINVAL;
        goto destroy_device;
    }
    gpiod_direction_output(stepper_gpios[i], 0);
}`
    },
    {
      id: "v4",
      label: "v4.0 Base-512 Fix",
      note: "Applied base offset 512 ({529, 530, 539, 534}). insmod succeeded and hardware stepped, though rotate_motor() still ignored current_mode during CCW tests.",
      code: `// Excerpt — v4.0 global offset resolution
// Base offset = 512: BCM 17, 18, 27, 22 -> global GPIOs 529, 530, 539, 534
static int gpios[4] = {512 + 17, 512 + 18, 512 + 27, 512 + 22};
// Loaded cleanly; motor energized and rotated.
// Remaining defect: IOCTL_STEPPER_INIT updated current_mode,
// while rotate_motor() indexed full_step_seq[s][i] monotonically forward.`
    },
    {
      id: "v41",
      label: "v4.1 Bidirectional",
      note: "Added reverse indexing seq_idx = (current_mode == 1) ? (3 - s) : s for functional CW/CCW control. Retains 7 architectural issues addressed in v5.0.",
      code: `#include <linux/module.h>
#include <linux/kernel.h>
#include <linux/init.h>
#include <linux/fs.h>
#include <linux/uaccess.h>
#include <linux/cdev.h>
#include <linux/device.h>
#include <linux/gpio.h>
#include <linux/delay.h>
#include <linux/ioctl.h>

MODULE_LICENSE("GPL");
MODULE_AUTHOR("Embedded Developer");
MODULE_DESCRIPTION("28BYJ-48 Stepper Motor Driver (Bidirectional)");
MODULE_VERSION("4.1");

#define DEVICE_NAME "stepper"
#define CLASS_NAME  "stepper_class"

#define STEPPER_MAGIC 's'
#define IOCTL_STEPPER_INIT  _IOW(STEPPER_MAGIC, 1, int)
#define IOCTL_STEPPER_START _IOW(STEPPER_MAGIC, 2, int)
#define IOCTL_STEPPER_STOP  _IO(STEPPER_MAGIC, 3)

static dev_t dev_num;
static struct cdev stepper_cdev;
static struct class *stepper_class = NULL;

// Base offset is 512 -> global GPIOs 529, 530, 539, 534
static int gpios[4] = {512 + 17, 512 + 18, 512 + 27, 512 + 22};
static int current_mode = 0; // 0 = CW, 1 = CCW

static int full_step_seq[4][4] = {
    {1, 1, 0, 0},
    {0, 1, 1, 0},
    {0, 0, 1, 1},
    {1, 0, 0, 1}
};

static void stop_motor(void) {
    int i;
    for (i = 0; i < 4; i++)
        gpio_set_value(gpios[i], 0);
}

static void rotate_motor(int steps) {
    int s, c;
    for (c = 0; c < steps; c++) {
        for (s = 0; s < 4; s++) {
            int i;
            int seq_idx = (current_mode == 1) ? (3 - s) : s;
            for (i = 0; i < 4; i++)
                gpio_set_value(gpios[i], full_step_seq[seq_idx][i]);
            udelay(2000);
        }
    }
    stop_motor();
}

static int dev_open(struct inode *inodep, struct file *filep) { return 0; }
static int dev_release(struct inode *inodep, struct file *filep) { return 0; }

static long dev_ioctl(struct file *filep, unsigned int cmd, unsigned long arg) {
    int mode, steps;
    switch (cmd) {
    case IOCTL_STEPPER_INIT:
        if (copy_from_user(&mode, (int __user *)arg, sizeof(int))) return -EFAULT;
        current_mode = mode;
        pr_info("Stepper Driver: Mode set to %d\\n", current_mode);
        break;
    case IOCTL_STEPPER_START:
        if (copy_from_user(&steps, (int __user *)arg, sizeof(int))) return -EFAULT;
        rotate_motor(steps);
        break;
    case IOCTL_STEPPER_STOP:
        stop_motor();
        break;
    default:
        return -EINVAL;
    }
    return 0;
}

static struct file_operations fops = {
    .open = dev_open,
    .release = dev_release,
    .unlocked_ioctl = dev_ioctl,
};

static int __init stepper_init(void) {
    int i, ret;
    pr_info("Stepper Driver: Loading with base offset 512...\\n");
    ret = alloc_chrdev_region(&dev_num, 0, 1, DEVICE_NAME);
    if (ret < 0) return ret;
    cdev_init(&stepper_cdev, &fops);
    ret = cdev_add(&stepper_cdev, dev_num, 1);
    if (ret < 0) goto unregister_chrdev;
    stepper_class = class_create(CLASS_NAME);
    if (IS_ERR(stepper_class)) { ret = PTR_ERR(stepper_class); goto delete_cdev; }
    if (IS_ERR(device_create(stepper_class, NULL, dev_num, NULL, DEVICE_NAME))) {
        ret = PTR_ERR(stepper_class); // BUG: should check device ptr!
        goto destroy_class;
    }
    for (i = 0; i < 4; i++) {
        if (!gpio_is_valid(gpios[i])) { ret = -EINVAL; goto destroy_device; }
        ret = gpio_request(gpios[i], "stepper_pin");
        if (ret < 0) {
            while (--i >= 0) gpio_free(gpios[i]);
            goto destroy_device;
        }
        gpio_direction_output(gpios[i], 0);
    }
    pr_info("Stepper Driver: Loaded successfully!\\n");
    return 0;
destroy_device:
    device_destroy(stepper_class, dev_num);
destroy_class:
    class_destroy(stepper_class);
delete_cdev:
    cdev_del(&stepper_cdev);
unregister_chrdev:
    unregister_chrdev_region(dev_num, 1);
    return ret;
}

static void __exit stepper_exit(void) {
    int i;
    stop_motor();
    for (i = 0; i < 4; i++) gpio_free(gpios[i]);
    device_destroy(stepper_class, dev_num);
    class_destroy(stepper_class);
    cdev_del(&stepper_cdev);
    unregister_chrdev_region(dev_num, 1);
    pr_info("Stepper Driver: Unloaded successfully\\n");
}

module_init(stepper_init);
module_exit(stepper_exit);`
    },
    {
      id: "v5",
      label: "v5.0 Production (misc + hrtimer + .h)",
      note: "Verified production rewrite: shared UAPI stepper_ioctl.h, miscdevice registration, .owner=THIS_MODULE, spinlock_t concurrency control, hrtimer + wait_event_interruptible (<1% CPU), instant STOP preemption, module_param offsets, and Linux 6.13+ hrtimer portability.",
      code: `/* ==================== stepper_ioctl.h (Shared Kernel/User ABI) ==================== */
#ifndef STEPPER_IOCTL_H
#define STEPPER_IOCTL_H

#ifdef __KERNEL__
#include <linux/ioctl.h>
#else
#include <sys/ioctl.h>
#endif

#define STEPPER_DEV_PATH          "/dev/stepper"
#define STEPPER_MAGIC             's'
#define STEPPER_DIR_CW            0
#define STEPPER_DIR_CCW           1
#define STEPPER_DEFAULT_DELAY_US  2000
#define STEPPER_MIN_DELAY_US      1200
#define STEPPER_MAX_DELAY_US      1000000
#define STEPPER_MAX_STEPS         32768

#define IOCTL_STEPPER_INIT        _IOW(STEPPER_MAGIC, 1, int)
#define IOCTL_STEPPER_START       _IOW(STEPPER_MAGIC, 2, int)
#define IOCTL_STEPPER_STOP        _IO(STEPPER_MAGIC, 3)
#define IOCTL_STEPPER_START_ASYNC _IOW(STEPPER_MAGIC, 4, int)
#define IOCTL_STEPPER_WAIT        _IO(STEPPER_MAGIC, 5)
#define IOCTL_STEPPER_SET_DELAY   _IOW(STEPPER_MAGIC, 6, int)
#endif

/* ==================== stepper_driver.c (v5.0 Hardened Module) ==================== */
#include <linux/module.h>
#include <linux/kernel.h>
#include <linux/init.h>
#include <linux/fs.h>
#include <linux/uaccess.h>
#include <linux/miscdevice.h>
#include <linux/gpio.h>
#include <linux/hrtimer.h>
#include <linux/ktime.h>
#include <linux/spinlock.h>
#include <linux/wait.h>
#include <linux/slab.h>
#include <linux/version.h>
#include "stepper_ioctl.h"

MODULE_LICENSE("GPL");
MODULE_AUTHOR("Lazar");
MODULE_DESCRIPTION("28BYJ-48 Stepper Driver (hrtimer, spinlock, UAPI header, miscdev)");
MODULE_VERSION("5.0");

#define DEVICE_NAME "stepper"
#define NUM_COILS   4

static int gpio_base = 512;
module_param(gpio_base, int, 0444);
static int bcm_pins[NUM_COILS] = { 17, 18, 27, 22 };
static int num_pins = NUM_COILS;
module_param_array(bcm_pins, int, &num_pins, 0444);

struct stepper_dev {
    int gpios[NUM_COILS];
    int mode, step_delay_us, seq_pos, phases_remaining;
    bool running;
    spinlock_t lock;
    struct hrtimer timer;
    wait_queue_head_t done_wq;
    struct miscdevice miscdev;
};

static struct stepper_dev *g_stepper;
static const int full_step_seq[NUM_COILS][NUM_COILS] = {
    {1,1,0,0}, {0,1,1,0}, {0,0,1,1}, {1,0,0,1}
};

static void stepper_coils_off_locked(struct stepper_dev *st) {
    int i;
    for (i = 0; i < NUM_COILS; i++) gpio_set_value(st->gpios[i], 0);
}

static bool stepper_is_running(struct stepper_dev *st) {
    unsigned long flags;
    bool active;
    spin_lock_irqsave(&st->lock, flags);
    active = st->running;
    spin_unlock_irqrestore(&st->lock, flags);
    return active;
}

static enum hrtimer_restart stepper_timer_cb(struct hrtimer *t) {
    struct stepper_dev *st = container_of(t, struct stepper_dev, timer);
    unsigned long flags;
    int delay_us, i;

    spin_lock_irqsave(&st->lock, flags);
    if (!st->running || st->phases_remaining <= 0) {
        stepper_coils_off_locked(st);
        st->running = false;
        st->phases_remaining = 0;
        spin_unlock_irqrestore(&st->lock, flags);
        wake_up_interruptible(&st->done_wq);
        return HRTIMER_NORESTART;
    }
    for (i = 0; i < NUM_COILS; i++)
        gpio_set_value(st->gpios[i], full_step_seq[st->seq_pos][i]);
    st->seq_pos = (st->mode == STEPPER_DIR_CW) ? ((st->seq_pos + 1) & 3) : ((st->seq_pos + 3) & 3);
    st->phases_remaining--;
    delay_us = st->step_delay_us;
    spin_unlock_irqrestore(&st->lock, flags);

    hrtimer_forward_now(t, ns_to_ktime((u64)delay_us * 1000ULL));
    return HRTIMER_RESTART;
}

static void stepper_halt(struct stepper_dev *st) {
    unsigned long flags;
    spin_lock_irqsave(&st->lock, flags);
    st->running = false;
    st->phases_remaining = 0;
    stepper_coils_off_locked(st);
    spin_unlock_irqrestore(&st->lock, flags);
    hrtimer_cancel(&st->timer); /* Outside lock prevents AB-BA SMP deadlock */
    spin_lock_irqsave(&st->lock, flags);
    stepper_coils_off_locked(st);
    spin_unlock_irqrestore(&st->lock, flags);
    wake_up_interruptible(&st->done_wq);
}

static int stepper_start_move(struct stepper_dev *st, int steps, bool blocking) {
    unsigned long flags;
    int ret;
    if (steps <= 0 || steps > STEPPER_MAX_STEPS) return -EINVAL;
    spin_lock_irqsave(&st->lock, flags);
    if (st->running) { spin_unlock_irqrestore(&st->lock, flags); return -EBUSY; }
    st->phases_remaining = steps * NUM_COILS;
    st->running = true;
    hrtimer_start(&st->timer, ns_to_ktime(10000), HRTIMER_MODE_REL);
    spin_unlock_irqrestore(&st->lock, flags);
    if (!blocking) return 0;
    ret = wait_event_interruptible(st->done_wq, !stepper_is_running(st));
    if (ret) { stepper_halt(st); return -ERESTARTSYS; }
    return 0;
}

static int dev_open(struct inode *inodep, struct file *filep) {
    struct miscdevice *mdev = filep->private_data;
    filep->private_data = container_of(mdev, struct stepper_dev, miscdev);
    return 0;
}

static long dev_ioctl(struct file *filep, unsigned int cmd, unsigned long arg) {
    struct stepper_dev *st = filep->private_data;
    unsigned long flags;
    int val;
    switch (cmd) {
    case IOCTL_STEPPER_INIT:
        if (copy_from_user(&val, (int __user *)arg, sizeof(val))) return -EFAULT;
        if (val != STEPPER_DIR_CW && val != STEPPER_DIR_CCW) return -EINVAL;
        spin_lock_irqsave(&st->lock, flags); st->mode = val; spin_unlock_irqrestore(&st->lock, flags);
        return 0;
    case IOCTL_STEPPER_START:
        if (copy_from_user(&val, (int __user *)arg, sizeof(val))) return -EFAULT;
        return stepper_start_move(st, val, true);
    case IOCTL_STEPPER_START_ASYNC:
        if (copy_from_user(&val, (int __user *)arg, sizeof(val))) return -EFAULT;
        return stepper_start_move(st, val, false);
    case IOCTL_STEPPER_WAIT:
        return wait_event_interruptible(st->done_wq, !stepper_is_running(st)) ? -ERESTARTSYS : 0;
    case IOCTL_STEPPER_STOP:
        stepper_halt(st);
        return 0;
    case IOCTL_STEPPER_SET_DELAY:
        if (copy_from_user(&val, (int __user *)arg, sizeof(val))) return -EFAULT;
        if (val < STEPPER_MIN_DELAY_US || val > STEPPER_MAX_DELAY_US) return -EINVAL;
        spin_lock_irqsave(&st->lock, flags); st->step_delay_us = val; spin_unlock_irqrestore(&st->lock, flags);
        return 0;
    default:
        return -ENOTTY;
    }
}

static const struct file_operations stepper_fops = {
    .owner = THIS_MODULE,
    .open = dev_open,
    .unlocked_ioctl = dev_ioctl,
};

static int __init stepper_init(void) {
    struct stepper_dev *st;
    int i, ret;
    if (num_pins != NUM_COILS) return -EINVAL;
    st = kzalloc(sizeof(*st), GFP_KERNEL);
    if (!st) return -ENOMEM;
    spin_lock_init(&st->lock);
    init_waitqueue_head(&st->done_wq);
    st->mode = STEPPER_DIR_CW;
    st->step_delay_us = STEPPER_DEFAULT_DELAY_US;
#if LINUX_VERSION_CODE >= KERNEL_VERSION(6, 13, 0)
    hrtimer_setup(&st->timer, stepper_timer_cb, CLOCK_MONOTONIC, HRTIMER_MODE_REL);
#else
    hrtimer_init(&st->timer, CLOCK_MONOTONIC, HRTIMER_MODE_REL);
    st->timer.function = stepper_timer_cb;
#endif
    for (i = 0; i < NUM_COILS; i++) {
        st->gpios[i] = gpio_base + bcm_pins[i];
        if (!gpio_is_valid(st->gpios[i])) { ret = -EINVAL; goto err_free_gpios; }
        ret = gpio_request(st->gpios[i], "stepper_coil");
        if (ret < 0) goto err_free_gpios;
        ret = gpio_direction_output(st->gpios[i], 0);
        if (ret < 0) { i++; goto err_free_gpios; }
    }
    st->miscdev.minor = MISC_DYNAMIC_MINOR;
    st->miscdev.name  = DEVICE_NAME;
    st->miscdev.fops  = &stepper_fops;
    st->miscdev.mode  = 0660;
    ret = misc_register(&st->miscdev);
    if (ret < 0) { i = NUM_COILS; goto err_free_gpios; }
    g_stepper = st;
    return 0;
err_free_gpios:
    while (--i >= 0) gpio_free(st->gpios[i]);
    kfree(st);
    return ret;
}

static void __exit stepper_exit(void) {
    int i;
    misc_deregister(&g_stepper->miscdev);
    stepper_halt(g_stepper);
    for (i = 0; i < NUM_COILS; i++) gpio_free(g_stepper->gpios[i]);
    kfree(g_stepper);
}
module_init(stepper_init);
module_exit(stepper_exit);`
    }
  ],

  errors: [
    { cat: "host", turn: "Case CS-01 (Host VM)", err: "Insufficient 20.0 GB VMware virtual disk warning", cause: "Buildroot dl/, output/build/, output/host/ and kernel sources require ~10-20 GB alongside Ubuntu desktop OS.", fix: "Provision virtual SCSI disk at 100 GB with 8 GB RAM." },
    { cat: "host", turn: "Case CS-02 (Host VM)", err: "piix4_smus 0000:00:0.7: SMBus Host Controller not enabled", cause: "Standard VMware virtual motherboard profile omits ACPI/SMBus hardware during Ubuntu boot.", fix: "Benign ACPI notice; safely ignored." },
    { cat: "host", turn: "Case CS-03 (Host VM)", err: "Buildroot rejects Rust uutils-coreutils (/usr/bin/ginstall missing)", cause: "Ubuntu 26.04 defaults to Rust uutils-coreutils; Buildroot checks for GNU install behavior.", fix: "sudo apt install -y coreutils-from-gnu coreutils-from-uutils- --allow-remove-essential" },
    { cat: "buildroot", turn: "Case CS-04 (Kconfig)", err: "Pressing 's' in menuconfig moves cursor instead of selecting spi-tools; libgpiod not located", cause: "'s' acts as a hotkey jump in ncurses; spi-tools has dependencies; libgpiod lives under Libraries -> Hardware handling.", fix: "Use '/' to search, Spacebar or 'Y' to select [*], and number keys (1) to jump directly." },
    { cat: "buildroot", turn: "Case CS-05 (Buildroot)", err: "Temporary failure in name resolution (host-ninja-1.13.2.tar.gz)", cause: "Build finished host-cmake, then lost internet connectivity while fetching the next source archive.", fix: "Restore internet, verify ping 8.8.8.8, and resume incrementally with make." },
    { cat: "buildroot", turn: "Case CS-06 (Buildroot)", err: "Build takes 4-7 hours (single-threaded make vs. make -j2)", cause: "Compiling host-cmake, host-openssl, Bootlin toolchain, and thousands of [M] modules sequentially on dual-core AMD A6-9220.", fix: "Run make -j2 (or BR2_JLEVEL=0) and enable ccache (BR2_CCACHE)." },
    { cat: "buildroot", turn: "Case CS-07 (Image)", err: "sdcard.img reports 159.4 MB in Ubuntu Files vs. 152 MB in transfer dialogs", cause: "SI decimal (1000^2) vs. IEC binary MiB (1024^2), plus stale cached archive uploads.", fix: "Verify exact byte count with wc -c and compress fresh archives before sending." },
    { cat: "buildroot", turn: "Case CS-08 (Image)", err: "After enabling ntfs-3g and running make, sdcard.img did not reflect updates", cause: "Target files not repacked or non-existent target make filesystem-rebuild invoked.", fix: "Run incremental make / target-finalize and verify timestamps on output/images/sdcard.img." },
    { cat: "buildroot", turn: "Case CS-09 (Image)", err: "Selecting minimal packages still produces ~152+ MiB sdcard.img", cause: "ext4 rootfs image had exact container size locked to (120M) in Filesystem images menuconfig.", fix: "Shrink BR2_TARGET_ROOTFS_EXT2_SIZE or switch to squashfs; strip unused [M] drivers in linux-menuconfig." },
    { cat: "boot", turn: "Case CS-10 (Flashing)", err: "Rufus omits SD reader; Unknown USB Device (Device Descriptor Request Failed)", cause: "Faulty USB SD card reader bridge IC failing USB descriptor enumeration across host ports.", fix: "Power-drain host USB controller or replace USB SD card reader; flash with Rufus or dd if=/dev/sdb." },
    { cat: "boot", turn: "Case CS-11 (Console)", err: "Booted to login prompt — standard distro credentials (pi/raspberry) fail", cause: "Buildroot default root user has a blank password unless BR2_TARGET_GENERIC_ROOT_PASSWD is configured.", fix: "Log in as root with blank password (or configure password/keys in menuconfig)." },
    { cat: "boot", turn: "Case CS-12 (Console)", err: "USB NTFS stick does not automount on Raspberry Pi console", cause: "Minimal Buildroot busybox rootfs omits desktop udev/udisks automounters.", fix: "Manually mount via: ls /dev/sd*, mkdir -p /mnt/usb, ntfs-3g /dev/sda1 /mnt/usb." },
    { cat: "boot", turn: "Case CS-13 (Console)", err: "could not load transcoding service message on minimal console", cause: "Minimal rootfs omitted libiconv / UTF-8 locale tables.", fix: "Enable libiconv / locale support or set UTF-8 environment vars if required." },
    { cat: "driver", turn: "Case CS-14 (Kbuild)", err: "make[1]: *** /home/buildroot/output/build/linux-custom: No such file or directory", cause: "KDIR path omitted the /lazar/ username segment.", fix: "KDIR ?= /home/lazar/buildroot/output/build/linux-custom" },
    { cat: "driver", turn: "Case CS-15 (Kbuild)", err: "Missing asm/rwonce.h when compiling kernel module", cause: "Invoked host x86_64 gcc instead of ARM cross-compiler because ARCH and CROSS_COMPILE were omitted.", fix: "Add ARCH ?= arm and CROSS_COMPILE ?= ... to Makefile." },
    { cat: "driver", turn: "Case CS-16 (Kbuild)", err: "Makefile:11 / Makefile:8: *** missing separator. Stop.", cause: "Recipe lines under all: and clean: used Spaces instead of a literal ASCII Tab character.", fix: "Indent Makefile recipe lines with a single ASCII Tab (\\t)." },
    { cat: "driver", turn: "Case CS-17 (Toolchain)", err: "arm-buildroot-linux-gnueabihf-gcc: No such file or directory", cause: "Buildroot configured Bootlin external toolchain whose binary prefix in output/host/bin/ is arm-linux-.", fix: "ls output/host/bin/arm-* -> set CROSS_COMPILE ?= /home/lazar/buildroot/output/host/bin/arm-linux-" },
    { cat: "driver", turn: "Case CS-18 (Kernel API)", err: "error: too many arguments to function 'class_create'; expected 1, have 2", cause: "Linux 6.4+ removed the THIS_MODULE owner parameter from class_create().", fix: "Update class_create(THIS_MODULE, CLASS_NAME) -> class_create(CLASS_NAME) or use misc_register()." },
    { cat: "driver", turn: "Case CS-19 (Insmod)", err: "error 517 on insmod & loading out-of-tree module taints kernel notice", cause: "Kernel taint warning is benign; error 517 (-EPROBE_DEFER) occurred because gpio_request(17) aborted inside stepper_init().", fix: "Add per-step pr_err diagnostics to isolate failing GPIO acquisition." },
    { cat: "driver", turn: "Case CS-20 (GPIO)", err: "Failed to request GPIO 17 / Failed to request GPIO 23", cause: "Modern Linux kernel pinctrl-bcm2835 assigns dynamic GPIO chip base 512 rather than legacy 0.", fix: "Query /sys/class/gpio/gpiochip*/{label,base} to confirm base=512." },
    { cat: "driver", turn: "Case CS-21 (Sysfs)", err: "cat /sys/kernel/debug/gpio: No such file or directory", cause: "Minimal Buildroot kernel omitted debugfs / CONFIG_DEBUG_FS.", fix: "Inspect /sys/class/gpio/gpiochip*/label and base directly via sysfs." },
    { cat: "driver", turn: "Case CS-22 (GPIO)", err: "Failed to get descriptor for GPIO 17 (gpio_to_desc)", cause: "v3.0 passed raw BCM pin 17 to gpio_to_desc() without adding the 512 chip base.", fix: "Use {512+17, 512+18, 512+27, 512+22} = {529, 530, 539, 534} or Device Tree gpiod." },
    { cat: "driver", turn: "Case CS-23 (Wiring)", err: "Motor IN3 wired to Physical Pin 36 instead of Pin 13", cause: "Unverified pinout guidance confused Physical Pin 36 (BCM 16) with Pin 13 (BCM 27).", fix: "Verify J8 header mapping against BCM datasheet and wire IN3 to Physical Pin 13 (BCM 27)." },
    { cat: "driver", turn: "Case CS-24 (Toolchain)", err: "gcc: not found & nano: not found on Raspberry Pi target", cause: "Buildroot targets omit native compilers and editors by architecture policy (Manual Ch. 11.2).", fix: "Cross-compile on Ubuntu host using output/host/bin/arm-linux-gcc." },
    { cat: "driver", turn: "Case CS-25 (Overlay)", err: "./test_stepper: not found on target after rebuilding image", cause: "Binary resided outside BR2_ROOTFS_OVERLAY (board/raspberrypi/rootfs_overlay/root/) or overlay path was unset.", fix: "Configure BR2_ROOTFS_OVERLAY in menuconfig, chmod +x inside overlay/root/, run incremental make." },
    { cat: "driver", turn: "Case CS-26 (Driver Logic)", err: "Motor rotates exclusively clockwise even when mode=1", cause: "rotate_motor() ignored current_mode and looped s = 0..3 monotonically.", fix: "Implement bidirectional indexing (seq_idx = (mode == 1) ? (3 - s) : s or ring phase index)." },
    { cat: "network", turn: "Case CS-27 (Hardware)", err: "can't find device wlan0", cause: "Raspberry Pi 2 Model B v1.1 has no integrated Wi-Fi radio silicon.", fix: "Deploy via wired Ethernet cable and configure static eth0." },
    { cat: "network", turn: "Case CS-28 (Networking)", err: "udhcpc -i eth0 loops 'broadcasting discover' indefinitely", cause: "Direct PC-to-Pi Ethernet cable forms an isolated link with no DHCP server.", fix: "Configure static IP 192.168.0.150/24 inside /etc/network/interfaces overlay." },
    { cat: "network", turn: "Case CS-29 (SSH)", err: "key_exchange_identification: Connection reset by peer / Cannot stat known_hosts", cause: "sshd handshake interrupted or stale host key path during initial bring-up.", fix: "Confirm sshd daemon active (ps | grep sshd) and verify L2/L3 connectivity." },
    { cat: "network", turn: "Case CS-30 (VMware)", err: "Connection refused on ssh root@192.168.0.150 & localhost:2222", cause: "VMware VMnet8 NAT isolated Ubuntu (192.168.254.129) from physical Ethernet; port forwarding failed.", fix: "Switch VM network adapter from NAT to VMnet0 Bridged." },
    { cat: "network", turn: "Case CS-31 (SSH)", err: "ssh root@localhost connects to Ubuntu host (root@lazar) instead of Pi", cause: "Targeted local loopback 127.0.0.1 on the Ubuntu VM.", fix: "Exit loopback shell and target remote target IP root@192.168.0.150." },
    { cat: "network", turn: "Case CS-32 (Windows NIC)", err: "No route to host / Windows APIPA 169.254.219.56", cause: "Windows Realtek GbE NIC received no DHCP lease and fell back to 169.254.x.x link-local IP.", fix: "Set Windows Realtek NIC static IPv4 to 192.168.0.100 / 255.255.255.0." },
    { cat: "network", turn: "Case CS-33 (VMware)", err: "Windows pings 192.168.0.150 (1ms) while Ubuntu gets Destination Host Unreachable", cause: "VMware VMnet0 Automatic mode bridged onto the wireless adapter instead of wired Realtek GbE NIC.", fix: "Open Virtual Network Editor (Admin) and pin VMnet0 explicitly to Realtek PCIe GbE Family Controller." },
    { cat: "network", turn: "Case CS-34 (Ubuntu Net)", err: "Ubuntu ping succeeds briefly then returns Network is unreachable", cause: "NetworkManager cleared transient 'ip addr add' configuration lacking a DHCP lease.", fix: "Save persistent profile: sudo nmcli con add type ethernet con-name pi-direct ifname ens33 ipv4.method manual ipv4.addresses 192.168.0.200/24" },
    { cat: "network", turn: "Case CS-35 (SSH)", err: "Permission denied (publickey,password) or sshd_config edited on host VM", cause: "OpenSSH blocks password root login by default; sshd_config edits applied to host instead of target.", fix: "Generate ED25519 key (ssh-keygen -t ed25519) and add pubkey to /root/.ssh/authorized_keys on Pi (chmod 700/600)." }
  ],

  quiz: [
    {
      q: "Why is a Raspberry Pi 5 Yocto image incompatible with a Raspberry Pi 2 Model B v1.1 target?",
      opts: [
        "Yocto only supports SD cards larger than 64 GB",
        "RPi 5 targets 64-bit aarch64 (Cortex-A76 / BCM2712), whereas RPi 2 B v1.1 is 32-bit ARMv7 (Cortex-A7 / BCM2836)",
        "Buildroot refuses to flash images built on Ubuntu 26.04",
        "Raspberry Pi 2 cannot execute Linux kernel 6.x"
      ],
      ans: 1,
      exp: "A 32-bit ARMv7 Cortex-A7 CPU cannot execute 64-bit AArch64 instructions, and the SoC peripherals/DTBs differ completely (BCM2836 vs BCM2712)."
    },
    {
      q: "Why did Buildroot take 4–7 hours on the first build, yet rebuilding after adding test_stepper to rootfs_overlay took under 2 minutes?",
      opts: [
        "make automatically runs make clean only on Tuesdays",
        "Buildroot tracks completed steps via .stamp_* markers in output/build/, skipping already-compiled host tools, toolchain, and kernel",
        "Buildroot downloads precompiled Debian packages on subsequent runs",
        "Ubuntu cached the entire SD card image inside /tmp"
      ],
      ans: 1,
      exp: "Buildroot uses per-package .stamp_* files (Buildroot Manual Ch. 8.2 & 8.3). Rootfs overlay changes only re-run target-finalize and post-image.sh (genimage)."
    },
    {
      q: "Why did changing target packages or stripping tools still leave sdcard.img at ~152 MiB (159.4 MB)?",
      opts: [
        "ext4 partition exact size was fixed to (120M) in Filesystem images menuconfig",
        "FAT32 boot.vfat always pads to 150 MiB",
        "BusyBox compresses to 120 MiB minimum",
        "Email attachments always inflate raw disk images by 7 MB"
      ],
      ans: 0,
      exp: "In menuconfig -> Filesystem images, BR2_TARGET_ROOTFS_EXT2_SIZE was set to 120M (125,829,120 bytes) regardless of free space inside rootfs.ext4, plus ~32 MiB boot.vfat."
    },
    {
      q: "Why did gpio_request(17, ...) fail on the Raspberry Pi 2 until changed to 512 + 17 (529)?",
      opts: [
        "BCM GPIO 17 is physically wired to GND on Pi 2",
        "Modern Linux kernels dynamically assign pinctrl-bcm2835 gpiochip base = 512 instead of legacy base 0",
        "The ULN2003 driver consumes pins 0..511 internally",
        "insmod offsets all integer constants by 512"
      ],
      ans: 1,
      exp: "Inspecting /sys/class/gpio/gpiochip*/base on the Pi revealed pinctrl-bcm2835 starts at global GPIO 512, mapping BCM 17 -> 529."
    },
    {
      q: "What happened when compiling stepper_driver.c on Linux 6.x with class_create(THIS_MODULE, CLASS_NAME)?",
      opts: [
        "A linker warning about GPL tainting",
        "Compile error: too many arguments to function 'class_create'; expected 1, have 2",
        "Runtime kernel panic during rmmod",
        "Missing separator on line 8"
      ],
      ans: 1,
      exp: "Linux 6.4 removed the struct module *owner parameter from class_create(), changing its prototype to class_create(const char *name)."
    },
    {
      q: "Why did Physical Pin 36 fail to drive IN3 when BCM 27 was configured in the driver?",
      opts: [
        "Pin 36 is 5V Power",
        "Pin 36 is BCM 16, whereas BCM 27 is Physical Pin 13",
        "BCM 27 is input-only on BCM2836",
        "ULN2003 only accepts pins 1..20"
      ],
      ans: 1,
      exp: "Verification against the official 40-pin J8 header pinout confirms BCM 27 maps to Physical Pin 13 (whereas Physical Pin 36 maps to BCM 16)."
    },
    {
      q: "What is the single biggest runtime & architectural flaw in stepper_driver.c v4.1's rotate_motor() function?",
      opts: [
        "Using static int full_step_seq[4][4] instead of malloc()",
        "Using udelay(2000) busy-wait inside a synchronous ioctl, burning 100% CPU for seconds and preventing IOCTL_STEPPER_STOP from interrupting",
        "Using copy_from_user() instead of memcpy()",
        "Calling alloc_chrdev_region() instead of register_chrdev()"
      ],
      ans: 1,
      exp: "udelay() spins the CPU core in a tight delay loop. In process context (ioctl), sleeping waits (usleep_range) or async hrtimer/kthread state machines allow multitasking and preemption/stop."
    },
    {
      q: "Look closely at device_create() in stepper_driver.c v4.1: what subtle C error-handling bug exists in stepper_init()?",
      opts: [
        "It forgets to pass DEVICE_NAME",
        "On failure, it assigns ret = PTR_ERR(stepper_class) instead of capturing and checking the return pointer of device_create()",
        "It calls device_destroy before alloc_chrdev_region",
        "device_create must run before class_create"
      ],
      ans: 1,
      exp: "stepper_class was already valid! Passing stepper_class to PTR_ERR() returns garbage instead of the negative errno inside device_create()'s return pointer."
    },
    {
      q: "Why did 'gcc: command not found' happen on the Raspberry Pi 2 terminal?",
      opts: [
        "PATH didn't include /usr/local/bin",
        "Buildroot intentionally excludes compilers and headers from target rootfs to keep embedded images minimal (Manual Ch. 11.2)",
        "ARM CPUs cannot run C compilers",
        "The SD card was mounted read-only"
      ],
      ans: 1,
      exp: "Buildroot is strictly a cross-compilation build system; compilers run on the x86_64 host (output/host/bin/arm-linux-gcc), not on the target."
    },
    {
      q: "Why did Windows ping 192.168.0.150 succeed in 1ms while Ubuntu inside VMware failed with 'Destination Host Unreachable'?",
      opts: [
        "Ubuntu firewall blocks all ICMP replies by default",
        "VMware VMnet0 Bridged was set to 'Automatic' and attached to the laptop Wi-Fi adapter instead of the Realtek PCIe GbE Ethernet port",
        "Linux kernels ignore packets from 192.168.0.200",
        "The Ethernet cable was plugged into USB"
      ],
      ans: 1,
      exp: "Pinning VMnet0 explicitly to 'Realtek PCIe GbE Family Controller' in Virtual Network Editor gave Ubuntu Layer-2 access to the physical Ethernet wire."
    },
    {
      q: "Why did Ubuntu lose 192.168.0.200/24 seconds after running 'sudo ip addr add'?",
      opts: [
        "The Raspberry Pi sent a DHCP NAK packet",
        "Ubuntu NetworkManager cleared the transient manual IP because no DHCP server answered on ens33",
        "VMware resets NIC IPs every 10 seconds",
        "iproute2 commands only apply to IPv6"
      ],
      ans: 1,
      exp: "Saving a persistent manual connection profile via 'sudo nmcli con add ... ipv4.method manual' kept 192.168.0.200/24 active permanently."
    },
    {
      q: "After adding ~/.ssh/id_ed25519.pub to /root/.ssh/authorized_keys on the Pi, why did it survive normal reboots without rebuilding Buildroot?",
      opts: [
        "The SSH key is stored inside GPU bootcode.bin",
        "df -h / showed /dev/root (/dev/mmcblk0p2 ext4) mounted read-write on the physical SD card, though a full sdcard.img re-flash would wipe it unless added to BR2_ROOTFS_OVERLAY",
        "VMware injects SSH keys over Ethernet on every boot",
        "Linux stores /root inside EEPROM"
      ],
      ans: 1,
      exp: "Writing to /dev/root persists on the SD card ext4 partition across power cycles (after sync), whereas BR2_ROOTFS_OVERLAY bakes it permanently into future sdcard.img builds."
    },
    {
      q: "In a BR2_EXTERNAL tree (Buildroot Manual Ch. 9.2 & 18.21), how must $(eval $(kernel-module)) be invoked in stepper_driver.mk?",
      opts: [
        "Completely alone at the top of Config.in",
        "Inside stepper_driver.mk BEFORE $(eval $(generic-package)) (it is not standalone and auto-adds linux to dependencies)",
        "Only after running make clean all",
        "Inside external.desc"
      ],
      ans: 1,
      exp: "Buildroot Manual Ch. 18.21.1 explicitly specifies that $(eval $(kernel-module)) is not standalone and must be followed by $(eval $(generic-package)) (or autotools/cmake-package)."
    },
    {
      q: "If you upgrade rotate_motor() from blocking udelay(2000) to an asynchronous hrtimer callback, what lock protects shared step state between ioctl() and the timer?",
      opts: [
        "struct mutex inside the hrtimer callback",
        "spin_lock_irqsave() / spin_unlock_irqrestore() (because hrtimer callbacks run in atomic/softirq/hardirq context and cannot sleep)",
        "copy_from_user()",
        "No lock is ever needed on single-process boards"
      ],
      ans: 1,
      exp: "LDD Ch. 5 & 9: Mutexes/semaphores can sleep and will panic the kernel if called inside interrupt/timer context; spin_lock_irqsave disables local interrupts while holding the spinlock."
    },
    {
      q: "Why did 'cat /sys/kernel/debug/gpio' fail with 'No such file or directory' on the minimal Pi 2 rootfs?",
      opts: [
        "Raspberry Pi 2 has no GPIO hardware",
        "CONFIG_DEBUG_FS was not enabled/mounted in the minimal kernel; /sys/class/gpio/gpiochip*/base exposed pinctrl-bcm2835 base=512 instead",
        "The user forgot chmod +x",
        "Only root can read /proc/devices"
      ],
      ans: 1,
      exp: "Minimal Buildroot kernels often omit debugfs; standard sysfs /sys/class/gpio/ works without debugfs enabled."
    },
    {
      q: "An SG90 micro servo operates on a 50 Hz PWM signal (20 ms period). What pulse width commands its center (90°) position?",
      opts: [
        "0.1 ms (0.5% duty cycle)",
        "1.5 ms (7.5% duty cycle)",
        "10.0 ms (50% duty cycle)",
        "20.0 ms (100% duty cycle)"
      ],
      ans: 1,
      exp: "Standard hobby servos map ~1.0 ms (5% duty) to 0°, ~1.5 ms (7.5% duty) to 90° center, and ~2.0 ms (10% duty) to 180°."
    },
    {
      q: "In Buildroot's BusyBox init sequence (Manual Ch. 18.5), what happens if a custom daemon script that binds to 192.168.0.150 is named /etc/init.d/S30stepper?",
      opts: [
        "It runs in parallel with the Linux kernel",
        "It runs BEFORE S40network configures eth0, failing to bind or reach the network",
        "Buildroot refuses to compile the image",
        "devtmpfs deletes the script on boot"
      ],
      ans: 1,
      exp: "BusyBox init executes /etc/init.d/S* scripts strictly in alphabetical order; networking starts at S40network, so network-dependent services must be S50+ (e.g., S50sshd, S99stepper)."
    },
    {
      q: "Why does BCM2836 DMA programming require translating CPU addresses to Bus Addresses (0x7E200000 instead of 0x3F200000)?",
      opts: [
        "DMA hardware sits directly on the VideoCore/SoC bus and bypasses the ARM CPU MMU & L1/L2 caches",
        "ARM CPUs only use 16-bit pointers",
        "vmalloc() always returns 0x7E200000",
        "Linux forbids DMA on ARMv7"
      ],
      ans: 0,
      exp: "LDD Ch. 13 & BCM2836 datasheet: CPU virtual addresses go through the ARM MMU to ARM Physical 0x3Fxxxxxx, whereas peripheral DMA engines address the SoC bus directly at 0x7Exxxxxx / uncached SDRAM aliases."
    },
    {
      q: "On the Raspberry Pi 2 Model B, why does eth0 appear in ip addr even though BCM2836 has no built-in Ethernet MAC silicon?",
      opts: [
        "Ethernet runs over UART ttyAMA0",
        "An onboard SMSC LAN9514 chip bridges USB 2.0 to 10/100 Ethernet via the Linux smsc95xx driver",
        "OpenSSH creates a virtual loopback NIC",
        "VMware injects eth0 through the SD card"
      ],
      ans: 1,
      exp: "Pi 2 routes its single USB 2.0 host port through the SMSC LAN9514 USB hub + Ethernet controller IC, driven by drivers/net/usb/smsc95xx.c."
    },
    {
      q: "Which Buildroot command exports all source tarballs, license texts, and package manifests to satisfy GPLv2 open-source compliance (Manual Ch. 13.1)?",
      opts: [
        "make menuconfig --gpl",
        "make legal-info",
        "make clean all",
        "make rootfs-rebuild"
      ],
      ans: 1,
      exp: "make legal-info populates output/legal-info/ with buildroot.config, sources/, licenses/, and CSV manifests; CycloneDX SBOMs are generated via make show-info | utils/generate-cyclonedx."
    }
  ]
};

window.COURSE_SIMS = {
  initAll() {
    this.initIsaLab();
    this.initStampSim();
    this.initSdcardLab();
    this.initMemInspector();
    this.initConsoleLab();
    this.initStepperSim();
    this.initGpioExplorer();
    this.initIoctlDecoder();
    this.initDriverEvolution();
    this.initBugHunt();
    this.initNetworkSim();
    this.initBr2ExtSim();
    this.initTimingSim();
    this.initOopsDetective();
    this.initPwmIrqLab();
    this.initDevSim();
    this.initAllocSim();
    this.initSkbSim();
    this.initHardenBuilder();
    this.initPracticalLab();
    this.initErrorExplorer();
    this.initQuizEngine();
  },

  initSdcardLab() {
    const root = document.getElementById("sim-sdcard");
    if (!root) return;
    const ext4Input = root.querySelector("#sim-ext4-mb");
    const out = root.querySelector("#sim-sdcard-out");
    const render = () => {
      const ext4MiB = Number(ext4Input.value);
      const bootMiB = 32;
      const totalMiB = bootMiB + ext4MiB;
      const totalBytes = totalMiB * 1024 * 1024;
      const totalDecMB = (totalBytes / 1e6).toFixed(1);
      out.innerHTML = `
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-label">boot.vfat</div><div class="stat-val">${bootMiB} MiB</div><div class="stat-note">FAT32 GPU fw + zImage + .dtb</div></div>
          <div class="stat-card"><div class="stat-label">rootfs.ext4 (Fixed!)</div><div class="stat-val">${ext4MiB} MiB</div><div class="stat-note">${(ext4MiB*1024*1024).toLocaleString()} bytes</div></div>
          <div class="stat-card"><div class="stat-label">Binary Size (Windows/Mail)</div><div class="stat-val">${totalMiB} MiB</div><div class="stat-note">1 MiB = 1,048,576 B</div></div>
          <div class="stat-card"><div class="stat-label">Decimal Size (Ubuntu Files)</div><div class="stat-val">${totalDecMB} MB</div><div class="stat-note">1 MB = 1,000,000 B</div></div>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin:0;">
          <b>Binary (MiB) vs. Decimal (MB) Size Verification:</b> With <code>BR2_TARGET_ROOTFS_EXT2_SIZE="120M"</code> plus ~32 MiB FAT32 boot partition, <code>sdcard.img</code> measures <b>152 MiB</b> in binary units (reported as <b>159.4 MB</b> in SI decimal units by desktop file managers). Stripping user binaries will not reduce image size unless <code>exact size</code> is lowered or replaced with <code>squashfs</code>.
        </p>`;
    };
    ext4Input.addEventListener("input", render);
    render();
  },

  initStepperSim() {
    const root = document.getElementById("sim-stepper");
    if (!root) return;
    const seq = [
      [1, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 1, 1],
      [1, 0, 0, 1]
    ];
    let s = 0;
    let totalSteps = 0;
    let mode = 0; // 0 = CW, 1 = CCW
    let timer = null;

    const canvas = root.querySelector("#sim-stepper-vis");
    const modeBtn0 = root.querySelector("#st-cw");
    const modeBtn1 = root.querySelector("#st-ccw");
    const stepBtn = root.querySelector("#st-step");
    const playBtn = root.querySelector("#st-play");
    const stopBtn = root.querySelector("#st-stop");

    const draw = () => {
      const seqIdx = (mode === 1) ? (3 - s) : s;
      const pins = seq[seqIdx];
      const angle = ((totalSteps % 64) / 64) * 360;
      const pinMeta = [
        { name: "IN1", bcm: 17, g: 529, hdr: 11, color: "#3b82f6" },
        { name: "IN2", bcm: 18, g: 530, hdr: 12, color: "#ec4899" },
        { name: "IN3", bcm: 27, g: 539, hdr: 13, color: "#eab308" },
        { name: "IN4", bcm: 22, g: 534, hdr: 15, color: "#f97316" }
      ];
      modeBtn0.classList.toggle("active", mode === 0);
      modeBtn1.classList.toggle("active", mode === 1);

      canvas.innerHTML = `
        <div class="compare-grid" style="align-items:center;">
          <div style="text-align:center;">
            <svg viewBox="0 0 220 220" width="210" height="210" style="max-width:100%;">
              <circle cx="110" cy="110" r="88" fill="var(--bg-elev)" stroke="var(--border)" stroke-width="2"/>
              <!-- Stator Coils -->
              <circle cx="110" cy="34" r="16" fill="${pins[0] ? '#3b82f6' : 'var(--bg-subtle)'}" stroke="#3b82f6" stroke-width="2"/>
              <text x="110" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="${pins[0] ? '#fff' : 'var(--text)'}">IN1</text>

              <circle cx="186" cy="110" r="16" fill="${pins[1] ? '#ec4899' : 'var(--bg-subtle)'}" stroke="#ec4899" stroke-width="2"/>
              <text x="186" y="114" text-anchor="middle" font-size="10" font-weight="800" fill="${pins[1] ? '#fff' : 'var(--text)'}">IN2</text>

              <circle cx="110" cy="186" r="16" fill="${pins[2] ? '#eab308' : 'var(--bg-subtle)'}" stroke="#eab308" stroke-width="2"/>
              <text x="110" y="190" text-anchor="middle" font-size="10" font-weight="800" fill="${pins[2] ? '#0f172a' : 'var(--text)'}">IN3</text>

              <circle cx="34" cy="110" r="16" fill="${pins[3] ? '#f97316' : 'var(--bg-subtle)'}" stroke="#f97316" stroke-width="2"/>
              <text x="34" y="114" text-anchor="middle" font-size="10" font-weight="800" fill="${pins[3] ? '#fff' : 'var(--text)'}">IN4</text>

              <!-- Rotor Pointer -->
              <g transform="rotate(${angle} 110 110)">
                <circle cx="110" cy="110" r="42" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
                <line x1="110" y1="110" x2="110" y2="72" stroke="var(--accent-strong)" stroke-width="5" stroke-linecap="round"/>
                <circle cx="110" cy="110" r="7" fill="var(--accent-strong)"/>
              </g>
            </svg>
            <div style="font-size:12px;color:var(--text-muted);font-weight:700;">
              <code>current_mode = ${mode}</code> (${mode === 0 ? "CW: seq_idx = s" : "CCW: seq_idx = 3 - s"}) | Phase s=${s} -> <code>seq_idx=${seqIdx}</code>
            </div>
          </div>
          <div>
            <div class="table-wrap" style="margin:0;">
              <table>
                <thead><tr><th>Coil</th><th>Pin / BCM / Kernel</th><th>State</th></tr></thead>
                <tbody>
                  ${pinMeta.map((p, idx) => `
                    <tr>
                      <td><b style="color:${p.color}">${p.name}</b></td>
                      <td><code>Pin ${p.hdr}</code> / BCM ${p.bcm} / <code>${p.g}</code></td>
                      <td><b>${pins[idx] ? "1 (ULN2003 Sinks GND -> ON)" : "0 (OFF)"}</b></td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
            <p style="font-size:12.5px;color:var(--text-muted);margin:10px 0 0;">
              Transitions executed: <b>${totalSteps}</b> (v4.1 outer loop <code>steps=512</code> runs <code>512 × 4 = 2048</code> transitions ≈ 1 output shaft rev through ~64:1 gearbox).
            </p>
          </div>
        </div>`;
    };

    const advance = () => {
      s = (s + 1) % 4;
      totalSteps += (mode === 0 ? 1 : -1);
      if (totalSteps < 0) totalSteps += 64;
      draw();
    };

    modeBtn0.onclick = () => { mode = 0; draw(); };
    modeBtn1.onclick = () => { mode = 1; draw(); };
    stepBtn.onclick = advance;
    playBtn.onclick = () => {
      if (timer) return;
      timer = setInterval(advance, 320);
      playBtn.textContent = "Running...";
    };
    stopBtn.onclick = () => {
      clearInterval(timer);
      timer = null;
      playBtn.textContent = "Auto Run";
    };
    draw();
  },

  initGpioExplorer() {
    const root = document.getElementById("sim-gpio");
    if (!root) return;
    const pins = [
      { pin: 2, label: "5V Power", bcm: "—", kernel: "—", role: "Powers ULN2003 VCC / Pin 9 COM & 28BYJ-48 Red wire", ok: true },
      { pin: 6, label: "GND", bcm: "—", kernel: "—", role: "Common ground reference to ULN2003 GND / Pin 8", ok: true },
      { pin: 11, label: "GPIO 17", bcm: "17", kernel: "512 + 17 = 529", role: "Motor IN1 (Blue coil)", ok: true },
      { pin: 12, label: "GPIO 18", bcm: "18", kernel: "512 + 18 = 530", role: "Motor IN2 (Pink coil)", ok: true },
      { pin: 13, label: "GPIO 27", bcm: "27", kernel: "512 + 27 = 539", role: "Motor IN3 (Yellow coil) — Verified J8 Pin 13 for BCM 27", ok: true },
      { pin: 15, label: "GPIO 22", bcm: "22", kernel: "512 + 22 = 534", role: "Motor IN4 (Orange coil)", ok: true },
      { pin: 36, label: "GPIO 16", bcm: "16", kernel: "512 + 16 = 528", role: "MISWIRE HAZARD: Physical Pin 36 connects to BCM 16, NOT BCM 27 (IN3 uses Pin 13).", ok: false }
    ];
    const btns = root.querySelector("#gpio-btns");
    const info = root.querySelector("#gpio-info");
    const show = (p) => {
      btns.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", pins[i].pin === p.pin));
      info.innerHTML = `
        <div class="callout ${p.ok ? 'callout-ok' : 'callout-error'}" style="margin:0;">
          <div class="callout-title">Physical J8 Pin ${p.pin} — ${p.label}</div>
          <p><b>BCM SoC Number:</b> <code>${p.bcm}</code> &nbsp;|&nbsp; <b>Linux Global GPIO (base 512):</b> <code>${p.kernel}</code></p>
          <p><b>Project Role:</b> ${p.role}</p>
        </div>`;
    };
    btns.innerHTML = pins.map(p => `<button class="tab-btn" type="button">Pin ${p.pin} (${p.label})</button>`).join("");
    btns.querySelectorAll("button").forEach((b, i) => { b.onclick = () => show(pins[i]); });
    show(pins[4]);
  },

  initDriverEvolution() {
    const root = document.getElementById("sim-driver-evo");
    if (!root) return;
    const tabs = root.querySelector("#drv-tabs");
    const view = root.querySelector("#drv-view");
    const vers = window.COURSE_DATA.driverVersions;
    const render = (v) => {
      tabs.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", vers[i].id === v.id));
      const esc = v.code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      view.innerHTML = `
        <p style="font-size:13.5px;color:var(--text-muted);margin:0 0 10px;"><b>Milestone Summary:</b> ${v.note}</p>
        <div class="code-block" style="margin:0;">
          <div class="code-head"><span>stepper_driver.c — ${v.label}</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>${esc}</code></pre>
        </div>`;
    };
    tabs.innerHTML = vers.map(v => `<button class="tab-btn" type="button">${v.label}</button>`).join("");
    tabs.querySelectorAll("button").forEach((b, i) => { b.onclick = () => render(vers[i]); });
    render(vers[6]); // default to v5.0 Production rewrite
  },

  initNetworkSim() {
    const root = document.getElementById("sim-net");
    if (!root) return;
    const vmSel = root.querySelector("#net-vm");
    const ipSel = root.querySelector("#net-ip");
    const sshSel = root.querySelector("#net-ssh");
    const out = root.querySelector("#net-out");

    const evalNet = () => {
      const vm = vmSel.value;
      const ip = ipSel.value;
      const ssh = sshSel.value;
      let status = "err", diag = "", terminal = "";

      if (vm === "nat") {
        diag = "VMware VMnet8 NAT isolates Ubuntu inside 192.168.254.x. Packets to 192.168.0.150 cannot cross Layer 2 onto the physical Ethernet segment.";
        terminal = `$ ping -c 3 192.168.0.150\n3 packets transmitted, 0 received, 100% packet loss\n$ ssh root@192.168.0.150\nssh: connect to host 192.168.0.150 port 22: No route to host`;
      } else if (vm === "bridge_auto") {
        diag = "VMnet0 Bridged (Automatic) bound to the host Wi-Fi adapter instead of the wired Realtek NIC. Windows reaches the Pi (~1 ms), whereas Ubuntu reports Destination Host Unreachable.";
        terminal = `Windows> ping 192.168.0.150 -> Reply time=1ms TTL=64\nUbuntu$ ping -c 3 192.168.0.150\nFrom 192.168.0.200 icmp_seq=1 Destination Host Unreachable`;
      } else if (ip === "dhcp") {
        diag = "No DHCP server exists on a direct host-to-target Ethernet cable. The Pi loops udhcpc 'broadcasting discover' and Windows falls back to APIPA 169.254.219.56.";
        terminal = `Pi# udhcpc -i eth0\nudhcpc: broadcasting discover\nudhcpc: broadcasting discover...\nUbuntu$ ssh root@192.168.0.150 -> connect: Network is unreachable`;
      } else if (ip === "temp") {
        diag = "Transient 'sudo ip addr add 192.168.0.200/24 dev ens33' expires when Ubuntu NetworkManager clears unleased DHCP interfaces.";
        terminal = `$ ping -c 3 192.168.0.150 -> 0% packet loss\n$ ssh root@192.168.0.150   # (10 seconds later)\nssh: connect to host 192.168.0.150 port 22: Network is unreachable`;
      } else if (ssh === "locked") {
        diag = "Layer-2/Layer-3 Ethernet connectivity succeeds, but OpenSSH defaults to 'PermitRootLogin prohibit-password', rejecting interactive root password logins.";
        terminal = `$ ssh root@192.168.0.150\nroot@192.168.0.150's password:\nPermission denied (publickey,password,keyboard-interactive).`;
      } else {
        status = "ok";
        diag = "Healthy End-to-End Link: VMnet0 pinned to Realtek PCIe GbE + persistent nmcli static 192.168.0.200/24 + Pi static 192.168.0.150/24 + ED25519 key authentication.";
        terminal = `$ make   # cross-compiles stepper_driver.ko + test_stepper_v5\n$ scp stepper_driver.ko test_stepper_v5 root@192.168.0.150:/root/\ntest_stepper_v5                   100%   14KB   1.8MB/s   00:00\n$ ssh root@192.168.0.150 "/root/test_stepper_v5"\nRotating Clockwise (512 cycles = 1 rev, blocking)...\nStarting ASYNC CCW (1024 cycles) and halting after 1.5s...\nTriggering IOCTL_STEPPER_STOP mid-spin.`;
      }

      out.innerHTML = `
        <div class="callout ${status === 'ok' ? 'callout-ok' : 'callout-error'}" style="margin:0 0 10px;">
          <div class="callout-title">${status === 'ok' ? 'Verified End-to-End Link' : 'Simulated Network Fault Condition'}</div>
          <p>${diag}</p>
        </div>
        <div class="code-block" style="margin:0;">
          <div class="code-head"><span>Simulated Console Output</span></div>
          <pre><code>${terminal}</code></pre>
        </div>`;
    };
    [vmSel, ipSel, sshSel].forEach(el => el.addEventListener("change", evalNet));
    evalNet();
  },

  initErrorExplorer() {
    const root = document.getElementById("sim-errors");
    if (!root) return;
    const pills = root.querySelector("#err-filters");
    const list = root.querySelector("#err-list");
    const cats = [
      { id: "all", label: "All (35)" },
      { id: "host", label: "Host / VM" },
      { id: "buildroot", label: "Buildroot / Menuconfig" },
      { id: "boot", label: "Flashing & Console Boot" },
      { id: "driver", label: "Driver & GPIO" },
      { id: "network", label: "Ethernet / SSH / SCP" }
    ];
    let cur = "all";
    const render = () => {
      pills.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", cats[i].id === cur));
      const rows = window.COURSE_DATA.errors.filter(e => cur === "all" || e.cat === cur);
      list.innerHTML = rows.map(e => `
        <div class="err-card">
          <div class="err-meta"><span>${e.cat.toUpperCase()}</span><span>•</span><span>${e.turn}</span></div>
          <div style="font-weight:800;font-size:14.5px;margin-bottom:5px;color:var(--err);">${e.err}</div>
          <div style="font-size:13.5px;margin-bottom:4px;"><b>Root Cause:</b> ${e.cause}</div>
          <div style="font-size:13.5px;color:var(--ok);"><b>Verified Fix:</b> ${e.fix}</div>
        </div>`).join("");
    };
    pills.innerHTML = cats.map(c => `<button class="tab-btn" type="button">${c.label}</button>`).join("");
    pills.querySelectorAll("button").forEach((b, i) => { b.onclick = () => { cur = cats[i].id; render(); }; });
    render();
  },

  initQuizEngine() {
    const root = document.getElementById("sim-quiz");
    if (!root) return;
    const qs = window.COURSE_DATA.quiz;
    let score = 0;
    const answered = new Set();
    const scoreEl = root.querySelector("#quiz-score");
    const body = root.querySelector("#quiz-body");

    const updateScore = () => {
      scoreEl.textContent = `Score: ${score} / ${qs.length} (${answered.size} answered)`;
    };

    body.innerHTML = qs.map((q, qi) => `
      <div class="quiz-q" id="qq-${qi}">
        <div style="font-weight:700;font-size:14.5px;">Q${qi + 1}. ${q.q}</div>
        ${q.opts.map((o, oi) => `<button class="quiz-opt" type="button" data-q="${qi}" data-o="${oi}">${String.fromCharCode(65 + oi)}. ${o}</button>`).join("")}
        <div class="q-exp" style="display:none;margin-top:9px;font-size:13px;color:var(--text-muted);"></div>
      </div>`).join("");

    body.querySelectorAll(".quiz-opt").forEach(btn => {
      btn.onclick = () => {
        const qi = Number(btn.dataset.q);
        const oi = Number(btn.dataset.o);
        if (answered.has(qi)) return;
        answered.add(qi);
        const q = qs[qi];
        const card = body.querySelector(`#qq-${qi}`);
        const opts = card.querySelectorAll(".quiz-opt");
        opts[q.ans].classList.add("correct");
        if (oi === q.ans) {
          score++;
        } else {
          btn.classList.add("wrong");
        }
        const exp = card.querySelector(".q-exp");
        exp.style.display = "block";
        exp.innerHTML = `<b>Explanation:</b> ${q.exp}`;
        updateScore();
      };
    });
    updateScore();
  },

  initIsaLab() {
    const root = document.getElementById("sim-isa");
    if (!root) return;
    const targetSel = root.querySelector("#isa-target");
    const hostSel = root.querySelector("#isa-host");
    const out = root.querySelector("#isa-out");
    const render = () => {
      const t = targetSel.value;
      const h = hostSel.value;
      let cls = "callout-ok", title = "Compatible Cross-Build Matrix", body = "";
      if (h === "win") {
        cls = "callout-error";
        title = "Host Failure: Cannot Build Buildroot Natively on Windows";
        body = "Windows NTFS lacks case-sensitive kernel paths, Unix symlinks, and POSIX permissions (Manual Ch. 2). Use VMware Workstation Pro or WSL 2.";
      } else if (h === "u26_uutils") {
        cls = "callout-error";
        title = "Host Failure (CS-03): Rust uutils-coreutils Rejected";
        body = "Ubuntu 26.04 ships Rust <code>uutils</code> whose <code>install</code> binary Buildroot aborts on (<code>dependencies.mk:27</code>). Fix: <code>sudo apt install -y coreutils-from-gnu coreutils-from-uutils- --allow-remove-essential</code>.";
      } else if (t === "rpi5") {
        cls = "callout-error";
        title = "Target Failure: 64-Bit Image on 32-Bit Raspberry Pi 2";
        body = "<code>MACHINE=\"raspberrypi5\"</code> emits <code>EM_AARCH64</code> (ARMv8 Cortex-A76) opcodes and <code>BCM2712</code> DTBs. Your 32-bit <code>BCM2836</code> Cortex-A7 refuses to boot or throws <code>Exec format error</code>.";
      } else {
        body = "<b>Ubuntu 26.04 (GNU coreutils) → Buildroot <code>raspberrypi2_defconfig</code> → RPi 2 B v1.1:</b> Bootlin <code>arm-linux-gcc 15.3.0</code> produces 32-bit <code>EM_ARM</code> EABIhf ELF binaries &amp; <code>bcm2709-rpi-2-b.dtb</code>. Runs natively on BCM2836!";
      }
      out.innerHTML = `<div class="callout ${cls}" style="margin:0;"><div class="callout-title">${title}</div><p>${body}</p></div>`;
    };
    targetSel.addEventListener("change", render);
    hostSel.addEventListener("change", render);
    render();
  },

  initStampSim() {
    const root = document.getElementById("sim-stamp");
    if (!root) return;
    const sel = root.querySelector("#stamp-change");
    const out = root.querySelector("#stamp-out");
    const scenarios = {
      overlay: {
        cmd: "make",
        time: "~30–60 sec",
        keep: ["host-tools (.stamp_host_installed)", "toolchain", "linux-custom (.stamp_built)", "target packages"],
        rebuilt: ["target-finalize (copies BR2_ROOTFS_OVERLAY)", "rootfs.ext4 + genimage -> sdcard.img"],
        note: "Buildroot Manual Ch. 8.2: Overlay/post-build/post-image updates never require make clean; non-existent targets such as 'make rootfs-rebuild' are unnecessary."
      },
      addpkg: {
        cmd: "make   (NOT make filesystem-rebuild!)",
        time: "~1–3 min",
        keep: ["host-tools", "toolchain", "linux-custom", "existing packages"],
        rebuilt: ["new package (e.g. ntfs-3g / openssh)", "target-finalize", "genimage -> sdcard.img"],
        note: "Adding an independent package builds only that package and repacks rootfs/sdcard.img (Manual Ch. 8.2)."
      },
      driver: {
        cmd: "cd ~/Desktop/stepper_driver && make",
        time: "~3 sec",
        keep: ["ENTIRE ~/buildroot/output/ stays untouched!"],
        rebuilt: ["stepper_driver.o -> stepper_driver.mod.c -> stepper_driver.ko"],
        note: "Out-of-tree Kbuild reads output/build/linux-custom/Module.symvers without touching Buildroot."
      },
      ctrlc: {
        cmd: "make   (or 'make linux-dirclean && make' if partial extract broke)",
        time: "Resumes where stopped",
        keep: ["All packages with .stamp_built / .stamp_target_installed"],
        rebuilt: ["Only the interrupted package lacking its completion .stamp file"],
        note: "Interrupted builds skip already-installed host/toolchain packages containing completion .stamp markers."
      },
      rmpkg: {
        cmd: "make clean all",
        time: "~4–7 hours (2 cores)",
        keep: ["dl/ downloaded tarballs (cached!)"],
        rebuilt: ["EVERYTHING in output/ (host, toolchain, kernel, target)"],
        note: "Manual Ch. 8.2: Buildroot does not track installed files for uninstall, so removing a package or changing CPU arch/ABI requires a full clean rebuild."
      }
    };
    const render = () => {
      const s = scenarios[sel.value];
      out.innerHTML = `
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-label">Required Command</div><div class="stat-val" style="font-size:15px;"><code>${s.cmd}</code></div></div>
          <div class="stat-card"><div class="stat-label">Estimated Duration</div><div class="stat-val" style="font-size:17px;">${s.time}</div></div>
        </div>
        <div class="compare-grid">
          <div class="compare-col"><b style="color:var(--ok);">Preserved (.stamp cached):</b><ul style="margin:6px 0 0;">${s.keep.map(x => `<li>${x}</li>`).join("")}</ul></div>
          <div class="compare-col"><b style="color:var(--accent-strong);">Re-executed Stages:</b><ul style="margin:6px 0 0;">${s.rebuilt.map(x => `<li>${x}</li>`).join("")}</ul></div>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin:8px 0 0;"><b>Textbook Rule:</b> ${s.note}</p>`;
    };
    sel.addEventListener("change", render);
    render();
  },

  initMemInspector() {
    const root = document.getElementById("sim-mem");
    if (!root) return;
    const btns = root.querySelector("#mem-btns");
    const out = root.querySelector("#mem-out");
    const addrs = [
      { addr: "0x00010420", space: "User Virtual (.text)", priv: "EL0 + Kernel", desc: "Executable ARM instructions of <code>test_bidirectional</code>. Read-execute only; writing triggers SIGSEGV." },
      { addr: "0xBEFFF810", space: "User Stack (Below 3G)", priv: "EL0 + Kernel", desc: "Holds <code>int mode = 1;</code> passed as <code>arg</code> into <code>ioctl(fd, IOCTL_STEPPER_INIT, &amp;mode)</code>. Kernel must use <code>copy_from_user()</code> to validate this pointer lies below <code>0xC0000000</code>!" },
      { addr: "0xC0008000", space: "Kernel Lowmem (zImage)", priv: "EL1 Kernel Only", desc: "Uncompressed Linux kernel text &amp; direct-mapped RAM (<code>PAGE_OFFSET = 0xC0000000</code>). Any EL0 access causes immediate segmentation fault." },
      { addr: "0xBF004000", space: "Kernel Module Space", priv: "EL1 Kernel Only", desc: "Where <code>insmod stepper_driver.ko</code> relocates module code, <code>full_step_seq</code>, and <code>current_mode</code>." },
      { addr: "0x3F20001C", space: "Physical MMIO (GPSET0)", priv: "Physical Bus -> ioremap()", desc: "BCM2836 GPIO Output Set Register 0 (0x3F200000 + 0x1C). <code>pinctrl-bcm2835</code> maps this physical address into kernel virtual memory via <code>ioremap()</code> (LDD Ch. 8) so <code>gpio_set_value(529, 1)</code> flips Bit 17!" }
    ];
    const show = (a) => {
      btns.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", addrs[i].addr === a.addr));
      out.innerHTML = `
        <div class="callout callout-deep" style="margin:0;">
          <div class="callout-title"><code>${a.addr}</code> — ${a.space} (Privilege: ${a.priv})</div>
          <p>${a.desc}</p>
        </div>`;
    };
    btns.innerHTML = addrs.map(a => `<button class="tab-btn" type="button"><code>${a.addr}</code></button>`).join("");
    btns.querySelectorAll("button").forEach((b, i) => { b.onclick = () => show(addrs[i]); });
    show(addrs[1]);
  },

  initConsoleLab() {
    const root = document.getElementById("sim-console");
    if (!root) return;
    const btns = root.querySelector("#con-btns");
    const out = root.querySelector("#con-out");
    const cmds = [
      { label: "lsblk (Host VM)", text: `lazar@lazar:~/buildroot$ lsblk\nNAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0  100G  0 disk\n├─sda1   8:1    0    1G  0 part /boot/efi\n└─sda2   8:2    0   99G  0 part /\nsdb      8:16   1 14.9G  0 disk   <-- Whole SD card target for dd!\n├─sdb1   8:17   1   32M  0 part\n└─sdb2   8:18   1  120M  0 part`, why: "Always verify the whole disk device (sdb, NOT sdb1) before running dd so you never wipe sda!" },
      { label: "dd (Flash Image)", text: `lazar@lazar:~/buildroot$ sudo dd if=output/images/sdcard.img of=/dev/sdb bs=4M status=progress conv=fsync\n159383552 bytes (159 MB, 152 MiB) copied, 14.2 s, 11.2 MB/s\n38+0 records in / 38+0 records out`, why: "Note both byte views reported by dd: 159 MB in SI decimal and 152 MiB in IEC binary units." },
      { label: "Pi Login + ls /dev/sd*", text: `Welcome to Buildroot\nbuildroot login: root\n# cat /proc/filesystems | grep fuse\nnodev   fuseblk\n# ls /dev/sd*\n/dev/sda   /dev/sda1\n# mkdir -p /mnt/usb && ntfs-3g /dev/sda1 /mnt/usb\n# ls -lh /mnt/usb`, why: "Buildroot defaults to root with an empty password. Without desktop udisks, USB NTFS partitions require explicit mounting with ntfs-3g." },
      { label: "Locale Missing Error", text: `# ./some_tool\ncould not load transcoding service`, why: "Minimal Buildroot rootfs strips libiconv and UTF-8 locale definitions to stay compact unless enabled under Text and localization." }
    ];
    const show = (c) => {
      btns.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", cmds[i].label === c.label));
      out.innerHTML = `
        <div class="code-block" style="margin:0 0 10px;">
          <div class="code-head"><span>Terminal Output</span></div>
          <pre><code>${c.text}</code></pre>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin:0;"><b>Under the Hood:</b> ${c.why}</p>`;
    };
    btns.innerHTML = cmds.map(c => `<button class="tab-btn" type="button">${c.label}</button>`).join("");
    btns.querySelectorAll("button").forEach((b, i) => { b.onclick = () => show(cmds[i]); });
    show(cmds[1]);
  },

  initIoctlDecoder() {
    const root = document.getElementById("sim-ioctl");
    if (!root) return;
    const dirEl = root.querySelector("#ioc-dir");
    const magicEl = root.querySelector("#ioc-magic");
    const nrEl = root.querySelector("#ioc-nr");
    const out = root.querySelector("#ioc-out");
    const render = () => {
      const dir = Number(dirEl.value); // 0=_IO, 1=_IOW, 2=_IOR, 3=_IOWR (ARM Linux convention: _IOC_NONE=0, _IOC_WRITE=1, _IOC_READ=2)
      const size = dir === 0 ? 0 : 4;  // sizeof(int) = 4
      const magicChar = magicEl.value;
      const magic = magicChar.charCodeAt(0);
      const nr = Number(nrEl.value);
      const code = ((dir << 30) | (size << 16) | (magic << 8) | nr) >>> 0;
      const hex = "0x" + code.toString(16).toUpperCase().padStart(8, "0");
      const dirNames = { 0: "_IO (00: No Data)", 1: "_IOW (01: User->Kernel Write)", 2: "_IOR (10: Kernel->User Read)", 3: "_IOWR (11: Bidirectional)" };
      const mismatch = magicChar !== "s";
      out.innerHTML = `
        <div class="bitfield-grid">
          <div class="bit-box"><div class="bit-range">Bits 31..30 (2b dir)</div><div class="bit-val">${dir.toString(2).padStart(2, "0")}</div><div class="bit-desc">${dirNames[dir]}</div></div>
          <div class="bit-box"><div class="bit-range">Bits 29..16 (14b size)</div><div class="bit-val">${size} B</div><div class="bit-desc">sizeof(int) = 0x${size.toString(16).padStart(4, "0")}</div></div>
          <div class="bit-box"><div class="bit-range">Bits 15..8 (8b magic)</div><div class="bit-val">'${magicChar}' (0x${magic.toString(16).toUpperCase()})</div><div class="bit-desc">${mismatch ? "MISMATCH with driver 's'!" : "Matches STEPPER_MAGIC 's'"}</div></div>
          <div class="bit-box"><div class="bit-range">Bits 7..0 (8b nr)</div><div class="bit-val">${nr}</div><div class="bit-desc">Ordinal command #${nr}</div></div>
        </div>
        <p style="font-size:13.5px;margin:6px 0 0;">
          <b>Encoded 32-bit Command Integer:</b> <code>${hex}</code> &nbsp;|&nbsp;
          ${mismatch ? `<span style="color:var(--err);font-weight:700;">ABI Mismatch: Early prototype used magic <code>'k'</code> while driver expected <code>'s'</code> &mdash; causing ioctl rejection with -EINVAL / -ENOTTY.</span>`
                     : `<span style="color:var(--ok);font-weight:700;">Matches kernel driver switch(cmd) when nr is 1 (INIT), 2 (START), or 3 (STOP, _IO).</span>`}
        </p>`;
    };
    [dirEl, magicEl, nrEl].forEach(el => el.addEventListener("change", render));
    render();
  },

  initBugHunt() {
    const root = document.getElementById("sim-bughunt");
    if (!root) return;
    const linesBox = root.querySelector("#bh-lines");
    const detail = root.querySelector("#bh-detail");
    const score = root.querySelector("#bh-score");
    const codeLines = [
      { txt: "static int gpios[4] = {512 + 17, 512 + 18, 512 + 27, 512 + 22};", bug: "Fragile Legacy API: Hardcoding base 512 breaks if another gpiochip probes first or kernel changes ARCH_NR_GPIOS. Fix: Device Tree + devm_gpiod_get_array()." },
      { txt: "static int current_mode = 0;", bug: "Race Condition (LDD Ch. 3): Global unlocked state! Two concurrent processes calling IOCTL_STEPPER_INIT / START overwrite current_mode mid-rotation. Fix: struct mutex." },
      { txt: "static void rotate_motor(int steps) { ... udelay(2000); }", bug: "CPU Lockup & Blocking STOP: udelay(2000) busy-waits 100% CPU for 4.096s per 512 steps and blocks IOCTL_STEPPER_STOP! Fix: usleep_range() or hrtimer." },
      { txt: "case IOCTL_STEPPER_START: if (copy_from_user(&steps, ...)) return -EFAULT; rotate_motor(steps); break;", bug: "Missing Bounds Check: No check for steps <= 0 or huge steps (e.g. 10000000), which hangs the kernel syscall and triggers RCU/soft-lockup stalls." },
      { txt: "static struct file_operations fops = { .open = dev_open, .release = dev_release, .unlocked_ioctl = dev_ioctl };", bug: "Missing .owner = THIS_MODULE: Without .owner, Linux won't increment module refcount when /dev/stepper is open, allowing rmmod mid-ioctl() to crash!" },
      { txt: "if (IS_ERR(device_create(stepper_class, NULL, dev_num, NULL, DEVICE_NAME))) { ret = PTR_ERR(stepper_class); goto destroy_class; }", bug: "Pointer Bug: stepper_class is valid! Returning PTR_ERR(stepper_class) extracts garbage instead of the error returned by device_create()!" }
    ];
    const found = new Set();
    const render = (activeIdx) => {
      score.textContent = `${found.size} / ${codeLines.length} Bugs Inspected`;
      linesBox.innerHTML = codeLines.map((l, i) => `
        <button type="button" class="bug-line ${found.has(i) ? 'is-bug' : ''} ${activeIdx === i ? 'is-selected' : ''}" data-i="${i}">
          <span style="color:#64748b;margin-right:10px;">${i + 1}</span>${l.txt.replace(/</g, "&lt;")}
        </button>`).join("");
      linesBox.querySelectorAll(".bug-line").forEach(b => {
        b.onclick = () => {
          const idx = Number(b.dataset.i);
          found.add(idx);
          detail.innerHTML = `<div class="callout callout-error" style="margin:10px 0 0;"><div class="callout-title">Audit Finding #${idx + 1}</div><p>${codeLines[idx].bug}</p></div>`;
          render(idx);
        };
      });
    };
    render(-1);
  },

  initBr2ExtSim() {
    const root = document.getElementById("sim-br2ext");
    if (!root) return;
    const tree = root.querySelector("#ext-tree");
    const view = root.querySelector("#ext-view");
    const files = [
      { name: "external.desc", cite: "Manual Ch. 9.2.1.1 (p. 34)", code: `name: STEPPER_PROJECT\ndesc: RPi 2 Stepper Driver & Control Apps` },
      { name: "Config.in", cite: "Manual Ch. 9.2.1.2 (p. 34)", code: `source "$BR2_EXTERNAL_STEPPER_PROJECT_PATH/package/stepper_driver/Config.in"\nsource "$BR2_EXTERNAL_STEPPER_PROJECT_PATH/package/stepper_app/Config.in"` },
      { name: "external.mk", cite: "Manual Ch. 9.2.1.2 (p. 34)", code: `include $(sort $(wildcard $(BR2_EXTERNAL_STEPPER_PROJECT_PATH)/package/*/*.mk))` },
      { name: "package/stepper_driver/stepper_driver.mk", cite: "Manual Ch. 18.21 (pp. 102–104)", code: `STEPPER_DRIVER_VERSION = 1.0\nSTEPPER_DRIVER_SITE = $(BR2_EXTERNAL_STEPPER_PROJECT_PATH)/src/driver\nSTEPPER_DRIVER_SITE_METHOD = local\nSTEPPER_DRIVER_LICENSE = GPL-2.0\n\n$(eval $(kernel-module))\n$(eval $(generic-package))` },
      { name: "package/stepper_app/stepper_app.mk", cite: "Manual Ch. 18.5 (pp. 73–76)", code: `STEPPER_APP_VERSION = 1.0\nSTEPPER_APP_SITE = $(BR2_EXTERNAL_STEPPER_PROJECT_PATH)/src/app\nSTEPPER_APP_SITE_METHOD = local\n\ndefine STEPPER_APP_BUILD_CMDS\n\t$(TARGET_CC) $(TARGET_CFLAGS) $(@D)/test_bidirectional.c -o $(@D)/test_bidirectional\nendef\n\ndefine STEPPER_APP_INSTALL_TARGET_CMDS\n\t$(INSTALL) -D -m 0755 $(@D)/test_bidirectional $(TARGET_DIR)/usr/bin/test_bidirectional\nendef\n\n$(eval $(generic-package))` }
    ];
    const show = (f) => {
      tree.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", files[i].name === f.name));
      view.innerHTML = `
        <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 8px;"><b>Reference:</b> ${f.cite}</p>
        <div class="code-block" style="margin:0;">
          <div class="code-head"><span>${f.name}</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>${f.code.replace(/</g, "&lt;")}</code></pre>
        </div>`;
    };
    tree.innerHTML = files.map(f => `<button class="tree-btn" type="button">${f.name}</button>`).join("");
    tree.querySelectorAll("button").forEach((b, i) => { b.onclick = () => show(files[i]); });
    show(files[3]);
  },

  initTimingSim() {
    const root = document.getElementById("sim-timing");
    if (!root) return;
    const modeSel = root.querySelector("#tim-mode");
    const startBtn = root.querySelector("#tim-start");
    const stopBtn = root.querySelector("#tim-stop");
    const out = root.querySelector("#tim-out");
    let step = 0, running = false, stopPending = false, timer = null;

    const draw = (msg) => {
      const m = modeSel.value;
      const pct = Math.round((step / 512) * 100);
      const cpu = !running ? "0%" : (m === "udelay" ? "100% (Core Locked!)" : "< 1% (Scheduler Free)");
      const barCol = m === "udelay" ? "var(--err)" : (m === "usleep" ? "var(--warn)" : "var(--ok)");
      out.innerHTML = `
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-label">Steps Executed</div><div class="stat-val">${step} / 512</div></div>
          <div class="stat-card"><div class="stat-label">CPU Core Load</div><div class="stat-val" style="font-size:16px;">${cpu}</div></div>
          <div class="stat-card"><div class="stat-label">IOCTL_STEPPER_STOP</div><div class="stat-val" style="font-size:15px;">${running && m === "udelay" ? "BLOCKED!" : "Responsive"}</div></div>
        </div>
        <div class="wave-bar-wrap"><div class="wave-bar-fill" style="width:${pct}%;background:${barCol};">${pct}%</div></div>
        <p style="font-size:13px;color:var(--text-muted);margin:6px 0 0;">${msg}</p>`;
    };

    startBtn.onclick = () => {
      clearInterval(timer);
      step = 0; running = true; stopPending = false;
      const m = modeSel.value;
      draw(m === "hrtimer"
        ? "ioctl(START) returned in 5 µs! hrtimer is stepping motor asynchronously in background."
        : m === "usleep"
          ? "Running synchronous loop with usleep_range(2000, 2200): CPU sleeps cleanly between steps, but caller blocks."
          : "v4.1 udelay(2000) spinning 100% CPU! Try clicking Emergency STOP — it cannot preempt the tight delay loop!");
      timer = setInterval(() => {
        if (!document.getElementById("sim-timing")) { clearInterval(timer); return; }
        step += 32;
        if (stopPending && m !== "udelay") {
          clearInterval(timer); running = false;
          draw("Motor halted IMMEDIATELY via IOCTL_STEPPER_STOP! Coils zeroed.");
          return;
        }
        if (step >= 512) {
          step = 512; clearInterval(timer); running = false;
          draw(stopPending ? "STOP only ran AFTER all 512 busy-wait steps finished (~4.1s delay!)." : "Completed 512 steps (2048 transitions).");
          return;
        }
        draw(stopPending ? "STOP queued in user space — blocked because udelay() holds kernel syscall!" : "Stepping coils...");
      }, 160);
    };

    stopBtn.onclick = () => {
      if (!running) return;
      stopPending = true;
      if (modeSel.value === "hrtimer") {
        clearInterval(timer); running = false;
        draw("hrtimer cancelled in microseconds! Instant Emergency STOP succeeded.");
      } else if (modeSel.value === "usleep") {
        draw("Signal / stop flag waking sleeping wait immediately...");
      } else {
        draw("STOP blocked! udelay(2000) refuses to yield until step 512 finishes!");
      }
    };
    draw("Select a kernel timing mechanism and click Start 512 Steps, then test Emergency STOP mid-run.");
  },

  initOopsDetective() {
    const root = document.getElementById("sim-oops");
    if (!root) return;
    const tabs = root.querySelector("#oops-tabs");
    const view = root.querySelector("#oops-view");
    const cases = [
      {
        label: "1. Insmod -517 Trace",
        log: `[  142.881012] stepper_driver: loading out-of-tree module taints kernel.\n[  142.881405] Stepper Driver: Loading module initialization...\n[  142.881492] Stepper Driver: Major number allocated: 243\n[  142.881611] Stepper Driver: Failed to request GPIO 17, error -517\ninsmod: ERROR: could not insert module /root/stepper_driver.ko: Unknown error 517`,
        diag: "<b>Case Study CS-19:</b> Taint notice is benign for unsigned out-of-tree builds. Major 243 succeeded, then <code>gpio_request(17)</code> aborted with <code>-EPROBE_DEFER</code> (-517) because <code>pinctrl-bcm2835</code> maps pins starting at base <b>512</b>."
      },
      {
        label: "2. Sysfs Base 512",
        log: `# cat /sys/class/gpio/gpiochip*/label /sys/class/gpio/gpiochip*/base\npinctrl-bcm2835\n512\n# dmesg | grep pinctrl\n[    0.118204] pinctrl core: initialized pinctrl subsystem\n[    1.450112] pinctrl-bcm2835 3f200000.gpio: GPIO_OUT persistence: yes`,
        diag: "<b>Case Study CS-20:</b> With <code>CONFIG_DEBUG_FS</code> disabled (<code>/sys/kernel/debug/gpio</code> missing), sysfs revealed GPIO chip base <code>512</code> and confirmed BCM2836 MMIO base <code>0x3f200000</code>."
      },
      {
        label: "3. Simulated Oops: NULL Deref",
        log: `[  215.402190] Unable to handle kernel NULL pointer dereference at virtual address 00000018\n[  215.402255] PC is at stepper_init+0x94/0x140 [stepper_driver]\n[  215.402290] LR is at device_create+0x44/0x60\n[  215.402330] Process insmod (pid: 214, stack limit = 0xbe884238)`,
        diag: "<b>LDD Ch. 4 Oops Anatomy:</b> Virtual address <code>0x00000018</code> (<4 KB) indicates dereferencing a NULL struct pointer at offset +24 bytes! Program Counter (<code>PC</code>) pinpoints <code>stepper_init+0x94</code>; decode exact source line with <code>arm-linux-objdump -dS stepper_driver.ko</code>."
      },
      {
        label: "4. Syscall Trace: strace",
        log: `$ strace ./test_bidirectional\nopenat(AT_FDCWD, "/dev/stepper", O_RDWR) = 3\nioctl(3, _IOC(_IOC_WRITE, 0x73, 0x1, 0x4), 0xbefff810) = 0\nioctl(3, _IOC(_IOC_WRITE, 0x73, 0x2, 0x4), 0xbefff814) = 0\nclose(3) = 0`,
        diag: "<b>User/Kernel Boundary Verification:</b> <code>0x73</code> = ASCII <code>'s'</code> (<code>STEPPER_MAGIC</code>), <code>0x4</code> = <code>sizeof(int)</code>, and <code>0xbefff810</code> is the user stack address passed cleanly to <code>copy_from_user()</code>."
      }
    ];
    const show = (c) => {
      tabs.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", cases[i].label === c.label));
      view.innerHTML = `
        <div class="code-block" style="margin:0 0 10px;">
          <div class="code-head"><span>Kernel / Console Trace</span></div>
          <pre><code>${c.log}</code></pre>
        </div>
        <div class="callout callout-deep" style="margin:0;"><div class="callout-title">Forensic Breakdown</div><p>${c.diag}</p></div>`;
    };
    tabs.innerHTML = cases.map(c => `<button class="tab-btn" type="button">${c.label}</button>`).join("");
    tabs.querySelectorAll("button").forEach((b, i) => { b.onclick = () => show(cases[i]); });
    show(cases[0]);
  },

  initPwmIrqLab() {
    const root = document.getElementById("sim-pwmirq");
    if (!root) return;
    const pulseEl = root.querySelector("#pwm-us");
    const out = root.querySelector("#pwm-out");
    const irqBtn = root.querySelector("#irq-fire");
    const irqOut = root.querySelector("#irq-out");

    const drawPwm = () => {
      const us = Number(pulseEl.value);
      const deg = Math.round(((us - 1000) / 1000) * 180);
      const duty = ((us / 20000) * 100).toFixed(2);
      out.innerHTML = `
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-label">Pulse Width (HIGH)</div><div class="stat-val">${(us/1000).toFixed(2)} ms</div></div>
          <div class="stat-card"><div class="stat-label">50 Hz Duty Cycle</div><div class="stat-val">${duty}%</div><div class="stat-note">20.0 ms period</div></div>
          <div class="stat-card"><div class="stat-label">SG90 Servo Angle</div><div class="stat-val">${deg}°</div></div>
        </div>
        <div class="wave-bar-wrap"><div class="wave-bar-fill" style="width:${Math.max(8, (us/20000)*100*4)}%;background:var(--teal);">${us} µs HIGH</div></div>`;
    };
    pulseEl.addEventListener("input", drawPwm);
    drawPwm();

    let count = 0;
    irqBtn.onclick = () => {
      count++;
      irqOut.innerHTML = `
        <div class="callout callout-ok" style="margin:10px 0 0;">
          <div class="callout-title">Interrupt #${count} Processed (Top-Half → Bottom-Half → User Wakeup)</div>
          <p><b>t = 0 µs (Hard IRQ):</b> <code>estop_isr()</code> canceled stepper <code>hrtimer</code>, set coils = 0, returned <code>IRQ_WAKE_THREAD</code>.<br>
          <b>t = 45 µs (Threaded Bottom Half):</b> <code>estop_thread_fn()</code> debounced pin (<code>msleep(10)</code>) and called <code>wake_up_interruptible(&amp;estop_wq)</code>.<br>
          <b>t = 10 ms (User Space):</b> Blocked <code>poll()</code> returned <code>POLLIN</code> to control app.</p>
        </div>`;
    };
  },

  initDevSim() {
    const root = document.getElementById("sim-devinit");
    if (!root) return;
    const devSel = root.querySelector("#dev-mode");
    const initSel = root.querySelector("#init-mode");
    const out = root.querySelector("#devinit-out");
    const render = () => {
      const d = devSel.value;
      const ini = initSel.value;
      const devNotes = {
        static: "<b>Static Device Table:</b> No dynamic device nodes! Plugging in a USB flash drive or loading <code>stepper_driver.ko</code> will NOT create <code>/dev/sda1</code> or <code>/dev/stepper</code> unless manually baked with <code>makedev</code> or <code>mknod</code>.",
        devtmpfs: "<b>Dynamic using devtmpfs only (Defconfig Default):</b> Kernel auto-creates <code>/dev/stepper</code> inside <code>device_create()</code> / <code>misc_register()</code> and <code>/dev/sda1</code> on USB plug-in, while omitting hotplug automount scripts (requiring manual <code>ntfs-3g</code> mounting).",
        mdev: "<b>devtmpfs + BusyBox mdev:</b> Adds lightweight hotplug event handling via <code>/etc/mdev.conf</code>—can auto-mount NTFS sticks, set <code>0660</code> permissions on <code>/dev/stepper</code>, or trigger <code>modprobe</code> with almost zero size overhead.",
        eudev: "<b>devtmpfs + eudev:</b> Full desktop-grade udev daemon (required if using <code>systemd</code>). Adds larger binary footprint and rule evaluation."
      };
      const initNotes = {
        busybox: "<b>BusyBox init (Recommended, Manual Ch. 6.3):</b> Boots in ~1–2s! Reads <code>/etc/inittab</code> and executes <code>/etc/init.d/S01*</code> .. <code>S50sshd</code> .. <code>S99stepper</code> sequentially.",
        systemd: "<b>systemd:</b> Parallel socket/D-Bus activation &amp; cgroup supervision, but pulls in <code>dbus</code>, <code>udev</code>, and glibc/locale overhead—overkill for a single stepper controller."
      };
      out.innerHTML = `
        <div class="callout callout-deep" style="margin:0 0 10px;"><div class="callout-title">/dev Behavior (Manual Ch. 6.2)</div><p>${devNotes[d]}</p></div>
        <div class="callout callout-ok" style="margin:0;"><div class="callout-title">Init Behavior (Manual Ch. 6.3)</div><p>${initNotes[ini]}</p></div>`;
    };
    [devSel, initSel].forEach(el => el.addEventListener("change", render));
    render();
  },

  initAllocSim() {
    const root = document.getElementById("sim-alloc");
    if (!root) return;
    const sel = root.querySelector("#alloc-type");
    const out = root.querySelector("#alloc-out");
    const map = {
      gfp_kernel: { contig: "Yes (Physical &amp; Virtual)", sleep: "YES — Process Context Only!", ctx: "Safe inside stepper_init() / dev_ioctl()", bcm: "CPU Virt 0xC4xxxxxx ↔ ARM Phys 0x04xxxxxx", warn: "FATAL BUG if called inside hrtimer or IRQ handler ('scheduling while atomic')." },
      gfp_atomic: { contig: "Yes (Physical &amp; Virtual)", sleep: "NO — Atomic Emergency Pool", ctx: "Safe inside hrtimer &amp; Top-Half IRQ", bcm: "CPU Virt 0xC4xxxxxx ↔ ARM Phys 0x04xxxxxx", warn: "Smaller emergency page pool; always check for NULL return!" },
      vmalloc: { contig: "Virtual Only (Scattered Physical Pages)", sleep: "YES — Allocates Page Tables", ctx: "Large multi-MB buffers (e.g. motion trace)", bcm: "CPU Virt 0xF0xxxxxx ↔ Non-contiguous RAM", warn: "Cannot be passed directly to non-scatter-gather DMA hardware (LDD Ch. 7 p. 227)!" },
      dma: { contig: "Yes (Coherent / Uncached)", sleep: "Depends on GFP flag", ctx: "High-speed DMA waveform streaming to GPIO/SPI", bcm: "ARM Phys 0x08000000 ↔ VideoCore Bus 0xC8000000", warn: "Must use returned dma_addr_t bus address for hardware descriptors, never CPU virt pointer!" },
      mmap: { contig: "Pages mapped via remap_pfn_range()", sleep: "Process mmap() syscall context", ctx: "Zero-copy user-space ring buffer or MMIO", bcm: "User Virt 0x40001000 ↔ Kernel/Phys PFN", warn: "LDD 2nd Ed. wrote remap_page_range(); Linux 6.x uses remap_pfn_range(vma, addr, pfn, size, prot)!" }
    };
    const render = () => {
      const m = map[sel.value];
      out.innerHTML = `
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-label">Physical Contiguous?</div><div class="stat-val" style="font-size:15px;">${m.contig}</div></div>
          <div class="stat-card"><div class="stat-label">May Sleep?</div><div class="stat-val" style="font-size:15px;">${m.sleep}</div></div>
          <div class="stat-card"><div class="stat-label">BCM2836 Address View</div><div class="stat-val" style="font-size:13.5px;"><code>${m.bcm}</code></div></div>
        </div>
        <p style="font-size:13.5px;margin:4px 0 0;"><b>Best Use:</b> ${m.ctx} &nbsp;|&nbsp; <span style="color:var(--warn);font-weight:700;">Rule: ${m.warn}</span></p>`;
    };
    sel.addEventListener("change", render);
    render();
  },

  initSkbSim() {
    const root = document.getElementById("sim-skb");
    if (!root) return;
    const btns = root.querySelector("#skb-steps");
    const out = root.querySelector("#skb-out");
    const steps = [
      { label: "1. scp write()", head: "54 B headroom", ptr: "skb->data = [SCP payload]", desc: "<code>dev_alloc_skb()</code> reserves headroom ahead of payload so lower network layers never reallocate or copy payload bytes (LDD Ch. 14, p. 464)." },
      { label: "2. TCP Layer", head: "34 B headroom", ptr: "skb_push(20) -> [TCP :22][SCP]", desc: "TCP prepends 20-byte header (Dst Port 22, sequence number, checksum) simply by decrementing <code>skb-&gt;data</code> pointer." },
      { label: "3. IPv4 Layer", head: "14 B headroom", ptr: "skb_push(20) -> [IP .200->.150][TCP][SCP]", desc: "IP layer routes via <code>ens33</code> (192.168.0.200 → 192.168.0.150), pushing 20-byte IPv4 header." },
      { label: "4. Eth + VMnet0", head: "0 B headroom", ptr: "skb_push(14) -> [MAC][IP][TCP][SCP]", desc: "Ethernet driver pushes 14-byte MAC frame, transmits via Realtek NIC across pinned <code>VMnet0</code> bridge onto the Cat5e cable." },
      { label: "5. Pi LAN9514 Rx", head: "skb_pull() unwrap", ptr: "smsc95xx -> netif_rx() -> sshd", desc: "RPi 2's <b>SMSC LAN9514</b> USB-Ethernet chip delivers USB URB to <code>smsc95xx</code>; Linux strips headers upward via <code>skb_pull()</code> straight to <code>/usr/sbin/sshd</code>!" }
    ];
    const show = (s) => {
      btns.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", steps[i].label === s.label));
      out.innerHTML = `
        <div class="callout callout-deep" style="margin:0;">
          <div class="callout-title">${s.label} • Remaining Headroom: ${s.head}</div>
          <p><code>${s.ptr}</code></p>
          <p>${s.desc}</p>
        </div>`;
    };
    btns.innerHTML = steps.map(s => `<button class="tab-btn" type="button">${s.label}</button>`).join("");
    btns.querySelectorAll("button").forEach((b, i) => { b.onclick = () => show(steps[i]); });
    show(steps[0]);
  },

  initHardenBuilder() {
    const root = document.getElementById("sim-harden");
    if (!root) return;
    const uChk = root.querySelector("#hd-user");
    const rChk = root.querySelector("#hd-ro");
    const sChk = root.querySelector("#hd-ssh");
    const out = root.querySelector("#hd-out");
    const render = () => {
      const usersTxt = uChk.checked
        ? `# board/rpi2/users_table.txt (BR2_ROOTFS_USERS_TABLES, Manual Ch. 26)\nstepper -2 stepper -2 * /home/stepper /bin/sh gpio,dialout Stepper Operator`
        : `# Root-only mode (Phase I/II lab default — not recommended for production!)`;
      const devTxt = uChk.checked
        ? `# board/rpi2/device_table.txt (BR2_ROOTFS_DEVICE_TABLE, Manual Ch. 25)\n/dev/stepper c 0660 0 stepper - - - - -`
        : `# Default root-only /dev/stepper (0600 root:root)`;
      const sshTxt = sChk.checked
        ? `# /etc/ssh/sshd_config.d/hardened.conf\nPermitRootLogin prohibit-password\nPasswordAuthentication no\nPubkeyAuthentication yes`
        : `# Insecure password root login enabled`;
      const fsTxt = rChk.checked
        ? `# Read-Only SquashFS + dedicated writable /data (protects against sudden power pull!)\nBR2_TARGET_ROOTFS_SQUASHFS=y\n# BR2_TARGET_ROOTFS_EXT2 is not set`
        : `# RW ext4 /dev/root (120M) — requires clean 'sync' / shutdown before pulling power`;
      out.innerHTML = `
        <div class="code-block" style="margin:0;">
          <div class="code-head"><span>Generated Production Buildroot &amp; Security Configs</span><button class="copy-btn" type="button" onclick="window.COURSE_APP.copyCode(this)">Copy</button></div>
          <pre><code>${usersTxt}\n\n${devTxt}\n\n${sshTxt}\n\n${fsTxt}</code></pre>
        </div>`;
    };
    [uChk, rChk, sChk].forEach(el => el.addEventListener("change", render));
    render();
  },

  initPracticalLab() {
    const root = document.getElementById("sim-practical");
    if (!root) return;
    const tabs = root.querySelector("#prac-tabs");
    const body = root.querySelector("#prac-body");
    const cases = [
      {
        title: "Case 1: Boot Daemon Fails Only at Cold Boot",
        clue: "A student wrote <code>/etc/init.d/S30stepper_srv</code> to bind TCP port 5000 on <code>192.168.0.150</code>. Running it manually after login works, but on cold boot it logs <code>bind: Cannot assign requested address</code>.",
        opts: [
          "Rename script to S99stepper_srv so it runs after S40network configures eth0",
          "Run make clean all in Buildroot",
          "Change STEPPER_MAGIC from 's' to 'k'"
        ],
        ans: 0,
        why: "BusyBox init executes /etc/init.d/S* in strict alphabetical order (Manual Ch. 18.5). S30 ran before S40network brought up 192.168.0.150."
      },
      {
        title: "Case 2: Instant Kernel Panic After Upgrading to hrtimer",
        clue: "After moving coil stepping into an <code>hrtimer</code> callback, the student called <code>mutex_lock(&amp;st->lock)</code> and <code>kmalloc(64, GFP_KERNEL)</code> inside the timer function—triggering <code>BUG: scheduling while atomic</code>.",
        opts: [
          "Increase ext4 partition size from 120M to 256M",
          "Replace mutex with spin_lock_irqsave() and allocate any dynamic buffers with GFP_ATOMIC (or preallocate in probe())",
          "Switch VMware from Bridged to NAT"
        ],
        ans: 1,
        why: "LDD Ch. 5, 7, 9: hrtimer/IRQ handlers execute in atomic context where sleeping is illegal."
      },
      {
        title: "Case 3: Zero-Copy mmap() Shows Garbage Instead of Buffer",
        clue: "The driver allocated a kernel DMA/page buffer at virtual address <code>0xC4810000</code> and passed <code>0xC4810000 >> PAGE_SHIFT</code> directly into <code>remap_pfn_range()</code>.",
        opts: [
          "Use virt_to_phys(kbuf) >> PAGE_SHIFT (physical PFN), not kernel virtual address!",
          "Add +512 to the virtual address",
          "Use class_create(THIS_MODULE, name)"
        ],
        ans: 0,
        why: "LDD Ch. 13: remap_pfn_range() takes a physical Page Frame Number (PFN = phys_addr >> PAGE_SHIFT), not a 0xCxxxxxxx kernel virtual address!"
      },
      {
        title: "Case 4: Non-Root Operator Gets Permission Denied on /dev/stepper",
        clue: "After hardening SSH by creating user <code>stepper</code> (via <code>makeusers</code>) and disabling root SSH, running <code>./test_bidirectional</code> fails with <code>Failed to open /dev/stepper: Permission denied</code>.",
        opts: [
          "Re-enable PermitRootLogin yes",
          "Set /dev/stepper group/mode to 0660 root:stepper via mdev (/etc/mdev.conf) or udev rule since devtmpfs defaults nodes to 0600 root:root",
          "Recompile test_bidirectional with gcc instead of arm-linux-gcc"
        ],
        ans: 1,
        why: "devtmpfs creates dynamic driver nodes with 0600 root:root unless an mdev/eudev rule (or driver devnode callback) grants group 0660 access!"
      },
      {
        title: "Case 5: Ext4 Corruption After Sudden Power Pull",
        clue: "Pulling the Raspberry Pi 2 USB power cable immediately after writing logs to <code>/dev/root</code> caused fsck errors on next boot.",
        opts: [
          "Migrate rootfs to Read-Only squashfs (with separate writable /data or RAM overlay) and always run sync before power loss",
          "Use udelay(2000) instead of msleep(2)",
          "Change VMnet0 to Host-Only"
        ],
        ans: 0,
        why: "Read-write ext4 can corrupt dirty journal/metadata on sudden power loss; immutable squashfs protects the OS image."
      }
    ];
    let solved = new Set();
    const render = (ci) => {
      const c = cases[ci];
      tabs.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", i === ci));
      body.innerHTML = `
        <div class="callout callout-ai" style="margin:0 0 12px;"><div class="callout-title">${c.title} (${solved.size}/${cases.length} Solved)</div><p>${c.clue}</p></div>
        ${c.opts.map((o, oi) => `<button class="quiz-opt" type="button" data-o="${oi}">${String.fromCharCode(65 + oi)}. ${o}</button>`).join("")}
        <div id="prac-fb" style="margin-top:10px;font-size:13.5px;display:none;"></div>`;
      body.querySelectorAll(".quiz-opt").forEach(btn => {
        btn.onclick = () => {
          const oi = Number(btn.dataset.o);
          const allOpts = body.querySelectorAll(".quiz-opt");
          allOpts[c.ans].classList.add("correct");
          if (oi === c.ans) solved.add(ci);
          else btn.classList.add("wrong");
          const fb = body.querySelector("#prac-fb");
          fb.style.display = "block";
          fb.innerHTML = `<div class="callout ${oi === c.ans ? 'callout-ok' : 'callout-error'}" style="margin:0;"><div class="callout-title">${oi === c.ans ? 'Correct Diagnosis' : 'Incorrect Fix'}</div><p>${c.why}</p></div>`;
        };
      });
    };
    tabs.innerHTML = cases.map((c, i) => `<button class="tab-btn" type="button">Case ${i + 1}</button>`).join("");
    tabs.querySelectorAll("button").forEach((b, i) => { b.onclick = () => render(i); });
    render(0);
  }
};
