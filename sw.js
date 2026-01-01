<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>CSK Automobile | Portal</title>
    <link rel="manifest" href="manifest.json">
    <meta name="theme-color" content="#3b82f6">
    
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #0f172a; color: #f1f5f9; }
        .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.1); }
        .input-box { background: #1e293b; border: 1px solid #334155; padding: 14px; border-radius: 12px; width: 100%; color: white; }
        .btn-action { background: linear-gradient(135deg, #2563eb, #1d4ed8); transition: all 0.3s ease; }
    </style>
</head>
<body class="min-h-screen flex items-center justify-center p-4">

    <div id="loginSection" class="w-full max-w-md glass-panel p-8 rounded-3xl shadow-2xl">
        <h1 class="text-3xl font-extrabold text-center text-white mb-6">CSK <span class="text-blue-500">AUTO</span></h1>
        <div class="space-y-4">
            <input type="email" id="email" class="input-box" placeholder="Email">
            <input type="password" id="password" class="input-box" placeholder="Password">
            <button onclick="handleLogin()" class="w-full btn-action py-4 rounded-xl font-bold">LOGIN</button>
            <button id="installBtn" class="hidden w-full border border-blue-500 text-blue-400 py-2 rounded-xl text-xs mt-4">INSTALL APP</button>
        </div>
    </div>

    <div id="staffPortal" class="hidden w-full max-w-xl glass-panel p-6 rounded-3xl">
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-xl font-bold">Service Intake</h2>
            <button onclick="location.reload()" class="text-red-400 text-xs">LOGOUT</button>
        </div>
        <form id="serviceForm" class="space-y-4">
            <input type="text" id="staffName" required class="input-box" placeholder="Staff Name">
            <input type="text" id="custName" required class="input-box" placeholder="Customer Name">
            <input type="tel" id="custMobile" required class="input-box" placeholder="Mobile Number">
            <input type="text" id="vehName" required class="input-box" placeholder="Vehicle Model (e.g. Toyota Swift)">
            <textarea id="jobType" required class="input-box h-24" placeholder="Job Description"></textarea>
            <button type="submit" class="w-full btn-action py-4 rounded-xl font-bold">SUBMIT ENTRY</button>
        </form>
    </div>

    <div id="adminPortal" class="hidden w-full max-w-6xl glass-panel p-6 rounded-3xl overflow-hidden">
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-xl font-bold">Workshop Logs</h2>
            <button onclick="location.reload()" class="bg-slate-800 px-4 py-2 rounded-full text-xs">EXIT</button>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
                <thead>
                    <tr class="text-slate-400 border-b border-slate-700">
                        <th class="p-3">Time</th><th class="p-3">Staff</th><th class="p-3">Customer</th><th class="p-3">Vehicle</th><th class="p-3">Job</th>
                    </tr>
                </thead>
                <tbody id="logTableBody"></tbody>
            </table>
        </div>
    </div>

    <script>
        // PWA REGISTRATION
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js');
        }

        // Install Trigger Logic
        let deferredPrompt;
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            document.getElementById('installBtn').classList.remove('hidden');
        });

        document.getElementById('installBtn').addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    document.getElementById('installBtn').classList.add('hidden');
                }
            }
        });

        // THING SPEAK CONFIG
        const WRITE_KEY = "4O0DCGKT97BGC14D";
        const READ_KEY = "J83FYIKFCPJY2K57";
        const CHANNEL_ID = "3217030";

        function handleLogin() {
            const e = document.getElementById('email').value;
            const p = document.getElementById('password').value;
            if(e === 'staff@cskautomobile.com' && p === 'staff@123') showPortal('staffPortal');
            else if(e === 'admin@cskautomobile.com' && p === 'admin@7010099085') { showPortal('adminPortal'); fetchLogs(); }
            else alert("Invalid login");
        }

        function showPortal(id) {
            document.getElementById('loginSection').classList.add('hidden');
            document.getElementById(id).classList.remove('hidden');
        }

        document.getElementById('serviceForm').onsubmit = async (e) => {
            e.preventDefault();
            const url = `https://api.thingspeak.com/update?api_key=${WRITE_KEY}&field1=${document.getElementById('custName').value}&field2=${document.getElementById('custMobile').value}&field3=${document.getElementById('vehName').value}&field4=${document.getElementById('jobType').value}&field5=${document.getElementById('staffName').value}`;
            await fetch(url);
            alert("Saved!");
            document.getElementById('serviceForm').reset();
        };

        async function fetchLogs() {
            const res = await fetch(`https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds.json?api_key=${READ_KEY}`);
            const data = await res.json();
            document.getElementById('logTableBody').innerHTML = data.feeds.reverse().map(f => `
                <tr class="border-b border-slate-800">
                    <td class="p-3 text-xs text-slate-500">${new Date(f.created_at).toLocaleString()}</td>
                    <td class="p-3 font-bold">${f.field5 || ''}</td>
                    <td class="p-3">${f.field1 || ''}</td>
                    <td class="p-3 text-blue-400">${f.field3 || ''}</td>
                    <td class="p-3 text-slate-300">${f.field4 || ''}</td>
                </tr>
            `).join('');
        }
    </script>
</body>
</html>