/**
 * Validasi Transaksi — tabel DataTables server-side.
 *
 * Baris diambil dari `validasitransaksi/getData` per halaman; kolom dan
 * pengaturan urut didefinisikan view lewat `#validasi-column` dan
 * `#validasi-setting` (pola yang sama dengan modul Pendaftaran).
 *
 * Filter tanggal/status sudah tertanam di `#validasi-url` saat halaman
 * dirender, jadi setiap request tabel otomatis memakai filter yang sama
 * dengan kartu ringkasan.
 *
 * Validasi massal:
 *   - checkbox per baris + checkbox "pilih semua" di judul kolom;
 *   - bila "pilih semua" dicentang, cakupannya SEMUA transaksi yang cocok
 *     dengan filter + pencarian tabel (lintas halaman), bukan hanya baris
 *     yang tampil. Baris yang dilepas disimpan di `dikecualikan`;
 *   - tombol "Validasi Terpilih" mengirim `id_penjualan[]` (mode pilih
 *     baris) atau `semua=1` + `cari` + `kecuali[]` (mode pilih semua) ke
 *     `validasitransaksi/simpanMassal`.
 *
 * Token CSRF dikirim di body (`csrf_test_name`) dan header, lalu disegarkan
 * dari `X-CSRF-TOKEN` / `json.csrf` karena `tokenRandomize = true`.
 */
