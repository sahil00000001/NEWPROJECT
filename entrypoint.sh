#!/bin/sh

# Create config.json file with environment variables
cat <<EOF > /app/dist/config.json
{
  "apiUrl": "${API_URL}",
  "appName": "${APP_NAME}",
  "environment": "${ENVIRONMENT}",
  "ticketURL": "${TICKET_URL}",
  "ticketURLV1": "${TICKET_URLV1}",
  "assetURL": "${ASSET_URL}",
  "assetLiveViewUrlV2": "${ASSET_LIVE_VIEW_URLV2}",
  "assetLiveViewUrl": "${ASSET_LIVE_VIEW_URL}",
  "otpLogin": "${OTPLOGIN}",
  "ssoLogin": "${SSOLOGIN}"
  
}
EOF

echo "config.json created successfully"

# Execute the main command
exec "$@"