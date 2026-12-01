/**
 * BISPOS Quiz Engine (100% Client-Side, Tanpa Database)
 * Mendukung tipe soal: 'radio', 'checkbox', 'short_text', 'textarea'
 */
function initQuiz(containerId, config) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const { title, questions } = config;
  let currentStep = -1; // -1 = halaman pembuka (Start)
  const userAnswers = {};

  function render() {
    // 1. Halaman Pembuka (Start)
    if (currentStep === -1) {
      container.innerHTML = `
        <div class="quiz-box" style="text-align: center;">
          <h3 style="font-family: var(--font-heading); font-size: 1.8rem; margin-bottom: 12px;">
            ${title}
          </h3>
          <p style="color: var(--text-body); margin-bottom: 24px;">
            Total ${questions.length} bagian soal. Klik tombol di bawah untuk mulai mengerjakan.
          </p>
          <button type="button" class="btn" id="${containerId}-start">Mulai Kuis</button>
        </div>
      `;

      document.getElementById(`${containerId}-start`).addEventListener("click", () => {
        currentStep = 0;
        render();
      });
      return;
    }

    // 2. Halaman Hasil (Finish)
    if (currentStep >= questions.length) {
      renderResult();
      return;
    }

    // 3. Halaman Soal Aktif
    const q = questions[currentStep];
    const saved = userAnswers[currentStep];
    const isLast = currentStep === questions.length - 1;

    let inputHTML = "";

    if (q.type === "radio") {
      inputHTML = `<div class="quiz-options">` +
        q.options.map((opt, idx) => `
          <label class="quiz-option">
            <input type="radio" name="q_${currentStep}" value="${idx}" ${saved === idx ? "checked" : ""}>
            <span>${opt}</span>
          </label>
        `).join("") +
      `</div>`;
    } else if (q.type === "checkbox") {
      const checkedList = Array.isArray(saved) ? saved : [];
      inputHTML = `<div class="quiz-options">` +
        q.options.map((opt, idx) => `
          <label class="quiz-option">
            <input type="checkbox" name="q_${currentStep}" value="${idx}" ${checkedList.includes(idx) ? "checked" : ""}>
            <span>${opt}</span>
          </label>
        `).join("") +
      `</div>`;
    } else if (q.type === "short_text") {
      inputHTML = `
        <input type="text" class="quiz-input" id="input_${currentStep}"
               placeholder="${q.placeholder || "Ketik jawabanmu di sini..."}"
               value="${saved || ""}" autocomplete="off">
      `;
    } else if (q.type === "textarea") {
      inputHTML = `
        <textarea class="quiz-input" id="input_${currentStep}"
                  placeholder="${q.placeholder || "Tulis jawaban esai kamu di sini..."}">${saved || ""}</textarea>
      `;
    }

    const imageHTML = q.image
      ? `<img src="${q.image}" alt="Gambar Soal ${currentStep + 1}">`
      : "";

    container.innerHTML = `
      <div class="quiz-box">
        <div class="quiz-header">
          <span>${title}</span>
          <span>${currentStep + 1} / ${questions.length}</span>
        </div>

        <div class="quiz-question">
          <div>${q.question}</div>
          ${imageHTML}
        </div>

        ${inputHTML}

        <div class="quiz-actions">
          ${currentStep > 0 ? `<button type="button" class="btn btn-secondary" id="${containerId}-prev">Sebelumnya</button>` : ""}
          <button type="button" class="btn" id="${containerId}-next">
            ${isLast ? "Lihat Hasil" : "Selanjutnya"}
          </button>
        </div>
      </div>
    `;

    // Event Listener Tombol Prev & Next
    const prevBtn = document.getElementById(`${containerId}-prev`);
    const nextBtn = document.getElementById(`${containerId}-next`);

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        saveCurrentAnswer();
        currentStep--;
        render();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        saveCurrentAnswer();
        currentStep++;
        render();
      });
    }
  }

  function saveCurrentAnswer() {
    const q = questions[currentStep];
    if (!q) return;

    if (q.type === "radio") {
      const selected = container.querySelector(`input[name="q_${currentStep}"]:checked`);
      userAnswers[currentStep] = selected ? parseInt(selected.value, 10) : null;
    } else if (q.type === "checkbox") {
      const checked = Array.from(container.querySelectorAll(`input[name="q_${currentStep}"]:checked`))
        .map((el) => parseInt(el.value, 10));
      userAnswers[currentStep] = checked;
    } else if (q.type === "short_text" || q.type === "textarea") {
      const input = document.getElementById(`input_${currentStep}`);
      userAnswers[currentStep] = input ? input.value.trim() : "";
    }
  }

  function renderResult() {
    let totalGraded = 0;
    let totalCorrect = 0;
    let studentName = "";
    const essaySummary = [];
    const reviewItems = [];

    questions.forEach((q, idx) => {
      const ans = userAnswers[idx];

      // Tangkap nama siswa jika ada field short_text
      if (q.type === "short_text") {
        studentName = ans || "-";
        return;
      }

      // Kumpulkan jawaban esai untuk ditampilkan di ringkasan
      if (q.type === "textarea") {
        essaySummary.push({
          question: q.question,
          answer: ans || "(Tidak dijawab)"
        });
        return;
      }

      // Hitung skor untuk soal bertipe radio & checkbox yang memiliki kunci jawaban
      if (q.answer !== undefined && q.answer !== null) {
        totalGraded++;
        let isCorrect = false;

        if (q.type === "radio") {
          isCorrect = ans === q.answer;
        } else if (q.type === "checkbox" && Array.isArray(q.answer)) {
          const userSorted = Array.isArray(ans) ? [...ans].sort().join(",") : "";
          const keySorted = [...q.answer].sort().join(",");
          isCorrect = userSorted === keySorted;
        }

        if (isCorrect) totalCorrect++;

        reviewItems.push({
          no: totalGraded,
          isCorrect
        });
      }
    });

    const percentage = totalGraded > 0 ? Math.round((totalCorrect / totalGraded) * 100) : 0;

    // Badge status per nomor soal
    const badgesHTML = reviewItems.map((item) => `
      <span style="
        display: inline-block;
        padding: 4px 10px;
        margin: 4px;
        border-radius: 6px;
        font-size: 0.85rem;
        font-weight: 600;
        color: #fff;
        background: ${item.isCorrect ? "#16A34A" : "#DC2626"};
      ">
        No. ${item.no}: ${item.isCorrect ? "Benar" : "Salah"}
      </span>
    `).join("");

    // Ringkasan jawaban esai (khusus LKPD Poster)
    const essayHTML = essaySummary.length > 0 ? `
      <div style="text-align: left; margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border-light);">
        <h4 style="margin-bottom: 12px; color: var(--text-dark);">Ringkasan Jawaban Esai:</h4>
        ${essaySummary.map((item) => `
          <div style="background: #F8FAFC; padding: 12px; border-radius: 8px; margin-bottom: 10px; font-size: 0.92rem;">
            <div style="font-weight: 600; margin-bottom: 4px;">${item.question}</div>
            <div style="color: var(--text-body); white-space: pre-wrap;">${item.answer}</div>
          </div>
        `).join("")}
      </div>
    ` : "";

    container.innerHTML = `
      <div class="quiz-box quiz-result">
        <h3 style="font-family: var(--font-heading); font-size: 1.6rem;">Hasil ${title}</h3>
        ${studentName ? `<p style="margin-top: 6px; font-weight: 600;">Nama: ${studentName}</p>` : ""}

        <div class="quiz-score">${percentage}%</div>
        <p style="color: var(--text-body); margin-bottom: 16px;">
          Benar <strong>${totalCorrect}</strong> dari <strong>${totalGraded}</strong> soal pilihan.
        </p>

        <div style="margin-bottom: 20px;">${badgesHTML}</div>

        ${essayHTML}

        <div class="quiz-actions" style="margin-top: 24px;">
          <button type="button" class="btn" id="${containerId}-restart">Ulangi Kuis</button>
        </div>
      </div>
    `;

    document.getElementById(`${containerId}-restart`).addEventListener("click", () => {
      Object.keys(userAnswers).forEach((k) => delete userAnswers[k]);
      currentStep = -1;
      render();
    });
  }

  render();
}