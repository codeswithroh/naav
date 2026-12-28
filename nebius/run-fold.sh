#!/usr/bin/env bash
set -euo pipefail

FOLD="${1:?fold number}"
BUCKET="${NAAV_BUCKET:?bucket name}"
IMAGE="${NAAV_IMAGE:-pytorch/pytorch:2.9.1-cuda12.8-cudnn9-runtime}"
REPO="${NAAV_REPO:-https://github.com/codeswithroh/naav}"

STEPS="apt-get update -qq && apt-get install -yqq git \
&& git clone --depth 1 $REPO /naav \
&& pip install -q '/naav/reader[gpu]' \
&& python -m naav_reader.train --folds /naav/data/folds.json --fold $FOLD --out /out/fold-$FOLD \
&& python -m naav_reader.read --folds /naav/data/folds.json --fold $FOLD --adapter /out/fold-$FOLD/adapter --out /out/fold-$FOLD/readings.json"

nebius ai job create \
  --name "naav-fold-$FOLD" \
  --image "$IMAGE" \
  --gpu l40s:1 \
  --timeout 6h \
  --volume "$BUCKET:/out:rw" \
  --container-command bash \
  --args "-c \"$STEPS\"" \
  ${NAAV_DRY_RUN:+--dry-run}
