set -e
esbuild dist/tower.js --bundle --minify --target=es2020 --legal-comments=inline --outfile=dist/paris-live.js
sed -i 's/[[:blank:]]*$//' dist/paris-live.js
