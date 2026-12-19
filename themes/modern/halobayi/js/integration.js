const getPractioner = (urlToken) => { /*console.log(urlToken)*/
    $.ajax({
    url: urlToken,
    dataType: "json",
    type: "GET",
    success: function(data) { console.log(data)
        if (data.status === 'success') {
            Swal.fire({
                title: "Berhasil Update Nomor IHS!",
                text: data.pesan,
                icon: "success"
            }).then((result) => { console.log(result)
                location.reload();
            });
        }else{
            console.log('gagal coy')
        }
    }
 });
}

const createOrg = (urlToken) => { /*console.log(urlToken)*/
    $.ajax({
    url: urlToken,
    dataType: "json",
    type: "GET",
    success: function(data) { /*console.log(data)*/
        if (data.status === 'success') {
            Swal.fire({
                title: "Berhasil Update Organisasi",
                text: data.pesan,
                icon: "success"
            }).then((result) => { console.log(result)
                location.reload();
            });
        }else{
            console.log('gagal coy')
        }
    }
 });
}

const createLocation = (urlToken) => { /*console.log(urlToken)*/
    $.ajax({
    url: urlToken,
    dataType: "json",
    type: "GET",
    success: function(data) { /*console.log(data)*/
        if (data.status === 'success') {
            Swal.fire({
                title: "Berhasil Update Lokasi",
                text: data.pesan,
                icon: "success"
            }).then((result) => { console.log(result)
                location.reload();
            });
        }else{
            console.log('gagal coy')
        }
    }
 });
}

/* ------------------------------------------------------------------
 * Cek status kredensial SatuSehat (halaman Kredensial).
 *
 * Tombol .btn-cek-kredensial ada di tabel #tabel-integration. Endpoint
 * master/integration/ajaxCekKredensial meminta access token baru lalu
 * membaca Organization/{id_org} untuk baris yang ditunjuk (read-only).
 * Access token tidak pernah dikembalikan ke browser; UI hanya menampilkan
 * berhasil/gagal beserta alasannya.
 * ------------------------------------------------------------------ */
(function ($) {
  "use strict";

  function sesi() {
    return window.SIMHAI_SESSION || {};
  }

  function esc(nilai) {
    return $("<div>").text(nilai === null || nilai === undefined ? "" : String(nilai)).html();
  }

  function syncCsrf(res) {
    if (!res || !res.csrf || !res.csrf.value) {
      return;
    }

    var s = sesi();
    s.csrfHash = res.csrf.value;
    window.SIMHAI_SESSION = s;

    $('input[name="' + (res.csrf.name || s.csrfName || "csrf_test_name") + '"]').val(res.csrf.value);
  }

  function barisHasil(judul, ok, pesan) {
    var badge = '<span class="badge bg-' + (ok ? "success" : "danger") + ' me-1">' +
      esc(judul + (ok ? " OK" : " gagal")) + "</span>";

    return '<div class="mb-1">' + badge +
      '<span class="' + (ok ? "text-body-secondary" : "text-danger") + '">' + esc(pesan || "") + "</span></div>";
  }

  function renderHasil(data) {
    var token = data.token || {};
    var org = data.organisasi || {};
    var html = "";

    html += barisHasil("Token", !!token.ok, token.pesan);
    html += barisHasil("Organisasi", !!org.ok, org.pesan);
    html += '<div class="text-body-secondary">Dicek ' + esc(data.dicek_pada || "") + "</div>";

    return html;
  }

  function pesanGagal(xhr) {
    if (xhr && xhr.responseJSON && xhr.responseJSON.message) {
      return xhr.responseJSON.message;
    }
    if (xhr && xhr.status === 0) {
      return "Tidak bisa menghubungi server. Periksa koneksi.";
    }
    if (xhr && (xhr.status === 403 || xhr.status === 419)) {
      return "Token keamanan kedaluwarsa atau akses ditolak. Muat ulang halaman lalu coba lagi.";
    }
    if (xhr && xhr.status === 200) {
      return "Server membalas halaman, bukan JSON — kemungkinan sesi login habis. Muat ulang halaman.";
    }

    return "Permintaan gagal diproses.";
  }

  $(document).on("click", ".btn-cek-kredensial", function () {
    var $btn = $(this);
    var $tabel = $btn.closest("table");
    var url = $tabel.attr("data-cek-url");
    var env = $btn.attr("data-env");
    var $hasil = $btn.closest("td").find(".hasil-cek");
    var labelAwal = $btn.html();

    if (!url || !env || $btn.prop("disabled")) {
      return;
    }

    var s = sesi();
    var hash = s.csrfHash || "";
    var payload = "env=" + encodeURIComponent(env) + "&" +
      encodeURIComponent(s.csrfName || "csrf_test_name") + "=" + encodeURIComponent(hash);

    $btn.prop("disabled", true).html(
      '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>Memeriksa…'
    );
    $hasil.html('<span class="text-body-secondary">Menghubungi SatuSehat (' + esc(env) + ")…</span>");

    $.ajax({
      url: url,
      type: "POST",
      data: payload,
      dataType: "json",
      headers: { "X-CSRF-TOKEN": hash }
    }).done(function (res) {
      syncCsrf(res);

      if (!res || res.status !== "ok") {
        $hasil.html('<div class="text-danger">' +
          esc((res && res.message) || "Gagal memeriksa kredensial.") + "</div>");
        return;
      }

      $hasil.html(renderHasil(res.data || {}));
    }).fail(function (xhr) {
      if (xhr && xhr.responseJSON) {
        syncCsrf(xhr.responseJSON);
      }
      $hasil.html('<div class="text-danger">' + esc(pesanGagal(xhr)) + "</div>");
    }).always(function () {
      $btn.prop("disabled", false).html(labelAwal);
    });
  });
})(jQuery);
