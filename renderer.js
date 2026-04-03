// Inisialisasi suara
const successSound = new Audio('wow.mp3'); 

// Atur volume agar tidak terlalu kaget (0.0 sampai 1.0)
successSound.volume = 0.5;


document.addEventListener('DOMContentLoaded', () => {
    const calendarGrid = document.getElementById('calendarGrid');
    const monthDisplay = document.getElementById('monthDisplay');
    const currentDateEl = document.getElementById('currentDate');
    const taskList = document.getElementById('taskList');
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');

    let currentViewDate = new Date(); // Bulan yang sedang dilihat di kalender
    let selectedDate = new Date();    // Tanggal yang dipilih pengguna

    function initCalendar() {
        calendarGrid.innerHTML = '';
        const year = currentViewDate.getFullYear();
        const month = currentViewDate.getMonth();

        monthDisplay.innerText = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(currentViewDate);

        // Cari hari pertama dan jumlah hari dalam bulan ini
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Tambahkan kotak kosong untuk hari sebelum tanggal 1
        for (let i = 0; i < firstDay; i++) {
            const emptyDiv = document.createElement('div');
            calendarGrid.appendChild(emptyDiv);
        }

        // Buat angka tanggal 1 sampai akhir bulan
        for (let day = 1; day <= daysInMonth; day++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.innerText = day;

            // Tandai jika hari ini
            const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
            if (isToday) dayEl.classList.add('today');

            // Tandai jika sedang dipilih
            if (selectedDate.toDateString() === new Date(year, month, day).toDateString()) {
                dayEl.classList.add('active');
            }

            dayEl.onclick = () => {
                selectedDate = new Date(year, month, day);
                updateUI();
            };
            calendarGrid.appendChild(dayEl);
        }
    }

    function updateUI() {
        const options = { weekday: 'long', day: 'numeric', month: 'long' };
        currentDateEl.innerText = selectedDate.toLocaleDateString('id-ID', options);
        initCalendar();
        renderTasks();
    }

    function getStorageKey() {
        return `jadwal-${selectedDate.getFullYear()}-${selectedDate.getMonth() + 1}-${selectedDate.getDate()}`;
    }

    function renderTasks() {
        const tasks = JSON.parse(localStorage.getItem(getStorageKey())) || [];
        taskList.innerHTML = '';
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = 'task-item';
            li.innerHTML = `
    <div class="task-content ${task.completed ? 'completed' : ''}" onclick="toggleComplete(${index})">
        <div class="checkbox"></div>
        <span>${task.text}</span>
    </div>
    <div class="actions">
        <button class="edit-btn" onclick="editTask(${index})"><i class="fa-solid fa-pen"></i></button>
        <button class="delete-btn" onclick="deleteTask(${index})"><i class="fa-solid fa-trash"></i></button>
    </div>
`;
            taskList.appendChild(li);
        });
        updateProgress(tasks);
    }

    // Navigasi Bulan
    document.getElementById('prevMonth').onclick = () => {
        currentViewDate.setMonth(currentViewDate.getMonth() - 1);
        initCalendar();
    };
    document.getElementById('nextMonth').onclick = () => {
        currentViewDate.setMonth(currentViewDate.getMonth() + 1);
        initCalendar();
    };

    // Tombol Tambah
    addBtn.onclick = () => {
        const text = taskInput.value.trim();
        if (text) {
            const key = getStorageKey();
            let tasks = JSON.parse(localStorage.getItem(key)) || [];
            tasks.push({ text: text, completed: false });
            localStorage.setItem(key, JSON.stringify(tasks));
            taskInput.value = '';
            renderTasks();
        }
    };

    window.toggleComplete = (index) => {
    const key = getStorageKey();
    let tasks = JSON.parse(localStorage.getItem(key));
    
    // Ubah status selesai
    tasks[index].completed = !tasks[index].completed;
    
    // EFEK SUARA: Putar suara HANYA jika status berubah jadi "Selesai" (true)
    if (tasks[index].completed) {
        successSound.currentTime = 0; // Reset durasi ke awal agar bisa diputar berkali-kali dengan cepat
        successSound.play().catch(err => console.log("Gagal putar suara:", err));
    }

    localStorage.setItem(key, JSON.stringify(tasks));
    renderTasks();
};

    window.deleteTask = (index) => {
        const key = getStorageKey();
        let tasks = JSON.parse(localStorage.getItem(key));
        tasks.splice(index, 1);
        localStorage.setItem(key, JSON.stringify(tasks));
        renderTasks();
    };

    window.editTask = (index) => {
    const key = getStorageKey();
    let tasks = JSON.parse(localStorage.getItem(key)) || [];
    
    // Kita gunakan input utama sebagai tempat edit agar tidak perlu prompt() yang error tadi
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    
    // Masukkan teks lama ke input
    taskInput.value = tasks[index].text;
    taskInput.focus();
    
    // Ubah tombol Tambah jadi Simpan
    const originalBtnHTML = addBtn.innerHTML;
    addBtn.innerHTML = '<i class="fa-solid fa-check"></i> Simpan';
    
    // Simpan perubahan saat tombol diklik
    addBtn.onclick = () => {
        const updatedText = taskInput.value.trim();
        if (updatedText) {
            tasks[index].text = updatedText;
            localStorage.setItem(key, JSON.stringify(tasks));
            
            // Kembalikan tombol ke fungsi Tambah semula
            addBtn.innerHTML = originalBtnHTML;
            taskInput.value = '';
            
            // Pasang kembali fungsi tambah normal
            setupAddButton(); 
            renderTasks();
        }
    };
};

