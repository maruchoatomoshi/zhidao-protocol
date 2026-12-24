# Копии базы V4

Копия снимается каждые 6 часов и хранится 30 дней в
`/var/lib/zhidao-v4/daily`. В копии есть данные детей: никуда её не
пересылайте через мессенджеры.

Включить (один раз, после выката), от root:

```bash
cd /opt/zhidao-v4 && bash ops/install_v4_backup.sh
```

Проверить, что копии идут:

```bash
ls -lht /var/lib/zhidao-v4/daily | head -5
```

Копии лежат на том же сервере: от поломки самого сервера они не спасут.
Раз в несколько дней скачивайте свежий файл на свой компьютер:

```bash
scp root@АДРЕС_СЕРВЕРА:/var/lib/zhidao-v4/daily/ИМЯ_ФАЙЛА .
```

## Восстановить

Всё, что сделано в приложении после выбранной копии, пропадёт.

```bash
cd /opt/zhidao-v4
systemctl stop zhidao-v4-bot zhidao-v4
U=$(systemctl show zhidao-v4 -p User --value)
sudo -u "$U" .venv/bin/python -m zhidao_v4.backup --db /var/lib/zhidao-v4/zhidao.db --restore /var/lib/zhidao-v4/daily/ИМЯ_ФАЙЛА --yes
systemctl start zhidao-v4 zhidao-v4-bot
```

Прежняя база не удаляется: она переименовывается в
`zhidao.db.before-restore-<время>`.
