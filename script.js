// استيراد مكتبة PeerJS (سنضيف رابطها في الـ HTML لاحقاً)
// هذا الكود يربط اسم اللاعب في ماينكرافت بمعرف الاتصال (ID)
const urlParams = new URLSearchParams(window.location.search);
const playerName = urlParams.get('name') || "Player_" + Math.floor(Math.random() * 1000);

const statusElement = document.getElementById('status');
const startBtn = document.getElementById('startBtn');

// إنشاء اتصال PeerJS
const peer = new Peer(playerName, {
    host: '0.0.0.0', // يمكنك استخدام سيرفر PeerJS المجاني الافتراضي
    secure: true,
    port: 443
});

let localStream;

// 1. طلب الوصول للميكروفون
startBtn.addEventListener('click', async () => {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        statusElement.innerText = "الميكروفون يعمل - متصل باسم: " + playerName;
        startBtn.style.display = "none";
        
        // الاستماع للمكالمات القادمة من الأصدقاء
        peer.on('call', (call) => {
            call.answer(localStream); // الرد بالميكروفون الخاص بنا
            call.on('stream', (remoteStream) => {
                playRemoteStream(remoteStream);
            });
        });

    } catch (err) {
        console.error("فشل الوصول للميكروفون:", err);
        alert("يرجى السماح بالوصول للميكروفون!");
    }
});

// 2. وظيفة لتشغيل صوت الصديق
function playRemoteStream(stream) {
    const audio = document.createElement('audio');
    audio.srcObject = stream;
    audio.autoplay = true;
    document.getElementById('players-list').appendChild(audio);
}

// 3. الربط التلقائي (عندما يفتح صديقك الرابط، يتصل بك)
peer.on('open', (id) => {
    console.log('معرف الاتصال الخاص بك هو: ' + id);
});