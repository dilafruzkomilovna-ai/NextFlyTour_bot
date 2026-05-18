# Server bilan ishlash — qo'llanma

## Server haqida asosiy ma'lumot

| Parametr | Qiymat |
|----------|--------|
| **Provayder** | webname.uz (Arsenal D) — VMmanager |
| **Server ID** | 620 |
| **Hostname** | nextflyuz |
| **IP manzil** | `95.46.96.206` |
| **Domen** | nextfly.uz |
| **OS** | AlmaLinux 10.1 (Heliotrope Lion) |
| **vCPU** | 2 |
| **RAM** | 6 GB |
| **Disk** | 10 GB |
| **SSH port** | 22 (standart) |
| **Holat** | Active, toza Alma Linux (faqat tizim yangilangan) |

---

## Browser panellari

- **VPS boshqaruv (yoqish/o'chirish, VNC)**: https://vps.webspace.uz
- **Domen va DNS**: https://webname.uz (Arsenal D paneli)
- **Email serveri** (qachon kerak bo'lsa): webname.uz panelida "Хостинг" bo'limi

---

## SSH bilan ulanish

### Asosiy ulanish (parolsiz)

SSH kalit allaqachon serverga yuklangan, parol kerak emas:

```bash
ssh root@95.46.96.206
```

Birinchi marta `yes` deb javob bering host fingerprint uchun. Keyingilarda darhol ulanadi.

### Agar SSH kalit ishlamasa (yangi kompyuter va hokazo)

Mac'ingizda SSH kalit yarating va serverga ko'chiring:

```bash
# 1. Kalit yaratish (agar yo'q bo'lsa)
ssh-keygen -t ed25519 -C "your@email.com"

# 2. Kalitni serverga ko'chirish (parol bilan bir marta)
ssh-copy-id root@95.46.96.206

# 3. Endi parolsiz ulanish
ssh root@95.46.96.206
```

### Parol bilan ulanish (zaxira variant)

Agar SSH kalit ishlamasa, parol bilan:

```bash
ssh root@95.46.96.206
# Parol so'raganda — VMmanager panelida o'zgartirgan parolingizni kiriting
```

Parol `/Users/macbook/nextfly-server-info.txt` faylida saqlangan (chmod 600, faqat siz o'qiy olasiz).

---

## SSH config — qisqa nom bilan ulanish (ixtiyoriy)

Har safar IP yozmaslik uchun `~/.ssh/config` ga qo'shing:

```bash
# Mac'da terminal'da:
cat >> ~/.ssh/config <<'EOF'

Host nextfly
    HostName 95.46.96.206
    User root
    IdentityFile ~/.ssh/id_ed25519

EOF

chmod 600 ~/.ssh/config
```

Endi shunchaki:

```bash
ssh nextfly
```

---

## Tezkor komandalar (foydali)

### Server holatini ko'rish

```bash
ssh root@95.46.96.206 'df -h /; free -h; uptime'
```

- `df -h /` — disk joyi
- `free -h` — RAM holati
- `uptime` — server qancha vaqtdan beri ishlayapti

### Faylni serverga yuklash

```bash
scp local-fayl.txt root@95.46.96.206:/root/
```

Papka yuklash uchun `-r`:

```bash
scp -r mahalliy-papka root@95.46.96.206:/var/www/
```

### Serverdan faylni olish

```bash
scp root@95.46.96.206:/var/log/messages ./
```

### Server'dagi narsani local kompyuterda ochish (tunnel)

Agar server'da biror xizmat (masalan port 3000'da ishlayotgan app) bo'lsa, uni local browser'da ochish uchun:

```bash
ssh -L 3000:localhost:3000 root@95.46.96.206
```

Keyin browser'da: `http://localhost:3000`

Adminer/DB GUI uchun ham xuddi shunday — port 8080 / 9001 va h.k.

### Server'ni qayta yuklash

```bash
ssh root@95.46.96.206 'reboot'
```

⚠️ Bu komanda darhol qayta yuklaydi. Avval saytni "maintenance" rejimga o'tkazing.

---

## Server'da paket o'rnatish (AlmaLinux 10)

AlmaLinux RHEL'ga asoslangan, paket menejeri **`dnf`** (Ubuntu'dagi `apt` o'rniga).

```bash
ssh root@95.46.96.206

# Paket qidirish
dnf search <nom>

# O'rnatish
dnf install -y <paket-nomi>

# Olib tashlash
dnf remove -y <paket-nomi>

# Tizim yangilash
dnf update -y
```

### Foydali paketlar (kerak bo'lsa)

```bash
dnf install -y git curl wget unzip htop nano vim
```

---

## Firewall (firewalld)

Hozir faqat **SSH** (22) ochiq. Web sayt uchun 80/443'ni ochish kerak bo'ladi:

```bash
ssh root@95.46.96.206

# Hozirgi ochiq xizmatlarni ko'rish
firewall-cmd --list-services

# HTTP va HTTPS ochish
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --reload

# Maxsus port ochish
firewall-cmd --permanent --add-port=3000/tcp
firewall-cmd --reload

# Yopish
firewall-cmd --permanent --remove-service=http
firewall-cmd --reload
```

---

## SELinux

AlmaLinux'da SELinux yoqilgan. Ba'zi paketlar SELinux sozlamasi talab qiladi. Tekshirish:

```bash
ssh root@95.46.96.206 'getenforce'
```

Agar **Enforcing** chiqsa va biror servis SELinux'dan shikoyat qilsa:

```bash
# Audit loglarini ko'rish
ausearch -m AVC -ts recent | tail -20

# Vaqtinchalik permissive (tekshirish uchun)
setenforce 0

# Doimiy o'chirish (TAVSIYA QILMAYDI, faqat zaruratda):
# /etc/selinux/config faylida SELINUX=permissive
```

---

## Root parolni o'zgartirish

```bash
ssh root@95.46.96.206
passwd
# Yangi parol kiriting (2 marta)
```

⚠️ Parolni o'zgartirgandan keyin `nextfly-server-info.txt`'ni ham yangilang.

---

## Yangi user yaratish (xavfsizlik tavsiyasi)

Production uchun **root** o'rniga alohida user bilan ishlash xavfsizroq:

```bash
ssh root@95.46.96.206

# 1. User yaratish
useradd -m -s /bin/bash deployer
passwd deployer  # parol o'rnating

# 2. Sudo huquqi berish
usermod -aG wheel deployer

# 3. SSH kalitni ko'chirish
mkdir -p /home/deployer/.ssh
cp /root/.ssh/authorized_keys /home/deployer/.ssh/
chown -R deployer:deployer /home/deployer/.ssh
chmod 700 /home/deployer/.ssh
chmod 600 /home/deployer/.ssh/authorized_keys

# 4. Endi tekshiring
exit
ssh deployer@95.46.96.206
sudo whoami  # "root" chiqishi kerak
```

Keyin (ixtiyoriy) root SSH'ni o'chirish — `/etc/ssh/sshd_config`:
```
PermitRootLogin no
```
va `systemctl restart sshd`.

---

## DNS holati (nextfly.uz)

Nameserverlar webname.uz'da:
- `dns1.webspace.uz`
- `dns2.webspace.uz`
- `dns3.webspace.uz`
- `dns4.webspace.uz`

DNS yozuvlari (https://webname.uz panelida boshqariladi):

| Yozuv | Tur | Qiymat |
|-------|-----|--------|
| `nextfly.uz` | A | `95.46.96.206` |
| `www.nextfly.uz` | CNAME | `nextfly.uz` |
| `nextfly.uz` | MX | `0 nextfly.uz` |
| `mail.nextfly.uz` | CNAME | `nextfly.uz` |
| `ftp.nextfly.uz` | CNAME | `nextfly.uz` |

DNS tekshirish:

```bash
dig nextfly.uz +short      # IP chiqishi kerak
dig NS nextfly.uz +short   # 4 ta DNS server chiqishi kerak
```

---

## Server holatini tashqaridan tekshirish

```bash
# Ping
ping -c 3 95.46.96.206

# 80/443 portlar ochiqmi?
nc -zv 95.46.96.206 80
nc -zv 95.46.96.206 443

# SSH ulanish vaqti
time ssh root@95.46.96.206 'echo ok'
```

---

## Muammolar uchun

### "Permission denied (publickey)"
SSH kalit topilmadi. Kalit yarating va `ssh-copy-id` bilan ko'chiring.

### "Connection refused"
Server o'chgan yoki SSH xizmati ishlamayapti. VMmanager'dan tekshiring.

### "Connection timed out"
Tarmoq muammosi yoki firewall SSH'ni bloklayapti. VMmanager'dan VNC bilan kirib tekshiring.

### Disk to'lib qoldi
```bash
ssh root@95.46.96.206 'df -h; du -sh /* 2>/dev/null | sort -h | tail -10'
```
Eng ko'p joy yegan papkalarni ko'rasiz. Loglarni tozalash:
```bash
journalctl --vacuum-time=7d
```

### Server sekin yoki yiqilgan
```bash
ssh root@95.46.96.206 'top -bn1 | head -20; free -h; uptime'
```

VMmanager'dan ham CPU/RAM grafiklarini ko'rishingiz mumkin.

---

## VNC orqali kirish (SSH ishlamasa)

Agar SSH umuman ishlamasa (firewall xato sozlandi, va h.k.):

1. https://vps.webspace.uz ga kiring
2. `nextflyuz #620` qatorida **VNC** tugmasini bosing
3. Browser ichida server konsoli ochiladi
4. Root login va parol kiriting

Bu yerdan SSH config'ni tuzating yoki firewall qoidalarini o'chiring.

---

## Eslatma — fayl manzillari

- **Bu yo'riqnoma**: `/Users/macbook/nextfly/SERVER.md`
- **Server parol va sirlar**: `/Users/macbook/nextfly-server-info.txt` (chmod 600)
- **SSH kalitlar**: `~/.ssh/id_ed25519` (private) va `~/.ssh/id_ed25519.pub` (public)
- **Eski loyiha (NextFly Demo)**: `/Users/macbook/nextfly-demo`
