#!/bin/sh
# Worker dosyasını üretir: ortak mantık + sunucu gövdesi
cd "$(dirname "$0")" && cat ../www/js/mantik.js worker-govde.js > worker.js && echo "worker.js hazır"
