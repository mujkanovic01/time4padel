#!/bin/bash
# Build this frontend and publish it to the Time4Padel website bucket.
# Usage: AWS_PROFILE=yourprofile ./deploy.sh
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

STAGE=${TIME4PADEL_STAGE:-dev}
# The app lives in us-east-1, whatever region the AWS profile defaults to.
export AWS_REGION=${TIME4PADEL_REGION:-us-east-1}
export AWS_DEFAULT_REGION=$AWS_REGION

get_export() {
  local value
  value=$(aws cloudformation list-exports \
    --query "Exports[?Name=='$1'].Value" \
    --output text)
  if [[ -z "$value" || "$value" == "None" ]]; then
    echo "Could not find the AWS export '$1' in $AWS_REGION." >&2
    return 1
  fi
  echo "$value"
}

BUCKET=$(get_export "Time4padel-FrontendBucket-$STAGE")
DIST_ID=$(get_export "Time4padel-FrontendDistributionId-$STAGE")
PUBLIC_URL=$(get_export "Time4padel-FrontendPublicUrl-$STAGE")
API_URL=$(get_export "Time4padel-ViteApiBase-$STAGE")

echo "Stage:        $STAGE"
echo "Region:       $AWS_REGION"
echo "Bucket:       $BUCKET"
echo "Distribution: $DIST_ID"
echo "API base:     $API_URL"

VITE_API_BASE="$API_URL" npm run build

# The live site uses the API. Refuse to replace it with a build that doesn't.
if ! grep -rqF "$API_URL" dist/; then
  echo "Stopped: this build never uses the API ($API_URL), so publishing it" >&2
  echo "would replace the live site with a sample-data version. Nothing was uploaded." >&2
  exit 1
fi

aws s3 sync dist/ "s3://$BUCKET" --delete
# Browsers must check for a new index.html on every visit.
aws s3 cp dist/index.html "s3://$BUCKET/index.html" --cache-control no-cache
aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*"

echo "Done — $PUBLIC_URL"
