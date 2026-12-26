set -eu
dir=$V/$1
test ! -e "$dir"
mkdir "$dir"
node_modules/.bin/vite build --outDir "$dir/dist" >"$V/$1.build" 2>&1 || { tail -12 "$V/$1.build";exit 1; }
root=$PWD
(cd "$dir" && node "$root/tools/share-images.mjs") >>"$V/$1.build" 2>&1 || { tail -12 "$V/$1.build";exit 1; }
tail -1 "$V/$1.build"
