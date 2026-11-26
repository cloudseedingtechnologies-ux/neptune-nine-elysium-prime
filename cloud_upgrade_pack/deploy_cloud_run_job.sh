#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}"
REGION="${REGION:-us-central1}"
REPOSITORY="${REPOSITORY:-constellation}"
IMAGE="${IMAGE:-constellation-upgrade-runner}"
SERVICE_ACCOUNT="${SERVICE_ACCOUNT:-constellation-runner@$PROJECT_ID.iam.gserviceaccount.com}"
TAG="${TAG:-manual}"

IMAGE_URI="$REGION-docker.pkg.dev/$PROJECT_ID/$REPOSITORY/$IMAGE:$TAG"

echo "Building $IMAGE_URI"
gcloud artifacts repositories describe "$REPOSITORY" --location "$REGION" >/dev/null 2>&1 || \
  gcloud artifacts repositories create "$REPOSITORY" --repository-format=docker --location="$REGION"

gcloud builds submit --tag "$IMAGE_URI" .

echo "Creating/updating Cloud Run job"
gcloud run jobs describe constellation-crew-upgrade --region "$REGION" >/dev/null 2>&1 && \
  gcloud run jobs update constellation-crew-upgrade \
    --image "$IMAGE_URI" \
    --region "$REGION" \
    --service-account "$SERVICE_ACCOUNT" \
    --set-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT_ID,GOOGLE_CLOUD_REGION=$REGION,CONSTELLATION_BACKEND=cloud-run-job" || \
  gcloud run jobs create constellation-crew-upgrade \
    --image "$IMAGE_URI" \
    --region "$REGION" \
    --service-account "$SERVICE_ACCOUNT" \
    --set-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT_ID,GOOGLE_CLOUD_REGION=$REGION,CONSTELLATION_BACKEND=cloud-run-job"

echo "Execute with:"
echo "gcloud run jobs execute constellation-crew-upgrade --region $REGION --wait --args='--all,--out,/tmp/manifest.json'"
