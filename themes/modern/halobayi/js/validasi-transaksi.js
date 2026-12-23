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
      order: [[1, "desc"]],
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
      initComplete: function () {
        // Server-side: kirim kata kunci saat Enter, bukan tiap ketikan.
        var $cari = jQuery(".dataTables_filter input");
        $cari.unbind();
        $cari.bind("keyup", function (e) {
          if (e.keyCode === 13) {
            tabel.search(this.value).draw();
          }
        });
      },
    },
    settings
  );

  var tabel = $tabel.DataTable(pengaturan);
  tabel.columns.adjust().draw();
});
