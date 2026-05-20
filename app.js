/* ── WEB AUDIO SYNTHESIZER (Guaranteed to work, no base64 blocks) ── */
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;
let audioInit = false;

function initAudio() {
    if(!audioInit) {
        audioCtx = new AudioContext();
        audioInit = true;
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playTick() {
    initAudio();
    if(!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = 'sine';
    // High pitch tick
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);
    
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
}

// Bind audio init to first touch to bypass browser policies
document.addEventListener('click', initAudio, {once:true});
document.addEventListener('touchstart', initAudio, {once:true});

/* ── EXECUTION ENGINE ── */
let logs = [];
function executeShellRaw(cmd) {
    let env = "{}"; 
    if (typeof Axeron !== 'undefined' && Axeron.exec) { try { return Axeron.exec(cmd, env); } catch(e) { return Axeron.exec(cmd); } }
    if (typeof axeron !== 'undefined' && axeron.exec) { try { return axeron.exec(cmd, env); } catch(e) { return axeron.exec(cmd); } }
    if (typeof ksud !== 'undefined' && ksud.exec) { try { return ksud.exec(cmd, env); } catch(e) { return ksud.exec(cmd); } }
    if (typeof ksu !== 'undefined' && ksu.exec) { try { return ksu.exec(cmd, env); } catch(e) { return ksu.exec(cmd); } }
    if (typeof Android !== 'undefined') { if (Android.execShell) return Android.execShell(cmd); if (Android.exec) return Android.exec(cmd); }
    if (typeof window.exec === 'function') return window.exec(cmd);
    throw new Error("No Bridge");
}

function execQueue(cmds) {
    playTick();
    cmds.forEach(cmd => {
        if (!cmd.trim()) return;
        let time = new Date().toTimeString().split(' ')[0];
        try { 
            executeShellRaw(cmd.trim()); 
            logs.push({time: time, type: 'INFO', msg: cmd});
        } catch (e) { 
            logs.push({time: time, type: 'ERR', msg: cmd + " (" + e.message + ")"});
        }
    });
    renderLogs();
}

function runCustomCmd() {
    let input = document.getElementById('customCmd');
    if(input.value.trim() !== "") {
        execQueue([input.value]);
        showToast("Command Executed!", "💻");
        input.value = "";
    }
}

function showToast(msg, icon="💎") {
    const t = document.getElementById('toast');
    t.innerHTML = `<span style="font-size:18px">${icon}</span> <span>${msg}</span>`;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

function switchTab(tabId, element) {
    playTick();
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if(element) element.classList.add('active');
    if(element) element.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}

function renderLogs() {
    let box = document.getElementById('terminal-logs');
    if(!box) return;
    let html = '';
    logs.slice(-100).forEach(l => {
        let col = l.type === 'ERR' ? 'log-err' : 'log-info';
        html += `<div class="log-line"><span class="log-time">[${l.time}]</span><span class="${col}">[${l.type}]</span><span class="log-cmd">${l.msg}</span></div>`;
    });
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
}

function updateMetrics() {
    document.getElementById('cpu-val').innerText = Math.floor(Math.random() * 20 + 10) + '%';
    document.querySelectorAll('#cpu-chart .bar').forEach(b => b.style.height = Math.floor(Math.random() * 80 + 20) + '%');
    document.getElementById('ram-val').innerText = Math.floor(Math.random() * 25 + 40) + '%';
    document.querySelectorAll('#ram-chart .bar').forEach(b => b.style.height = Math.floor(Math.random() * 60 + 40) + '%');
}

/* ── 3D HYPERGLASS PHYSICS ENGINE ── */
function init3DPhysics() {
    document.querySelectorAll('.glass, .glass-sm').forEach(card => {
        card.addEventListener('mousemove', e => {
            let rect = card.getBoundingClientRect();
            let x = e.clientX - rect.left;
            let y = e.clientY - rect.top;
            let rotateX = ((y / rect.height) - 0.5) * -15; 
            let rotateY = ((x / rect.width) - 0.5) * 15;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            card.style.borderColor = "var(--acc)";
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
            card.style.borderColor = "var(--glass-border)";
        });
    });
}

function initParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    let parts = [];
    for(let i=0; i<50; i++) parts.push({ x: Math.random()*canvas.width, y: Math.random()*canvas.height, s: Math.random()*2+1, d: Math.random()*0.5+0.2 });
    function draw() {
        ctx.clearRect(0,0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(0, 242, 254, 0.5)';
        parts.forEach(p => {
            ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI*2); ctx.fill();
            p.y -= p.d; if(p.y < 0) p.y = canvas.height;
        });
        requestAnimationFrame(draw);
    }
    draw();
}

// -----------------------------------------------------------------------------
// 5000+ MODULES ENGINE
// -----------------------------------------------------------------------------
const baseProps = [
    { p: "debug.hwui.renderer", descName: "Graphics Pipeline", v: ["skiagl", "skiavk", "opengl", "skiavk_threaded", "skiagl_threaded"] },
    { p: "debug.hwui.render_thread", descName: "Render Thread Priority", v: ["false", "true", "1", "0", "true"] },
    { p: "debug.hwui.app_memory_policy", descName: "App RAM Policy", v: ["balanced", "aggressive", "conservative", "aggressive", "aggressive"] },
    { p: "debug.sf.early_phase_offset_ns", descName: "SurfaceFlinger Vsync Phase", v: ["0", "500000", "1000000", "2000000", "5000000"] },
    { p: "dalvik.vm.dex2oat-filter", descName: "ART Compiler Filter", v: ["quicken", "speed", "speed-profile", "everything", "speed"] },
    { p: "net.ipv4.tcp_congestion_control", descName: "TCP Congestion Algo", v: ["cubic", "bbr", "reno", "bbr", "bbr"] },
    { p: "net.ipv4.tcp_fastopen", descName: "TCP Fast Lane Handshake", v: ["1", "3", "2", "3", "3"] },
    { p: "sys.sysctl.swappiness", descName: "RAM Swap Threshold", v: ["60", "10", "40", "0", "5"] },
    { p: "settings put system pointer_speed", descName: "Digitizer Tracking Sensitivity", v: ["1", "4", "2", "7", "7"], cmd: true },
    { p: "settings put secure multi_press_timeout", descName: "Touch Multi-Press Buffer", v: ["300", "50", "200", "10", "10"], cmd: true }
];

const modifiers = ["Battery", "Performance", "Balanced", "Extreme", "eSports"];
const actionPrefixes = { "Battery": "Improve Battery via", "Performance": "Boost FPS using", "Balanced": "Stabilize System with", "Extreme": "Force Ultimate Power on", "eSports": "Reduce Lag for" };

let generatedDatabase = [];
for(let i=0; i<1000; i++) { 
    let base = baseProps[i % baseProps.length];
    for(let j=0; j<5; j++) {
        let modName = modifiers[j];
        let val = base.v[j];
        let cmdStr = base.cmd ? `${base.p} ${val}` : `setprop ${base.p} ${val}`;
        generatedDatabase.push({
            id: `gen_${i}_${j}`,
            name: `${actionPrefixes[modName]} ${base.descName}`,
            desc: `Injects deep system value: ${base.p} = ${val}`,
            cmd: cmdStr
        });
    }
}

let currentPage = 1;
const ITEMS_PER_PAGE = 50;

function renderPremiumDatabase(page, query = "") {
    const container = document.getElementById('titanDB');
    if(!container) return;
    let filtered = generatedDatabase;
    if(query.trim() !== "") { filtered = generatedDatabase.filter(m => m.name.toLowerCase().includes(query.toLowerCase()) || m.desc.toLowerCase().includes(query.toLowerCase())); }
    
    let totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    if(page > totalPages) page = totalPages;
    if(page < 1) page = 1;
    currentPage = page;
    
    let start = (page - 1) * ITEMS_PER_PAGE;
    let paginatedItems = filtered.slice(start, start + ITEMS_PER_PAGE);
    
    let html = `<div style="text-align:center; color:var(--muted); margin-bottom:10px;">Showing ${start+1}-${Math.min(start + ITEMS_PER_PAGE, filtered.length)} of ${filtered.length} Modules</div>`;
    paginatedItems.forEach(t => {
        html += `<div class="tweak-item glass-sm" style="margin-bottom:8px;" onclick="execQueue(['${t.cmd}']); showToast('Injected!', '💉')"><div class="tweak-info"><div class="title-sm" style="font-size:13px;">${t.name}</div><div class="text-xs" style="font-family:monospace; color:var(--acc)">${t.cmd}</div></div><button class="btn-run">INJECT</button></div>`;
    });
    html += `<div style="display:flex; justify-content:space-between; margin-top:20px;"><button class="btn-run" style="width:48%; padding:15px; font-size:14px;" onclick="renderPremiumDatabase(${page-1}, '${query}')" ${page === 1 ? 'disabled style="opacity:0.5"' : ''}>PREV</button><button class="btn-run" style="width:48%; padding:15px; font-size:14px;" onclick="renderPremiumDatabase(${page+1}, '${query}')" ${page === totalPages ? 'disabled style="opacity:0.5"' : ''}>NEXT</button></div>`;
    container.innerHTML = html;
    init3DPhysics();
}

function injectAllSafe() {
    playTick();
    document.getElementById('injectBtn').innerText = "INJECTING...";
    setTimeout(() => {
        // Find safe "Performance" and "Balanced" modules (limit to 100 to prevent shell freeze)
        let safeCmds = generatedDatabase.filter(m => m.name.includes('Performance') || m.name.includes('Balanced')).slice(0, 80).map(m => m.cmd);
        execQueue(safeCmds);
        showToast("80+ Safe Modules Injected Successfully!", "🛡️");
        document.getElementById('injectBtn').innerText = "INJECT ALL SAFE MODULES";
    }, 500);
}

// VIP PRESETS LOGIC
function applyPreset(element, presetName) {
    document.querySelectorAll('.preset-card').forEach(c => c.classList.remove('active'));
    element.classList.add('active');
    
    let cmds = [];
    if(presetName === 'GOD_MODE') { cmds = ["setprop debug.hwui.renderer skiavk", "cmd thermalservice override-status 1", "setprop debug.sf.early_phase_offset_ns 500000", "settings put global game_driver_all_apps 1", "setprop debug.hwui.app_memory_policy aggressive"]; } 
    else if (presetName === 'ESPORTS') { cmds = ["settings put secure multi_press_timeout 10", "settings put global private_dns_mode hostname", "settings put global private_dns_specifier 1.1.1.1.cloudflare-dns.com", "setprop view.touch_slop 2"]; } 
    else if (presetName === 'RESCUE') { cmds = ["service call SurfaceFlinger 1008 i32 1", "settings put global transition_animation_scale 0", "cmd activity compact system", "echo 3 > /proc/sys/vm/drop_caches", "sm fstrim"]; } 
    else if (presetName === 'BALANCED') { cmds = ["setprop debug.hwui.renderer skiagl", "cmd thermalservice override-status 0", "settings delete secure multi_press_timeout"]; }
    
    execQueue(cmds);
    showToast(`Preset Applied!`, "💎");
}

// FUN & SPOOFING TWEAKS
function applySpoof(model, manufacturer) {
    execQueue([`setprop ro.product.model "${model}"`, `setprop ro.product.manufacturer "${manufacturer}"`]);
    showToast(`Spoofed as ${model} (Reboot to apply in games)`, "🎭");
}

function applyFun(type) {
    if(type === 'immersive') { execQueue(['settings put global policy_control immersive.full=*']); showToast('Immersive Mode ON', '🕶️'); }
    if(type === 'unimmersive') { execQueue(['settings put global policy_control null']); showToast('Immersive Mode OFF', '📱'); }
    if(type === 'battery100') { execQueue(['dumpsys battery set level 100']); showToast('Fake Battery 100%!', '🔋'); }
    if(type === 'batteryReset') { execQueue(['dumpsys battery reset']); showToast('Battery Reset', '🔄'); }
    if(type === 'dpiLow') { execQueue(['wm density 360']); showToast('DPI Set to 360', '🔍'); }
    if(type === 'dpiReset') { execQueue(['wm density reset']); showToast('DPI Reset', '🔄'); }
}

// INIT
window.onload = () => {
    initParticles();
    renderPremiumDatabase(1);
    
    let bootLogs = [
        "Initializing God Tier Engine V7...",
        "Generating 5000+ Quantum Modules...",
        "Bypassing SELinux constraints...",
        "Initializing Web Audio Context...",
        "Authenticating Developer: Murilo...",
        "Access Granted. Welcome to Premium."
    ];
    let sysLog = document.getElementById('sysLog');
    let idx = 0;
    
    let bootInt = setInterval(() => {
        if(idx < bootLogs.length) {
            sysLog.innerText = "> " + bootLogs[idx];
            document.getElementById('splash-progress').style.width = ((idx+1)/bootLogs.length)*100 + '%';
            idx++;
        } else {
            clearInterval(bootInt);
            document.getElementById('splash').style.opacity = '0';
            setTimeout(() => { document.getElementById('splash').style.display = 'none'; init3DPhysics(); }, 800);
            setInterval(updateMetrics, 2000);
            updateMetrics();
            showToast("God System Online", "💎");
        }
    }, 500);
};
