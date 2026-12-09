#!/usr/bin/env bash
# Instala a aplicação no Droplet Ubuntu 24.04 já administrado por ServerPilot.
set -euo pipefail
export LC_ALL=C
[[ $(id -u) == 0 && $(uname -m) == x86_64 ]] || { echo "Execute no console administrativo do Droplet x86_64."; exit 1; }
. /etc/os-release
[[ $ID == ubuntu && $VERSION_ID == 24.04 ]]
systemctl is-active --quiet nginx-sp
root=/opt/pssuq-lab
release=droplet-20261209.3
home_marker='Turma MESTRADO 2026/02'
dest="$root/$release"
vhost=/etc/nginx-sp/http.d/pssuq-lab.conf
domain=pssuq.org

if (( $# > 1 )) || [[ $# == 1 && $1 != --limpar-versoes-anteriores ]]; then
  echo "Uso: bash publicar-droplet.sh [--limpar-versoes-anteriores]" >&2
  exit 2
fi
exec 9>/run/pssuq-lab-publicacao.lock
flock -n 9 || { echo "Outra publicação ou limpeza do PSSUQ Lab está em andamento." >&2; exit 1; }

release_em_execucao() {
  local pid
  systemctl is-active --quiet pssuq-lab || return 1
  pid=$(systemctl show --value -p MainPID pssuq-lab) || return 1
  [[ $pid =~ ^[1-9][0-9]*$ && -f "$dest/.ready" && ! -L "$dest/.ready"
     && $(realpath -e -- "$dest") == "$dest"
     && $(systemctl show --value -p WorkingDirectory pssuq-lab) == "$dest"
     && $(readlink -e "/proc/$pid/cwd") == "$dest" ]]
}

limpar_versoes_anteriores() {
  local dir nome montagens
  release_em_execucao || { echo "O serviço precisa estar executando $dest para iniciar a limpeza." >&2; return 1; }
  curl --resolve "$domain:443:127.0.0.1" --retry 4 --retry-all-errors --max-time 15 -fsS "https://$domain/" |
    grep -F "$home_marker" >/dev/null || { echo "Falha ao verificar o HTTPS da versão em execução." >&2; return 1; }
  montagens=$(findmnt -rn -o TARGET)
  for dir in "$root"/droplet-*; do
    nome=${dir##*/}
    [[ $nome =~ ^droplet-[0-9]{8}\.[1-9][0-9]*$ && $nome != "$release" ]] || continue
    printf '%s\n' "$nome" "$release" | sort -V -C || continue
    [[ -d $dir && ! -L $dir && -f "$dir/.ready" && ! -L "$dir/.ready" ]] || continue
    [[ $(realpath -e -- "$dir") == "$dir" ]] || continue
    if awk -v dir="$dir" '$0 == dir || index($0, dir "/") == 1 { found=1 } END { exit !found }' <<<"$montagens"; then
      echo "Preservando versão com ponto de montagem: $dir"
      continue
    fi
    release_em_execucao || { echo "A versão em execução mudou. Limpeza interrompida." >&2; return 1; }
    rm -rf --one-file-system --preserve-root=all -- "$dir"
    echo "Versão anterior removida: $nome"
  done
  echo "Versão ativa confirmada em HTTPS e preservada: $dest"
}

if [[ ${1:-} == --limpar-versoes-anteriores ]]; then
  limpar_versoes_anteriores
  exit 0
fi

nginx_bin=$(command -v nginx-sp || true)
if [[ -z $nginx_bin ]]; then
  nginx_pid=$(systemctl show --value -p MainPID nginx-sp)
  nginx_bin=$(readlink -f "/proc/$nginx_pid/exe")
fi
[[ -x $nginx_bin && -d /etc/nginx-sp/http.d ]]
if [[ -e $vhost ]] && ! grep -Fqx '# Managed by PSSUQ Lab' "$vhost"; then echo "Configuração existente do domínio. Revisar antes de continuar."; exit 1; fi
if [[ ! -e $vhost ]] && "$nginx_bin" -T 2>/dev/null | grep -E '^[[:space:]]*server_name[[:space:]].*pssuq\.org([;[:space:]]|$)' >/dev/null; then echo "O domínio já tem virtual host. Revisar antes de continuar."; exit 1; fi
if [[ ! -e /etc/systemd/system/pssuq-lab.service ]] && ss -H -lnt 'sport = :3157' | grep . >/dev/null; then echo 'Porta 3157 ocupada.'; exit 1; fi
if [[ -e /etc/systemd/system/pssuq-lab.service ]] && ! grep -Fqx '# Managed by PSSUQ Lab' /etc/systemd/system/pssuq-lab.service; then echo 'Unidade preexistente. Revisar antes de continuar.'; exit 1; fi
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
if [[ ! -e "$dest/.ready" ]]; then
  url="https://github.com/castrokelly/pssuq-lab-ihc/releases/download/$release"
  curl -fsSL --retry 3 "$url/pssuq-linux-x64.tar.gz" -o "$work/pssuq-linux-x64.tar.gz"
  curl -fsSL --retry 3 "$url/pssuq-linux-x64.tar.gz.sha256" -o "$work/pssuq-linux-x64.tar.gz.sha256"
  (cd "$work" && sha256sum --check pssuq-linux-x64.tar.gz.sha256)
fi
if ! command -v psql >/dev/null || ! command -v certbot >/dev/null || ! pg_lsclusters --no-header 2>/dev/null | grep ' online ' >/dev/null; then
  export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=l
  apt-get -qq update
  apt-get -y --no-install-recommends --no-remove install postgresql certbot
fi
systemctl start postgresql
if ! id pssuqlab >/dev/null 2>&1; then useradd --system --user-group --home-dir /var/lib/pssuqlab --shell /usr/sbin/nologin pssuqlab; fi
install -d -m 0755 "$root" "$dest" /var/www/pssuq-acme
if [[ ! -e "$dest/.ready" ]]; then
  tar --no-same-owner -xzf "$work/pssuq-linux-x64.tar.gz" -C "$dest"
  "$dest/bin/node" --version
  install -d -m 0750 -o pssuqlab -g pssuqlab "$dest/.next/cache"
  touch "$dest/.ready"
fi
if [[ $(runuser -u postgres -- psql -XAtqc "SELECT count(*) FROM pg_roles WHERE rolname='pssuqlab'") == 0 ]]; then runuser -u postgres -- createuser pssuqlab; fi
if [[ $(runuser -u postgres -- psql -XAtqc "SELECT count(*) FROM pg_database WHERE datname='pssuqlab'") == 0 ]]; then runuser -u postgres -- createdb --owner=pssuqlab pssuqlab; fi
runuser -u pssuqlab -- psql -XAtqc 'SELECT current_user' -d pssuqlab
cat > /etc/systemd/system/pssuq-lab.service <<UNIT
# Managed by PSSUQ Lab
[Unit]
Description=PSSUQ Lab
After=postgresql.service network.target
[Service]
User=pssuqlab
Group=pssuqlab
WorkingDirectory=$dest
Environment=NODE_ENV=production
Environment=NEXT_TELEMETRY_DISABLED=1
Environment="DATABASE_URL=postgresql:///pssuqlab?host=/var/run/postgresql&user=pssuqlab"
ExecStartPre=$dest/bin/node scripts/db.mjs apply
ExecStart=$dest/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3157
MemoryMax=384M
Restart=on-failure
RestartSec=10
NoNewPrivileges=true
PrivateTmp=true
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable pssuq-lab
systemctl restart pssuq-lab
for i in {1..20}; do if curl -fsS http://127.0.0.1:3157/ -o /dev/null; then break; fi; sleep 2; done
curl -fsS http://127.0.0.1:3157/ | grep -F "$home_marker" >/dev/null
proxy='proxy_pass http://127.0.0.1:3157; proxy_http_version 1.1; proxy_set_header Host $host; proxy_set_header X-Forwarded-Host $host; proxy_set_header X-Forwarded-Proto $scheme; proxy_set_header X-Forwarded-For $remote_addr;'
write_vhost() {
  echo '# Managed by PSSUQ Lab'
  echo 'server { listen 80; server_name pssuq.org www.pssuq.org; location ^~ /.well-known/acme-challenge/ { root /var/www/pssuq-acme; }'
  if [[ -s /etc/letsencrypt/live/pssuq.org/fullchain.pem && -s /etc/letsencrypt/live/pssuq.org/privkey.pem ]]; then
    echo 'location / { return 301 https://pssuq.org$request_uri; } }'
    echo 'server { listen 443 ssl; server_name pssuq.org; ssl_certificate /etc/letsencrypt/live/pssuq.org/fullchain.pem; ssl_certificate_key /etc/letsencrypt/live/pssuq.org/privkey.pem;'
    echo "location ^~ /sessao/ { access_log off; add_header Referrer-Policy no-referrer always; $proxy }"
    echo "location / { $proxy } }"
    echo 'server { listen 443 ssl; server_name www.pssuq.org; ssl_certificate /etc/letsencrypt/live/pssuq.org/fullchain.pem; ssl_certificate_key /etc/letsencrypt/live/pssuq.org/privkey.pem; return 301 https://pssuq.org$request_uri; }'
  else
    echo 'location / { return 503; } }'
  fi
}
reload_vhost() {
  if [[ -e $vhost ]]; then cp "$vhost" "$work/previous"; fi
  write_vhost > "$work/site"
  install -m 0644 "$work/site" "$vhost"
  if ! "$nginx_bin" -t; then
    if [[ -e $work/previous ]]; then cp "$work/previous" "$vhost"; else unlink "$vhost"; fi
    exit 1
  fi
  "$nginx_bin" -s reload
}
reload_vhost
probe="pssuq-$(date +%s)-$$"
install -d /var/www/pssuq-acme/.well-known/acme-challenge
printf '%s\n' "$probe" > "$work/acme-probe"
install -m 0644 "$work/acme-probe" "/var/www/pssuq-acme/.well-known/acme-challenge/$probe"
result=$(curl --resolve "$domain:80:127.0.0.1" -fsS --max-time 10 "http://$domain/.well-known/acme-challenge/$probe" || true)
unlink "/var/www/pssuq-acme/.well-known/acme-challenge/$probe"
if [[ "$result" != "$probe" ]]; then
  echo "A rota de validação do certificado não respondeu no Nginx do Droplet."
  exit 2
fi
certbot certonly --webroot -w /var/www/pssuq-acme --cert-name "$domain" -d "$domain" -d "www.$domain" --expand --non-interactive --agree-tos --register-unsafely-without-email --keep-until-expiring
reload_vhost
install -d /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\n[ "$RENEWED_LINEAGE" != /etc/letsencrypt/live/pssuq.org ] || "%s" -s reload\n' "$nginx_bin" > /etc/letsencrypt/renewal-hooks/deploy/pssuq-lab
chmod 0755 /etc/letsencrypt/renewal-hooks/deploy/pssuq-lab
limpar_versoes_anteriores
