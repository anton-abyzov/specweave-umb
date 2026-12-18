#!/bin/bash
# usage: dl.sh <todo>; one directory per run+artifact (attempt-specific artifacts overwrite per run; the newest wins on a rerun, so only attempt 1 failures with no rerun are reliable)
while read r a n; do
  d=art/$r-$n; [ -d $d ] && continue; mkdir -p $d
  gh run download $r --repo anton-abyzov/specwithcode -n $n -D $d >/dev/null 2>&1 || echo "miss $r $n"
done < $1
