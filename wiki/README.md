# WinterBound wiki

The player wiki, built with MkDocs Material from the pack's own source. Questbook pages, the mod list, the controls page and the host guide are **generated** by `node tools/Build-Wiki.mjs`. The guide pages in `docs/index.md` and `docs/guide/` (except `hosting.md`) are written by hand. CI runs `node tools/Build-Wiki.mjs --check`, so the committed pages always match the pack.

## Build locally

```bash
node tools/Build-Wiki.mjs            # regenerate pages after changing quests, docs/CONTROLS.md, docs/HOST-GUIDE.md or the mod audit
cd wiki
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs build --strict      # output in wiki/site/ (gitignored)
.venv/bin/mkdocs serve               # preview on http://127.0.0.1:8000
```

`requirements.in` holds the two direct pins, MkDocs 1.6.1 and Material 9.7.6. `requirements.txt` is the full frozen set. Stay on MkDocs 1.x: Material's authors say MkDocs 2.0 removes plugins and themes, and there is no migration path.

## Deploy on an Ubuntu LXC behind Nginx Proxy Manager

No domain or IP address is assumed. Substitute your own.

1. **Create the container.** Create an Ubuntu 24.04 LXC with 1 vCPU, 512 MB RAM and 4 GB disk. On Proxmox, enable `nesting=1` and `keyctl=1` so that Docker can run.
2. **Install Docker.** Use Docker Engine and the Compose plugin from Docker's apt repository.
3. **Clone and start the wiki.**

   ```bash
   git clone --branch claude/project-thread-nhqvuo https://github.com/chogothigon/winterbound.git /opt/winterbound
   cd /opt/winterbound/wiki
   docker compose up -d --build
   ```

   The wiki lives on the active development branch, `claude/project-thread-nhqvuo`. `main` intentionally stays at alpha.4 and has no wiki, so a plain clone would fail to build.

4. **Add a proxy host in Nginx Proxy Manager.**
   - Forward to `http://<lxc-address>:8080`.
   - Turn on *Block Common Exploits*.
   - Request a Let's Encrypt certificate and force SSL.
   - Websockets are not needed.
5. **Update.** Run `./deploy.sh` from `/opt/winterbound/wiki`. It defaults to `claude/project-thread-nhqvuo`; pass another branch name to deploy that instead.

The container runs Nginx as an unprivileged user with a read-only filesystem, on port 8080. TLS, the domain and access lists belong in Nginx Proxy Manager. Nothing in this folder holds a secret.

### Without Docker (native Nginx on the LXC)

The LXC then needs no nesting or keyctl.

```bash
sudo apt update && sudo apt install -y git nginx python3-venv
sudo git clone --branch claude/project-thread-nhqvuo https://github.com/chogothigon/winterbound.git /opt/winterbound
cd /opt/winterbound/wiki
sudo python3 -m venv .venv && sudo .venv/bin/pip install -r requirements.txt
sudo .venv/bin/mkdocs build --strict
sudo sed 's#root /usr/share/nginx/html;#root /opt/winterbound/wiki/site;#' nginx.conf | sudo tee /etc/nginx/sites-available/winterbound-wiki >/dev/null
sudo ln -sf /etc/nginx/sites-available/winterbound-wiki /etc/nginx/sites-enabled/winterbound-wiki
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Point the Nginx Proxy Manager proxy host at `http://<lxc-address>:8080` as above. To update: `cd /opt/winterbound && sudo git pull --ff-only && cd wiki && sudo .venv/bin/mkdocs build --strict`. Nginx serves the new `site/` at once.