jQuery(document).ready(function () {
  var $tabel = jQuery("#tabel-validasi-transaksi");
  if (!$tabel.length) {
    return;
  }

  var $token = jQuery("input[name=csrf_test_name]");
  var namaToken = $token.attr("name") || "csrf_test_name";
  var tokenHash = $token.val() || "";

  var column =
    typeof jQuery("#validasi-column").html() === "string"
      ? JSON.parse(jQuery("#validasi-column").html())
      : [];
  var settings =
    typeof jQuery("#validasi-setting").html() === "string"
      ? JSON.parse(jQuery("#validasi-setting").html())
      : {};
  var url = jQuery("#validasi-url").text();
  var urlMassal = jQuery("#validasi-url-massal").text();

  // Status pilihan. `semua` = seluruh hasil filter dipilih (lintas halaman);
  // `terpilih` dipakai saat mode baris, `dikecualikan` saat mode semua.
  var pilihan = {
    semua: false,
    terpilih: new Set(),
    dikecualikan: new Set(),
  };

  var tabel = null;

  function jumlahTerpilih(api) {
    var dt = api || tabel;
    if (!dt) {
      return 0;
    }
    if (pilihan.semua) {
      var total = dt.page.info().recordsDisplay;
      return Math.max(0, total - pilihan.dikecualikan.size);
    }
    return pilihan.terpilih.size;
  }

  function sinkronkanTampilan(api) {
    var dt = api || tabel;
    if (!dt) {
      return;
    }

    var $kotakBaris = $tabel.find("tbody .pilih-transaksi");
    var totalBaris = $kotakBaris.length;
    var dicentang = 0;

    $kotakBaris.each(function () {
      var id = parseInt(jQuery(this).val(), 10);
      var pilih = pilihan.semua
        ? !pilihan.dikecualikan.has(id)
        : pilihan.terpilih.has(id);

      jQuery(this).prop("checked", pilih);
      if (pilih) {
        dicentang++;
      }
    });

    var $checkAll = jQuery("#check-all-validasi");
    $checkAll.prop("checked", totalBaris > 0 && dicentang === totalBaris);
    $checkAll.prop("indeterminate", dicentang > 0 && dicentang < totalBaris);

    var jumlah = jumlahTerpilih(dt);
    jQuery("#jumlah-terpilih").text(jumlah);
    jQuery("#btn-validasi-terpilih").prop("disabled", jumlah === 0);

    var $info = jQuery("#info-validasi-terpilih");
    if (pilihan.semua) {
      $info.text("Semua " + jumlah + " transaksi sesuai filter dipilih.");
    } else if (jumlah > 0) {
      $info.text(jumlah + " transaksi dipilih.");
    } else {
      $info.text(
        "Centang transaksi yang akan divalidasi, atau centang judul kolom untuk memilih semua transaksi sesuai filter."
      );
    }
  }

  function kosongkanPilihan() {
    pilihan.semua = false;
    pilihan.terpilih.clear();
    pilihan.dikecualikan.clear();
  }

  var pengaturan = jQuery.extend(
    {
      processing: true,
      serverSide: true,
      scrollX: true,
      pageLength: 10,
      lengthMenu: [
        [10, 25, 50, 100],
        [10, 25, 50, 100],
      ],
      order: [[2, "desc"]],
      columns: column,
      ajax: {
        url: url,
        type: "POST",
        beforeSend: function (xhr) {
          xhr.setRequestHeader("X-CSRF-TOKEN", tokenHash);
        },
        data: function (d) {
          d[namaToken] = tokenHash;
        },
        xhr: function () {
          var xhr = jQuery.ajaxSettings.xhr();
          xhr.addEventListener("readystatechange", function () {
            if (this.readyState === 4) {
              var newToken = this.getResponseHeader("X-CSRF-TOKEN");
              if (newToken) {
                tokenHash = newToken;
                $token.val(tokenHash);
              }
            }
          });
          return xhr;
        },
        dataSrc: function (json) {
          if (json.csrf && json.csrf.value) {
            tokenHash = json.csrf.value;
            $token.val(tokenHash);
          }
          return json.data || [];
        },
      },
      language: {
        processing: "Memuat data...",
        search: "Cari:",
        searchPlaceholder: "no. nota / no. reg / nama / petugas",
        lengthMenu: "Tampilkan _MENU_ data",
        info: "Menampilkan _START_–_END_ dari _TOTAL_ data",
        infoEmpty: "Tidak ada data",
        infoFiltered: "(disaring dari _MAX_ data)",
        zeroRecords: "Tidak ada transaksi yang cocok",
        emptyTable: "Tidak ada transaksi pada filter ini",
        paginate: { previous: "&laquo;", next: "&raquo;" },
      },
      drawCallback: function () {
        sinkronkanTampilan(this.api());
      },
      initComplete: function () {
        var api = this.api();

        // Server-side: kirim kata kunci saat Enter, bukan tiap ketikan.
        // Pilihan direset saat kata kunci berubah karena cakupan "semua"
        // ikut berubah.
        var $cari = jQuery(".dataTables_filter input");
        $cari.unbind();
        $cari.bind("keyup", function (e) {
          if (e.keyCode === 13) {
            if (api.search() !== this.value) {
              kosongkanPilihan();
            }
            api.search(this.value).draw();
          }
        });
      },
    },
    settings
  );

  tabel = $tabel.DataTable(pengaturan);
  tabel.columns.adjust().draw();

  // Checkbox per baris.
  $tabel.on("change", ".pilih-transaksi", function () {
    var id = parseInt(jQuery(this).val(), 10);
    if (isNaN(id)) {
      return;
    }

    var dicentang = jQuery(this).prop("checked");

    if (pilihan.semua) {
      if (dicentang) {
        pilihan.dikecualikan.delete(id);
      } else {
        pilihan.dikecualikan.add(id);
      }
    } else if (dicentang) {
      pilihan.terpilih.add(id);
    } else {
      pilihan.terpilih.delete(id);
    }

    sinkronkanTampilan(tabel);
  });

  // Checkbox "pilih semua" di judul kolom.
  jQuery("#check-all-validasi").on("change", function () {
    if (jQuery(this).prop("checked")) {
      pilihan.semua = true;
      pilihan.terpilih.clear();
      pilihan.dikecualikan.clear();
    } else {
      kosongkanPilihan();
    }
    sinkronkanTampilan(tabel);
  });

  // Tombol validasi massal.
  jQuery("#btn-validasi-terpilih").on("click", function () {
    var jumlah = jumlahTerpilih();
    if (jumlah === 0) {
      return;
    }

    var konfirmasi = pilihan.semua
      ? "Validasi semua " + jumlah + " transaksi sesuai filter?"
      : "Validasi " + jumlah + " transaksi yang dipilih?";

    if (!window.confirm(konfirmasi)) {
      return;
    }

    var data = { aksi: "valid" };

    if (pilihan.semua) {
      data.semua = 1;
      data.cari = tabel.search();
      data.kecuali = Array.from(pilihan.dikecualikan);
    } else {
      data.id_penjualan = Array.from(pilihan.terpilih);
    }
    data[namaToken] = tokenHash;

    var $btn = jQuery(this);
    $btn.prop("disabled", true);

    jQuery
      .ajax({
        url: urlMassal,
        type: "POST",
        dataType: "json",
        headers: { "X-CSRF-TOKEN": tokenHash },
        data: data,
      })
      .done(function (res) {
        if (res && res.csrf && res.csrf.value) {
          tokenHash = res.csrf.value;
          $token.val(tokenHash);
        }

        var pesan = (res && res.message) || "Selesai.";
        var sukses = !!(res && res.status);

        if (window.Swal) {
          Swal.fire({
            icon: sukses ? "success" : "info",
            title: sukses ? "Berhasil" : "Informasi",
            text: pesan,
          }).then(function () {
            if (sukses) {
              window.location.reload();
            }
          });
        } else {
          window.alert(pesan);
          if (sukses) {
            window.location.reload();
          }
        }
      })
      .fail(function (xhr) {
        var pesan = "Gagal memproses validasi.";

        if (xhr.responseJSON && xhr.responseJSON.message) {
          pesan = xhr.responseJSON.message;
        } else if (xhr.status === 403) {
          pesan = "Sesi atau izin Anda tidak valid. Muat ulang halaman.";
        }

        if (window.Swal) {
          Swal.fire({ icon: "error", title: "Gagal", text: pesan });
        } else {
          window.alert(pesan);
        }
      })
      .always(function () {
        $btn.prop("disabled", jumlahTerpilih() === 0);
      });
  });
});
