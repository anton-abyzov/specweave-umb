set -eu
node --import "$V/observe.mjs" --import tsx --input-type=module -e "const {pairs}=await import('./tests/contact/cars.ts');console.log((await pairs()).length)" > "$V/pairs.log" 2>&1 || { head -9 "$V/pairs.log"|cut -c1-175;exit 1; }
node --import "$V/observe.mjs" --import tsx tests/push.check.ts pressure > "$V/pressure.log" 2>&1 || { head -10 "$V/pressure.log"|cut -c1-175;exit 1; }
grep -c SAMPLE "$V/pairs.log";grep 'IMPACT\|UPDATES' "$V/pressure.log" |cut -c1-55
