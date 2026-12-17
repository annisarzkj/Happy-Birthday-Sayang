const pages = document.querySelectorAll(".page");

const instrumental = document.getElementById("instrumental");
const vocalSong = document.getElementById("vocalSong");

const codeForm = document.getElementById("codeForm");
const secretCode = document.getElementById("secretCode");
const codeMessage = document.getElementById("codeMessage");

let unlocked = false;

const INSTRUMENTAL_START = 87; // 1 menit 27 detik
const VOCAL_START = 102;       // 1 menit 42 detik

// MENGATUR POSISI MUSIK
function setAudioTime(audio, seconds) {
    return new Promise((resolve, reject) => {
        if (audio.readyState >= 1) {
            audio.currentTime = seconds;
            resolve();
            return;
        }

        const handleLoaded = () => {
            audio.currentTime = seconds;
            resolve();
        };

        audio.addEventListener("loadedmetadata", handleLoaded, { once: true });
        audio.addEventListener("error", reject, { once: true });
        audio.load();
    });
}

// MEMUTAR MUSIK DARI POSISI TERTENTU
async function playFrom(audio, seconds) {
    try {
        await setAudioTime(audio, seconds);
        await audio.play();
    } catch (error) {
        console.log("Musik tidak dapat diputar:", error);
    }
}

// INSTRUMENTAL MENGULANG DARI 1:27
instrumental.addEventListener("ended", async () => {
    const musicRoom = document.getElementById("page8");

    if (unlocked && !musicRoom.classList.contains("active")) {
        await playFrom(instrumental, INSTRUMENTAL_START);
    }
});

// PINDAH HALAMAN
async function showPage(pageId) {
    pages.forEach(page => {
        page.classList.remove("active");
    });

    const targetPage = document.getElementById(pageId);

    if (targetPage) {
        targetPage.classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // MASUK KE MUSIC ROOM
    if (pageId === "page8") {
        instrumental.pause();
        vocalSong.pause();

        await playFrom(vocalSong, VOCAL_START);

    } else {
        // KELUAR DARI MUSIC ROOM
        vocalSong.pause();

        if (unlocked) {
            // Jika instrumental sudah selesai saat berada di Music Room,
            // mulai kembali dari posisi 1:27.
            if (
                instrumental.duration &&
                instrumental.currentTime >= instrumental.duration - 0.5
            ) {
                await setAudioTime(instrumental, INSTRUMENTAL_START);
            }

            if (instrumental.paused) {
                instrumental.play().catch(error => {
                    console.log("Instrumental belum bisa diputar:", error);
                });
            }
        }
    }
}

// TOMBOL NAVIGASI
document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.next);
    });
});

// CEK KODE RAHASIA
codeForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const enteredCode = secretCode.value.trim();

    if (enteredCode === "1812") {
        unlocked = true;

        codeMessage.textContent = "Yay! You unlocked it! ♡";
        codeMessage.style.color = "#8c9d77";

        instrumental.volume = 0.45;

        // INSTRUMENTAL MULAI DARI 1:27
        await playFrom(instrumental, INSTRUMENTAL_START);

        setTimeout(() => {
            showPage("page2");
            secretCode.value = "";
        }, 800);

    } else {
        codeMessage.textContent = "Oops! Wrong code. Try again ♡";

        const card = document.querySelector(".lock-card");
        card.classList.remove("shake");

        void card.offsetWidth;
        card.classList.add("shake");

        secretCode.value = "";
        secretCode.focus();
    }
});

// JIKA LAGU VOKAL DIPUTAR, INSTRUMENTAL BERHENTI
vocalSong.addEventListener("play", () => {
    instrumental.pause();
});

// HALAMAN AWAL
showPage("page1");