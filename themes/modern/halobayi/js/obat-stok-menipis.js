/**
 *  Kartu "Obat Stok Menipis" pada form Input Obat
 *  (tindakandokter/add?no_reg=...&form=obat).
 *
 *  Server-side DataTables: data diambil dari tindakandokter/ajaxObatStokMenipis,
 *  filter status (habis / masih ada) dan frekuensi pesanan dikirim sebagai
 *  parameter POST. Seluruh blok hanya berjalan kalau tabelnya memang ada di
 *  halaman, supaya file ini aman dimuat di form lain.
 */

jQuery(document).ready(function () {
  if ($("#tabel-stok-menipis").length === 0) {
    return;
  }

  /* Token CSRF: dibaca dari hidden input global, diperbarui dari respons server */
  var tokenHash = $("input[name=csrf_test_name]").val();

  var ambang = parseInt($("#stokmenipis-ambang").text(), 10);
  if (isNaN(ambang) || ambang < 1) {
    ambang = 2;
  }

  var column =
    typeof $("#stokmenipis-column").html() === "string"
      ? $.parseJSON($("#stokmenipis-column").html())
      : [];

  var settingView =
    typeof $("#stokmenipis-setting").html() === "string"
      ? $.parseJSON($("#stokmenipis-setting").html())
      : {};

  /* Badge jumlah di header kartu ikut disegarkan setiap kali tabel memuat data */
  function perbaruiRingkasan(ringkasan) {
    if (!ringkasan) return;
    $("#badge-stok-habis").text("Habis: " + (ringkasan.habis || 0));
    $("#badge-stok-menipis").text("Menipis: " + (ringkasan.menipis || 0));
  }

  var settings = {
    processing: true,
    serverSide: true,
    scrollX: true,
    pageLength: 5,
    lengthMenu: [5, 10, 25, 50],
    order: settingView.order || [[7, "desc"]],
    columnDefs: settingView.columnDefs || [],
    ajax: {
      url: $("#stokmenipis-url").text(),
      type: "POST",
      data: function (d) {
        d.csrf_test_name = tokenHash;
        d.ambang = ambang;
        d.status = $("#filter-stok-menipis").val() || "";
        d.min_pesan = $("#filter-min-pesan").val() || 0;
      },
      dataSrc: function (json) {
        if (json.csrf && json.csrf.value) {
          tokenHash = json.csrf.value;
          $("input[name=csrf_test_name]").val(tokenHash);
        }
        perbaruiRingkasan(json.ringkasan);
        return json.data || [];
      },
    },
    oLanguage: {
      sLengthMenu: "_MENU_ baris per halaman",
      sSearch: "Cari <span style='color:#F00;'>(Tekan Enter)</span>: _INPUT_",
      sInfo: "Menampilkan _START_ sampai _END_ dari _TOTAL_ obat",
      sInfoEmpty: "Tidak ada obat",
      sZeroRecords: "Tidak ada obat yang cocok",
      sEmptyTable:
        "Belum ada obat yang pernah dipesan dengan sisa stok di bawah " + ambang,
      oPaginate: {
        sFirst: "Pertama",
        sPrevious: "Sebelumnya",
        sNext: "Selanjutnya",
        sLast: "Terakhir",
      },
    },
    columns: column,
    fnRowCallback: function (nRow, aoData) {
      /* Kolom "Sisa Stok" (index 6): merah bila habis, kuning bila menipis */
      var sisa = parseFloat(aoData["sisa_stok"]) || 0;
      $("td", nRow)
        .eq(6)
        .addClass(sisa <= 0 ? "text-danger fw-bold" : "text-warning fw-bold");
    },
    initComplete: function () {
      /* Pencarian baru dijalankan setelah Enter supaya tidak membanjiri server */
      /* source: https://stackoverflow.com/a/30937415 */
      $(this)
        .closest(".dataTables_wrapper")
        .find(".dataTables_filter input")
        .unbind()
        .bind("keyup", function (e) {
          if (e.keyCode == 13) {
            table.search(this.value).draw();
          }
        });
    },
  };

  var table = $("#tabel-stok-menipis").DataTable(settings);

  /* Ganti filter -> muat ulang dari server (paging dikembalikan ke awal) */
  $("#filter-stok-menipis, #filter-min-pesan").on("change", function () {
    table.ajax.reload(null, false);
  });
});
