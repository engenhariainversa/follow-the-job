#!/bin/bash
# Publica os hostnames do Follow the Job no túnel "jarvis" e cria os CNAMEs na zona soupedrogoiano.dev,
# pela API da Cloudflare. Roda no jarvis, uma vez (idempotente). Credenciais SÓ do servidor, nunca do repo:
#   /mnt/hd2tb/proxy/cloudflare.env      CF_ACCOUNT_ID, CF_API_TOKEN, CF_TUNNEL_ID (configuração do túnel)
#   /mnt/hd2tb/proxy/cloudflare-dns.env  CF_DNS_TOKEN (DNS das zonas)
# Faz backup da configuração do túnel em /mnt/hd2tb/proxy/tunnel-config-backups antes de alterar.
set -euo pipefail
ZONE=soupedrogoiano.dev
HOSTS="follow-the-job follow-the-job-app follow-the-job-cms follow-the-job-landing"
SERVICE=http://proxy-nginx:80
set -a; . /mnt/hd2tb/proxy/cloudflare.env; . /mnt/hd2tb/proxy/cloudflare-dns.env; set +a
API=https://api.cloudflare.com/client/v4
cfg_url="$API/accounts/$CF_ACCOUNT_ID/cfd_tunnel/$CF_TUNNEL_ID/configurations"

cfg=$(curl -sf -H "Authorization: Bearer $CF_API_TOKEN" "$cfg_url")
ver=$(jq -r '.result.version' <<<"$cfg")
mkdir -p /mnt/hd2tb/proxy/tunnel-config-backups
jq '.result' <<<"$cfg" > "/mnt/hd2tb/proxy/tunnel-config-backups/jarvis-v$ver-$(date +%Y%m%d%H%M%S).json"

fqdns=$(for h in $HOSTS; do printf '%s.%s\n' "$h" "$ZONE"; done | jq -R . | jq -s .)
new=$(jq --argjson hosts "$fqdns" --arg svc "$SERVICE" '
  .result.config as $c
  | ($c.ingress | map(select(.hostname != null and (.hostname as $h | $hosts | index($h) | not)))) as $keep
  | ($c.ingress | map(select(.hostname == null))) as $catchall
  | {config: ($c + {ingress: ($keep + ($hosts | map({hostname: ., service: $svc, originRequest: {}})) + $catchall)})}
' <<<"$cfg")
curl -sf -X PUT -H "Authorization: Bearer $CF_API_TOKEN" -H 'content-type: application/json' \
  --data "$new" "$cfg_url" | jq -r '"tunnel config v\(.result.version) ok=\(.success)"'

zone_id=$(curl -sf -H "Authorization: Bearer $CF_DNS_TOKEN" "$API/zones?name=$ZONE" | jq -r '.result[0].id')
for h in $HOSTS; do
  name="$h.$ZONE"
  existing=$(curl -sf -H "Authorization: Bearer $CF_DNS_TOKEN" "$API/zones/$zone_id/dns_records?name=$name" | jq -r '.result[0].id // empty')
  body=$(jq -n --arg n "$name" --arg c "$CF_TUNNEL_ID.cfargotunnel.com" '{type:"CNAME",name:$n,content:$c,proxied:true}')
  if [ -n "$existing" ]; then
    curl -sf -X PUT -H "Authorization: Bearer $CF_DNS_TOKEN" -H 'content-type: application/json' \
      --data "$body" "$API/zones/$zone_id/dns_records/$existing" | jq -r --arg n "$name" '"\($n): updated=\(.success)"'
  else
    curl -sf -X POST -H "Authorization: Bearer $CF_DNS_TOKEN" -H 'content-type: application/json' \
      --data "$body" "$API/zones/$zone_id/dns_records" | jq -r --arg n "$name" '"\($n): created=\(.success)"'
  fi
done
