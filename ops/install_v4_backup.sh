#!/usr/bin/env bash
# Включает копию базы V4 каждые 6 часов. Запускать от root в /opt/zhidao-v4
# после выката; повторный запуск безопасен.
set -euo pipefail

repo=/opt/zhidao-v4
db=/var/lib/zhidao-v4/zhidao.db
copies=/var/lib/zhidao-v4/daily

[[ $EUID == 0 ]] || { echo 'Run as root. Nothing changed.'; exit 1; }
[[ -f "$repo/zhidao_v4/backup.py" && -f "$db" ]] || { echo 'Deploy the release first. Nothing changed.'; exit 1; }
user=$(systemctl show zhidao-v4 -p User --value)
[[ -n "$user" && "$user" != root ]] || { echo 'zhidao-v4 must run as a non-root user. Nothing changed.'; exit 1; }
install -d -m 700 -o "$user" -g "$(id -gn "$user")" "$copies"

cat > /etc/systemd/system/zhidao-v4-backup.service <<EOF
[Unit]
Description=ZHIDAO V4 database backup

[Service]
Type=oneshot
User=$user
UMask=0077
WorkingDirectory=$repo
ExecStart=$repo/.venv/bin/python -m zhidao_v4.backup --db $db --dir $copies --keep 120
EOF

cat > /etc/systemd/system/zhidao-v4-backup.timer <<'EOF'
[Unit]
Description=ZHIDAO V4 database backup every 6 hours

[Timer]
OnCalendar=*-*-* 00/6:17:00
Persistent=true

[Install]
WantedBy=timers.target
EOF

systemctl daemon-reload
systemctl enable --now zhidao-v4-backup.timer
# Первая копия сразу: ошибку лучше увидеть сейчас, а не через шесть часов.
systemctl start zhidao-v4-backup.service
ls -lh "$copies"
systemctl list-timers zhidao-v4-backup.timer --no-pager
echo 'BACKUP_OK'
