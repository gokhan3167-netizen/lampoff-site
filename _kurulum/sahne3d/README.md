# 3D görüntüleyici

`assets/sahne3d.js`, `sahne3d-kaynak.mjs` dosyasının three.js 0.187.0 ile paketlenmiş hâlidir (three.js MIT lisanslı, lisans notu dosyanın sonunda).
Kaynağı değiştirince yeniden paketleyin:

    npm i three@0.187.0 esbuild@0.24
    npx esbuild _kurulum/sahne3d/sahne3d-kaynak.mjs --bundle --minify --format=esm --legal-comments=eof --outfile=assets/sahne3d.js

Model metre biriminde ve Y ekseni yukarı olmalı (sitedeki Dönüştürücü'nün GLB çıktısı böyle).
