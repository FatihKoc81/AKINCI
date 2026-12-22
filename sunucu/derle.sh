#!/bin/sh
# Worker'ı üretir: worker.js (on yeni dünya) ve eski.js (eski üç dünyanın kodu)
cd "$(dirname "$0")" && { echo 'import { DurableObject } from "cloudflare:workers"; import eski from "./eski.js";'; cat ../www/js/motor.js ../www/js/mantik.js ../www/js/cihan.js dunya.js; } > worker.js && cat ../www/js/mantik.js ../www/js/cihan.js worker-govde.js > eski.js && echo "worker.js ve eski.js hazır"
