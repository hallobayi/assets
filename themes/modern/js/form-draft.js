/**
 * Draf isian form di sessionStorage, supaya isian tidak hilang saat halaman
 * dimuat ulang (F5) sebelum disimpan.
 *
 * Atribut pada <form>:
 *  - data-draf-kunci   : kunci penyimpanan, disusun server dari user + jenis
 *                        form + ID record supaya isian antar-record tidak campur
 *  - data-draf-kecuali : nama field yang tidak ikut disimpan, dipisah spasi
 *
 * Draf TIDAK dihapus saat submit. Penghapusan lewat FormDraft.hapus() setelah
 * server memastikan data tersimpan, jadi submit yang gagal tidak menghilangkan
 * isian.
 */
window.FormDraft = (function ($) {
  function hapus(kunci) {
    try {
      sessionStorage.removeItem(kunci);
    } catch (e) {
      /* storage diblokir browser: tidak ada draf yang perlu dihapus*/
    }
  }

  /* Draf {tanggal, isian} atau null bila tidak ada / rusak*/
  function baca(kunci) {
    try {
      const draf = JSON.parse(sessionStorage.getItem(kunci));
      return draf && draf.isian ? draf : null;
    } catch (e) {
      return null;
    }
  }

  function hariIni() {
    return new Date().toDateString();
  }

  function buat(form) {
    const $form = $(form);
    const kunci = $form.data("draf-kunci");
    const kecuali = String($form.data("draf-kecuali") || "").split(/\s+/);
    let berubah = false;

    function ikutDraf(el) {
      return (
        !!el.name &&
        kecuali.indexOf(el.name) === -1 &&
        ["submit", "button", "reset", "file", "password"].indexOf(el.type) === -1
      );
    }

    function simpan() {
      const isian = {};
      $form.find(":input").each(function () {
        if (!ikutDraf(this)) return;
        if (this.type === "checkbox" || this.type === "radio") {
          isian[this.name] = isian[this.name] || [];
          if (this.checked) isian[this.name].push(this.value);
        } else {
          isian[this.name] = $(this).val();
        }
      });
      try {
        sessionStorage.setItem(
          kunci,
          JSON.stringify({ tanggal: hariIni(), isian: isian }),
        );
      } catch (e) {
        /* storage penuh/diblokir: form tetap bisa dipakai tanpa draf*/
      }
    }

    /* Isi form dari draf. Mengembalikan isian yang dipulihkan, atau null.*/
    function pulihkan(hanyaHariIni) {
      const draf = baca(kunci);
      if (!draf) return null;

      /* Field yang nilainya hanya masuk akal di hari yang sama*/
      if (draf.tanggal !== hariIni()) {
        (hanyaHariIni || []).forEach(function (nama) {
          delete draf.isian[nama];
        });
      }

      $form.find(":input").each(function () {
        if (!ikutDraf(this) || !(this.name in draf.isian)) return;
        const nilai = draf.isian[this.name];
        const $el = $(this);

        if (this.type === "checkbox" || this.type === "radio") {
          this.checked = nilai.indexOf(this.value) !== -1;
        } else if ($el.hasClass("tt-input")) {
          $el.typeahead("val", nilai);
        } else {
          /* change.select2 hanya menyegarkan tampilan select2, tanpa
             menjalankan handler change milik halaman*/
          $el.val(nilai).trigger("change.select2");
          /* Tanpa ini datepicker mengosongkan lagi field saat kalender ditutup*/
          if ($el.data("datepicker")) $el.datepicker("update");
        }
      });
      return draf.isian;
    }

    /* Panggil setelah form selesai diisi/dipulihkan, supaya pengisian awal
       oleh skrip tidak dianggap ketikan pengguna*/
    function pantau() {
      $form.on(
        "input.draf change.draf typeahead:selected.draf",
        function (e) {
          if (!ikutDraf(e.target)) return;
          berubah = true;
          /* Tunggu handler lain selesai mengisi field turunannya*/
          setTimeout(function () {
            if (berubah) simpan();
          }, 0);
        },
      );
      /* Field yang diisi skrip tanpa event tetap tersimpan saat F5*/
      $(window).on("pagehide.draf", function () {
        if (berubah) simpan();
      });
    }

    function buang() {
      berubah = false;
      hapus(kunci);
    }

    return { simpan: simpan, pulihkan: pulihkan, pantau: pantau, buang: buang };
  }

  return { buat: buat, hapus: hapus };
})(jQuery);
