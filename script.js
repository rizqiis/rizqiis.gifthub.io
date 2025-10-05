
      // Multi-step logic
      (function () {
        const slides = Array.from(document.querySelectorAll(".slide"));
        const total = slides.length;
        let idx = 0;

        const progBar = document.getElementById("prog-bar");
        const btnPrev = document.getElementById("btnPrev");
        const btnNext = document.getElementById("btnNext");
        const btnSubmit = document.getElementById("btnSubmit");
        const form = document.getElementById("multiForm");
        const summaryRows = document.getElementById("summaryRows");

        function show(i) {
          slides.forEach((s, n) => {
            s.classList.toggle("active", n === i);
          });
          idx = i;
          // update progress
          const percent = Math.round((i / (total - 1)) * 100);
          progBar.style.width = percent + "%";

          // Prev/Next/Submit visibility
          btnPrev.style.visibility = i === 0 ? "hidden" : "visible";
          btnNext.style.display = i === total - 1 ? "none" : "inline-block";
          btnSubmit.style.display = i === total - 1 ? "inline-block" : "none";

          // update step dots highlight (simple)
          // update step dots highlight
          document.querySelectorAll(".steps .dot").forEach((d, n) => {
            if (n === i) {
              d.style.background =
                "linear-gradient(90deg,var(--accent), #60a5fa)";
              d.style.color = "#042023"; // teks lebih gelap di highlight
            } else {
              d.style.background = "#ffffff";
              d.style.color = "#0f1724";
            }
          });

          if (i === total - 1) buildSummary();
        }

        function validateStep(i) {
          // Basic validation: required fields in current slide
          const slide = slides[i];
          const inputs = Array.from(slide.querySelectorAll("[required]"));
          const errors = slide.querySelector(".errors");
          errors.style.display = "none";
          let messages = [];

          inputs.forEach((input) => {
            if (input.type === "file") {
              if (input.required && input.files.length === 0)
                messages.push(
                  input.previousElementSibling
                    ? input.previousElementSibling.innerText
                    : input.name + " wajib diupload."
                );
            } else if (input.type === "checkbox") {
              if (!input.checked)
                messages.push("Anda harus menyetujui pernyataan.");
            } else if (
              !input.value ||
              (input.type === "email" && !/^\S+@\S+\.\S+$/.test(input.value))
            ) {
              messages.push(
                (input.previousElementSibling
                  ? input.previousElementSibling.innerText
                      .replace("*", "")
                      .trim()
                  : input.name) + " tidak valid atau kosong."
              );
            } else if (input.pattern) {
              const re = new RegExp(input.pattern);
              if (!re.test(input.value))
                messages.push(
                  (input.previousElementSibling
                    ? input.previousElementSibling.innerText
                        .replace("*", "")
                        .trim()
                    : input.name) + " format salah."
                );
            }
          });

          if (messages.length) {
            errors.innerText = messages.join(" ");
            errors.style.display = "block";
            return false;
          }
          return true;
        }

        function buildSummary() {
          // Collect key fields for review
          const get = (id) =>
            document.getElementById(id)
              ? document.getElementById(id).value || "-"
              : "-";
          const rows = [
            ["Nama", get("nama")],
            ["NIK", get("nik")],
            ["HP", get("telp")],
            ["Email", get("email")],
            ["Nama Orang Tua", get("nama_ortu")],
            ["Asal Sekolah", get("asal_sekolah")],
            ["Tahun Lulus", get("tahun_lulus")],
            ["Pilihan 1", get("pil1")],
            ["Jalur", get("jalur")],
          ];
          summaryRows.innerHTML = "";
          rows.forEach((r) => {
            const div = document.createElement("div");
            div.className = "summary-row";
            div.innerHTML =
              '<div style="color:#e6eef6">' +
              r[0] +
              '</div><div style="color:var(--muted)">' +
              (r[1] || "-") +
              "</div>";
            summaryRows.appendChild(div);
          });
        }

        btnNext.addEventListener("click", () => {
          if (!validateStep(idx)) return;
          show(Math.min(idx + 1, total - 1));
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
        btnPrev.addEventListener("click", () => {
          show(Math.max(idx - 1, 0));
        });

        // on form submit
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          // final validation
          if (!validateStep(idx)) return;
          // validate all steps' required fields before finalizing
          for (let i = 0; i < total; i++) {
            const slide = slides[i];
            const requireds = Array.from(slide.querySelectorAll("[required]"));
            for (const input of requireds) {
              if (input.type === "file" && input.files.length === 0) {
                alert("Harap upload dokumen yang diwajibkan.");
                show(i);
                return;
              }
              if (input.type === "checkbox" && !input.checked) {
                alert(
                  "Anda perlu menyetujui pernyataan pada langkah terakhir."
                );
                show(i);
                return;
              }
              if (
                (input.type === "text" ||
                  input.type === "email" ||
                  input.tagName.toLowerCase() === "select" ||
                  input.type === "number") &&
                !input.value
              ) {
                alert("Mohon lengkapi field yang wajib diisi.");
                show(i);
                return;
              }
            }
          }

          // Simulasi submit: ambil FormData (di sini kita hanya menampilkan ringkasan)
          const fd = new FormData(form);
          // NOTE: Replace below with actual `fetch()` POST to server endpoint in real implementation.
          const payload = {};
          fd.forEach((v, k) => {
            if (v instanceof File) payload[k] = v.name || "(file)";
            else payload[k] = v;
          });

          // show simple confirmation
          alert(
            "Data berhasil disiapkan untuk dikirim. (Ini demo — belum ada koneksi server)"
          );
          console.log("Prepared payload:", payload);

          // reset (optional)
          // form.reset();
          // show(0);
        });

        // start
        show(0);

        // accessibility: allow Enter to move forward on text inputs
        form.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            const isTextarea = e.target.tagName.toLowerCase() === "textarea";
            if (isTextarea) return;
            e.preventDefault();
            if (idx < total - 1) btnNext.click();
            else btnSubmit.click();
          }
        });
      })();
  