// Buat fungsi pembantu untuk mengembalikan logika tombol tambah
function setupAddButton() {
    addBtn.onclick = () => {
        const text = taskInput.value.trim();
        if (text) {
            const key = getStorageKey();
            let tasks = JSON.parse(localStorage.getItem(key)) || [];
            tasks.push({ text: text, completed: false });
            localStorage.setItem(key, JSON.stringify(tasks));
            taskInput.value = '';
            renderTasks();
        }
    };
}

    function updateProgress(tasks) {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
        document.getElementById('dailyProgress').style.width = `${percent}%`;
        document.getElementById('dailyText').innerText = `${percent}%`;
    }

    // Jalankan awal
    updateUI();
});




document.getElementById('exportBtn').onclick = () => {
    console.log("Tombol ekspor diklik..."); // Log untuk cek di Console

    const fromDateVal = document.getElementById('exportFrom').value;
    const toDateVal = document.getElementById('exportTo').value;

    if (!fromDateVal || !toDateVal) {
        alert("Pilih tanggal 'Dari' dan 'Sampai' dulu ya!");
        return;
    }

    const start = new Date(fromDateVal);
    const end = new Date(toDateVal);
    const printArea = document.getElementById('printArea');
    
    let htmlContent = `
        <div style="padding: 40px;">
            <h1 style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px;">
                LAPORAN JADWAL HARIAN
            </h1>
    `;

    let foundData = false;
    let currentLoop = new Date(start);

    while (currentLoop <= end) {
        const y = currentLoop.getFullYear();
        const m = currentLoop.getMonth() + 1;
        const d = currentLoop.getDate();
        const key = `jadwal-${y}-${m}-${d}`; 

        const tasks = JSON.parse(localStorage.getItem(key)) || [];
        
        if (tasks.length > 0) {
            foundData = true;
            const dateStr = currentLoop.toLocaleDateString('id-ID', { 
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
            });

            htmlContent += `
                <div style="margin-top: 20px;">
                    <h3 style="background: #f0f0f0; padding: 5px;">${dateStr}</h3>
                    <ul style="list-style-type: square; padding-left: 20px;">
                        ${tasks.map(t => `
                            <li style="margin: 8px 0;">
                                <strong>[${t.completed ? 'SELESAI' : 'BELUM'}]</strong> ${t.text}
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }
        currentLoop.setDate(currentLoop.getDate() + 1);
    }

    htmlContent += `</div>`;

    if (foundData) {
        console.log("Data ditemukan, menyiapkan jendela print...");
        printArea.innerHTML = htmlContent;
        
        // Jeda 500ms untuk memastikan DOM sudah terisi
        setTimeout(() => {
            window.print();
        }, 500);
    } else {
        console.log("Data kosong untuk rentang tanggal tersebut.");
        alert("Waduh, tidak ada jadwal di rentang tanggal itu. Coba cek lagi ya!");
    }
};




// Fungsi untuk memunculkan notifikasi Windows
function kirimNotifikasi(pesan) {
    // Cek apakah fitur notifikasi didukung
    if (!("Notification" in window)) {
        console.log("Browser ini tidak mendukung notifikasi.");
        return;
    }

    // Minta izin jika belum diizinkan
    if (Notification.permission === "granted") {
        new Notification("Pengingat Jadwal", {
            body: pesan,
            icon: "icon.png" // Opsional: jika kamu punya file icon
        });
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                kirimNotifikasi(pesan);
            }
        });
    }
}

// Fitur Pengingat Otomatis (Setiap jam 08:00 pagi misalnya)
// Atau kita buat tombol "Ingatkan Saya" untuk tes
window.testNotif = () => {
    kirimNotifikasi("Semangat! Kamu punya jadwal yang belum selesai hari ini.");
};