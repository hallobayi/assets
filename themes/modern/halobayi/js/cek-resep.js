/**
 * Panel Telaah Resep (form Input Obat).
 *
 * Memanggil tindakandokter/ajaxCekResep dan merender temuannya. Dipanggil:
 *  - sekali saat halaman siap,
 *  - setiap kali `resep:berubah` dipicu (setelah tambah/hapus obat),
 *  - saat tombol "Periksa ulang" ditekan.
 *
 * Permintaan tidak ditumpuk: kalau masih ada permintaan berjalan, panggilan
 * berikutnya hanya menandai antrean dan dijalankan sekali setelah selesai.
 */
(function ($) {
  "use strict";

  var $card = $("#card-cek-resep");
  if (!$card.length) {
    return;
  }

  // Panel sengaja disembunyikan di HTML (class d-none). Kalau skrip ini tidak
  // ikut ter-deploy (aset public/themes di-gitignore), kartu tetap tak tampil
  // dan form Input Obat berjalan seperti sebelumnya.
  if (typeof base_url === "undefined" || typeof jQuery === "undefined") {
    return;
  }

  var noReg = String($card.attr("data-no-reg") || "");
  var url = base_url + "tindakandokter/ajaxCekResep";
  var sedangJalan = false;
  var perluUlang = false;

  var WARNA = {
    mayor: "danger",
    moderat: "warning",
    minor: "info",
    info: "secondary",
  };

  var IKON = {
    mayor: "fa-circle-exclamation",
    moderat: "fa-triangle-exclamation",
    minor: "fa-circle-info",
    info: "fa-circle-info",
  };

  function esc(teks) {
    return $("<div>").text(teks == null ? "" : String(teks)).html();
  }

  function pesanDari(res) {
    if (!res || !res.message) {
      return "Telaah resep gagal dijalankan.";
    }
    return []
      .concat(res.message)
      .map(function (m) {
        return esc(m);
      })
      .join("<br>");
  }

  function renderRingkasan(ringkasan) {
    var $box = $("#cek-resep-ringkasan").empty();
    if (!ringkasan) {
      return;
    }

    [
      ["mayor", "Mayor"],
      ["moderat", "Moderat"],
      ["minor", "Minor"],
      ["info", "Info"],
    ].forEach(function (pasangan) {
      var kunci = pasangan[0];
      var jumlah = parseInt(ringkasan[kunci] || 0, 10);
      if (jumlah <= 0) {
        return;
      }
      $box.append(
        '<span class="badge bg-' +
          WARNA[kunci] +
          '">' +
          pasangan[1] +
          ": " +
          jumlah +
          "</span>",
      );
    });
  }

  function renderTemuan(temuan) {
    var html = "";

    temuan.forEach(function (t) {
      var warna = WARNA[t.tingkat] || "secondary";
      var ikon = IKON[t.tingkat] || "fa-circle-info";

      html +=
        '<div class="border-start border-4 border-' +
        warna +
        ' bg-body-tertiary rounded p-2 mb-2">';

      html +=
        '<div class="d-flex justify-content-between align-items-start gap-2">' +
        '<div class="fw-semibold"><i class="fa ' +
        ikon +
        " text-" +
        warna +
        ' me-1"></i>' +
        esc(t.judul) +
        "</div>" +
        '<span class="badge bg-' +
        warna +
        ' text-uppercase">' +
        esc(t.tingkat) +
        "</span>" +
        "</div>";

      html += '<div class="small mt-1">' + esc(t.pesan) + "</div>";

      if (t.saran) {
        html +=
          '<div class="small mt-1"><i class="fa fa-lightbulb text-muted me-1"></i>' +
          esc(t.saran) +
          "</div>";
      }

      if (t.sumber) {
        html +=
          '<div class="text-muted mt-1" style="font-size:.72rem;">Sumber: ' +
          esc(t.sumber) +
          "</div>";
      }

      html += "</div>";
    });

    return html;
  }

  function render(data) {
    var $isi = $("#cek-resep-isi");
    var $cakupan = $("#cek-resep-cakupan").text("");

    $("#cek-resep-ringkasan").empty();

    if (!data) {
      $isi.html(
        '<div class="alert alert-danger mb-0 py-2">Jawaban server kosong.</div>',
      );
      return;
    }

    // Kamus belum dimigrasi: jangan tampilkan "tidak ada temuan" — itu
    // menyesatkan, karena sebenarnya tidak ada yang diperiksa.
    if (data.kamus_siap === false) {
      $isi.html(
        '<div class="alert alert-warning mb-0 py-2">' +
          '<i class="fa fa-database me-1"></i>' +
          "Kamus zat aktif belum tersedia. Jalankan migrasi " +
          "<code>TelaahResep</code> lebih dulu agar pemeriksaan aktif." +
          "</div>",
      );
      return;
    }

    if (!data.total_obat) {
      $isi.html(
        '<div class="alert alert-light border mb-0 py-2 text-muted">' +
          "Belum ada obat pada registrasi ini." +
          "</div>",
      );
      return;
    }

    renderRingkasan(data.ringkasan);

    var temuan = data.temuan || [];

    if (!temuan.length) {
      $isi.html(
        '<div class="alert alert-success mb-0 py-2">' +
          '<i class="fa fa-check-circle me-1"></i>' +
          "Tidak ada temuan pada resep ini." +
          "</div>",
      );
    } else {
      $isi.html(renderTemuan(temuan));
    }

    var teks =
      "Terdeteksi: " +
      (data.terpetakan || 0) +
      " dari " +
      (data.total_obat || 0) +
      " obat dikenali kamus.";

    if (data.tidak_terpetakan && data.tidak_terpetakan.length) {
      teks +=
        " Belum dikenali (tidak diperiksa): " +
        data.tidak_terpetakan.join(", ") +
        ".";
    }

    $cakupan.text(teks);
  }

  function gagal(pesanHtml) {
    $("#cek-resep-isi").html(
      '<div class="alert alert-danger mb-0 py-2">' +
        '<i class="fa fa-triangle-exclamation me-1"></i>' +
        pesanHtml +
        "</div>",
    );
  }

  function muat() {
    if (sedangJalan) {
      perluUlang = true;
      return;
    }

    sedangJalan = true;

    $.ajax({
      url: url,
      type: "GET",
      dataType: "json",
      cache: false,
      data: { no_reg: noReg },
    })
      .done(function (res) {
        if (!res || res.status !== "success") {
          gagal(pesanDari(res));
          return;
        }
        render(res.data);
      })
      .fail(function () {
        gagal("Gagal menghubungi server. Coba tekan Periksa ulang.");
      })
      .always(function () {
        sedangJalan = false;
        if (perluUlang) {
          perluUlang = false;
          muat();
        }
      });
  }

  // Dipicu oleh tindakan.js setelah simpan obat dan setelah hapus obat.
  $(document).on("resep:berubah", muat);

  $("#btn-cek-resep-ulang").on("click", muat);

  // Skrip aktif: tampilkan kartu, lalu periksa.
  $card.removeClass("d-none");

  if (!noReg) {
    gagal("Nomor registrasi tidak ditemukan pada halaman ini.");
    return;
  }

  muat();
})(jQuery);
