#!/bin/sh
# Auth server smoke check. Usage: ./smoke.sh [base_url]   (default http://localhost:4001)
B=${1:-http://localhost:4001}
U="smoke$(date +%s)"
fail=0
check() { # name expected_status body_must_not_contain curl-args...
    name=$1 want=$2 deny=$3; shift 3
    out=$(curl -s -m 5 -w '\n%{http_code}' -H 'Content-Type: application/json' "$@")
    code=$(printf '%s' "$out" | tail -n1); body=$(printf '%s' "$out" | sed '$d')
    if [ "$code" = "$want" ] && ! printf '%s' "$body" | grep -q "$deny"; then echo "PASS $name ($code)"; else echo "FAIL $name (got $code)"; fail=1; fi
}
check register        201 '"password"' -X POST "$B/register" -d "{\"username\":\"$U\",\"email\":\"$U@example.com\",\"password\":\"pass1234\"}"
check register-dup    409 '"password"' -X POST "$B/register" -d "{\"username\":\"$U\",\"email\":\"$U@example.com\",\"password\":\"pass1234\"}"
check register-empty  400 '"password"' -X POST "$B/register" -d '{}'
check login-ok        200 '"password"' -X POST "$B/login" -d "{\"username\":\"$U\",\"password\":\"pass1234\"}"
check login-badpass   401 '"password"' -X POST "$B/login" -d "{\"username\":\"$U\",\"password\":\"wrong\"}"
check login-nouser    401 '"password"' -X POST "$B/login" -d '{"username":"no-such-user","password":"wrong"}'
check login-empty     400 '"password"' -X POST "$B/login" -d '{}'
check refresh-none    401 '"password"' -X POST "$B/refresh" -d '{}'
check refresh-bad     403 '"password"' -X POST "$B/refresh" -d '{"token":"not-a-jwt"}'
a=$(curl -s -m 5 -H 'Content-Type: application/json' -X POST "$B/login" -d '{"username":"no-such-user","password":"x"}')
b=$(curl -s -m 5 -H 'Content-Type: application/json' -X POST "$B/login" -d "{\"username\":\"$U\",\"password\":\"x\"}")
[ "$a" = "$b" ] && echo "PASS same-error-message" || { echo "FAIL same-error-message"; fail=1; }
exit $fail
