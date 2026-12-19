# Deploying play2d.win

The laptop (or VPS) pulls from GitHub. Nothing is ever unzipped by hand.

## One-time setup on the machine that serves the site

    cd ~/Downloads/storm-island-mp
    git init
    git remote add origin git@github.com:<you>/play2d.git
    git fetch origin
    git checkout -t origin/main -f          # -f because local files already exist
    pm2 restart storm-island

`config.json` and `data/` are in .gitignore, so they are never overwritten by a
pull and never uploaded. They stay on the server only.

## Auto-pull every 5 minutes

    crontab -e

add:

    */5 * * * * cd ~/Downloads/storm-island-mp && /usr/bin/git pull -q && /usr/bin/pm2 restart storm-island >/dev/null 2>&1

## Rolling back a bad deploy

    cd ~/Downloads/storm-island-mp
    git log --oneline -5
    git reset --hard HEAD~1     # or a specific commit
    pm2 restart storm-island

The cron will try to pull forward again within 5 minutes, so to stay on an old
commit, comment the cron line out first.

## Keeping the laptop from sleeping

    sudo sed -i 's/^#\?HandleLidSwitch=.*/HandleLidSwitch=ignore/' /etc/systemd/logind.conf
    sudo systemctl restart systemd-logind
