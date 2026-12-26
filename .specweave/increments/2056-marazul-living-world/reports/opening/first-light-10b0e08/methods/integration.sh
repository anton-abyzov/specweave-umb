set -eu
echo "candidate $(git rev-parse HEAD)"
for commit in bf1956e b750f7d ca94452 a39a90e b8a9483 7cd9b14 286b39d c4c10af 183fbec c7ce835 11f16e3 befbbd8 f600f89 b07f2a0 5340e01 0cd189a ffda709 aaf13f2 122f2b6 d9081b5 7ea96ea; do
 git merge-base --is-ancestor "$commit" HEAD
 git log -1 --format='ancestor %H %s' "$commit"
done
for kind in people vehicles; do
 git diff --exit-code --quiet 7ea96ea HEAD -- "public/models/$kind"
 echo "$kind tree matches earlier integration $(git rev-parse HEAD:public/models/$kind)"
 git ls-tree -r --name-only HEAD -- "public/models/$kind/" |grep -c '\.glb$'
done
git diff --exit-code --quiet 7ea96ea HEAD -- public
echo "public tree matches 7ea96ea $(git rev-parse HEAD:public)"
echo "All changed paths from 7ea96ea"
git diff --name-status 7ea96ea HEAD
