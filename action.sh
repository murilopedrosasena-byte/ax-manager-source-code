#!/system/bin/sh
STATE_FILE="/data/local/tmp/mos_state.txt"
CURRENT_STATE=$(cat $STATE_FILE 2>/dev/null)

if [ "$CURRENT_STATE" = "GAMING" ]; then NEXT_STATE="ESPORTS"
elif [ "$CURRENT_STATE" = "ESPORTS" ]; then NEXT_STATE="RESCUE"
elif [ "$CURRENT_STATE" = "RESCUE" ]; then NEXT_STATE="BATTERY"
elif [ "$CURRENT_STATE" = "BATTERY" ]; then NEXT_STATE="BALANCED"
else NEXT_STATE="GAMING"
fi

echo "================================="
echo " GOD TIER ENGINE - BY MURILO     "
echo "================================="
echo "[+] Engaging: $NEXT_STATE MODE"

if [ "$NEXT_STATE" = "GAMING" ]; then
    settings put system peak_refresh_rate 144.0; settings put system min_refresh_rate 120.0
    settings put secure refresh_rate_mode 2; settings put global game_driver_all_apps 1
    settings put global transition_animation_scale 0.5; setprop debug.hwui.renderer skiavk
    cmd thermalservice override-status 1; cmd power set-mode 0
    cmd activity start -a AxManager.TOAST -e text "🔥 GOD TIER GAMING APPLIED" >/dev/null 2>&1

elif [ "$NEXT_STATE" = "ESPORTS" ]; then
    settings put system pointer_speed 7; settings put secure multi_press_timeout 10
    settings put secure long_press_timeout 150; setprop view.touch_slop 2
    settings put global private_dns_mode hostname; settings put global private_dns_specifier 1.1.1.1.cloudflare-dns.com
    cmd activity start -a AxManager.TOAST -e text "⚡ 0-PING ESPORTS APPLIED" >/dev/null 2>&1

elif [ "$NEXT_STATE" = "RESCUE" ]; then
    settings put global transition_animation_scale 0.0; settings put global window_animation_scale 0.0
    service call SurfaceFlinger 1008 i32 1; cmd activity compact system
    echo 3 > /proc/sys/vm/drop_caches; sm fstrim
    cmd activity start -a AxManager.TOAST -e text "🚀 OLD PHONE RESCUE APPLIED" >/dev/null 2>&1

elif [ "$NEXT_STATE" = "BATTERY" ]; then
    settings put system peak_refresh_rate 60.0; settings put secure refresh_rate_mode 1
    dumpsys deviceidle force-idle; cmd power set-mode 1
    cmd activity start -a AxManager.TOAST -e text "🔋 ULTRA BATTERY APPLIED" >/dev/null 2>&1

elif [ "$NEXT_STATE" = "BALANCED" ]; then
    settings delete system peak_refresh_rate; settings put secure refresh_rate_mode 1
    settings put global game_driver_all_apps 0; setprop debug.hwui.renderer skiagl
    cmd thermalservice override-status 0; cmd power set-mode 0
    dumpsys deviceidle unforce
    cmd activity start -a AxManager.TOAST -e text "⚖️ BALANCED RESTORED" >/dev/null 2>&1
fi

echo "$NEXT_STATE" > $STATE_FILE
exit 0
